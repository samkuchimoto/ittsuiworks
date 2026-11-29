import { readAttribution } from "@/lib/attribution";
import { fail, readForm, reader, refuse } from "@/lib/guard";
import { DECLARATION_CONTRACTOR, DECLARATION_ORG } from "@/lib/jp/copy";
import { JP_FEES } from "@/content/jp-platform";
import { AGENT_TYPE_KEYS, AGENT_TYPES, AVAILABILITY, EMPLOYEES, EMPLOYEE_KEYS, INTERESTS, INTEREST_KEYS, LICENCES, LICENCE_KEYS, SIZE_BANDS, SIZE_KEYS, capLabel } from "@/lib/jp/data";
import { jpSiteOn } from "@/lib/jp/flags";
import { jpReader, readFiles } from "@/lib/jp/form";
import { hasLink, intlPhone, isWebmail } from "@/lib/jp/rules";
import { countryName, isCountry } from "@/lib/countries";
import { isHuman } from "@/lib/jp/botid";
import { registerOrg } from "@/lib/jp/platform";

export const maxDuration = 30;

/**
 * Japan: a business (協力会社) or a referral / agency partner registers (28 Nov 2026). Stored as a pipeline inquiry and a
 * jp_orgs row; nothing reaches the business before a person verifies it. 404 when JP_SITE=off.
 */
export async function POST(request: Request) {
  if (!jpSiteOn()) return fail("not_found", 404);
  const refused = refuse(request, "jp-register", 8);
  if (refused) return refused;
  if (!(await isHuman("jp-register"))) return fail("bot", 403);
  const form = await readForm(request);
  if (form === "bot") return Response.json({ ok: true });
  if (!form) return fail("bad_request", 400);
  const r = reader(form);
  const j = jpReader(form);
  const role = r.text("role", 12) === "agent" ? "agent" : "contractor";
  const invalid: string[] = [];
  const need = <T,>(name: string, value: T, ok: boolean = Boolean(value)): T => {
    if (!ok) invalid.push(name);
    return value;
  };
  // A partner outside Japan (international commercial partnership, 29 Nov 2026): country and city instead of the
  // Japanese address, a phone from its country code, no 法人番号 or postal code.
  const abroad = role === "agent" && form.get("agent_type") === "international";
  const countryCode = j.text("country", 2).toUpperCase();
  const country = abroad ? need("country", countryCode, isCountry(countryCode) && countryCode !== "JP") : "JP";
  const company = need("company", r.text("company", 120));
  const prefecture = abroad ? "" : need("prefecture", j.prefecture());
  const municipality = abroad ? need("city", j.text("city", 60)) : need("municipality", j.text("municipality", 60));
  const phone = need("phone", abroad ? intlPhone(j.text("phone", 30)) : j.phone());
  const name = need("name", r.text("name", 80));
  const email = need("email", r.email("email"));
  const corporate = abroad ? "" : j.corporateNumber();
  need("corporate_number", corporate, corporate !== null);
  const postal = abroad ? "" : j.postal();
  need("postal_code", postal, postal !== null);
  const website = r.website("website");
  need("website", website, website !== null);
  const capabilities = j.capabilities();
  const coverage = j.coverage();
  need("capabilities", capabilities, capabilities.length > 0);
  need("coverage", coverage, coverage.length > 0);
  if (form.get("declaration") !== "yes") invalid.push("declaration");
  const files = await readFiles(form, "documents", 3);
  if (files === null) invalid.push("documents");

  const profile: Record<string, string | string[]> = {};
  const data: Record<string, string> = { "ご担当者名（フリガナ）": j.text("name_kana", 80), ウェブサイト: website ?? "" };
  if (role === "contractor") {
    const reg = j.invoiceNumber();
    need("invoice_reg_no", reg, reg !== null);
    const availability = j.oneOf("availability", Object.keys(AVAILABILITY) as (keyof typeof AVAILABILITY)[], "now");
    const employees = j.oneOf("employees", EMPLOYEE_KEYS);
    const interests = j.many("interests", INTEREST_KEYS);
    const sizes = j.many("sizes", SIZE_KEYS);
    const licences = Object.fromEntries(LICENCE_KEYS.map((k) => [k, j.text(`licence_${k}`, 120)]));
    Object.assign(profile, {
      established: j.text("established", 20),
      employees: employees ?? "",
      capital: j.text("capital", 40),
      licences: LICENCE_KEYS.filter((k) => licences[k]).map((k) => `${LICENCES[k].label}：${licences[k]}`),
      qualifications: j.text("qualifications", 600),
      insurance: j.text("insurance", 300),
      equipment: j.text("equipment", 800),
      capacity: j.text("capacity", 400),
      preferences: j.text("preferences", 800),
      sizes,
      availability,
      interests,
      invoice_reg_no: reg ?? "",
    });
    Object.assign(data, {
      対応分野: capabilities.map(capLabel).join("、"),
      "許可・登録": (profile.licences as string[]).join(" / ") || "記載なし",
      保有資格: profile.qualifications as string,
      保険: (profile.insurance as string) || "記載なし",
      "主な機材・設備": profile.equipment as string,
      施工能力: profile.capacity as string,
      "得意な案件・ご希望": profile.preferences as string,
      ご希望の規模: sizes.map((s) => SIZE_BANDS[s]).join("、"),
      対応可能時期: AVAILABILITY[availability ?? "now"],
      関心: interests.map((i) => INTERESTS[i]).join("、"),
      従業員数: employees ? EMPLOYEES[employees] : "",
      設立: profile.established as string,
      資本金: profile.capital as string,
      適格請求書発行事業者登録番号: reg ?? "",
    });
  } else {
    const agentType = need("agent_type", j.oneOf("agent_type", AGENT_TYPE_KEYS));
    const network = need("network", j.text("network", 1500), j.text("network", 1500).length >= 20);
    Object.assign(profile, { agent_type: agentType ?? "", network, proposal: j.text("proposal", 1500) });
    Object.assign(data, { 種別: agentType ? AGENT_TYPES[agentType] : "", "関係のある企業・業界": network, ご提案: profile.proposal as string, 担当を希望する分野: capabilities.map(capLabel).join("、") });
    if (abroad) Object.assign(data, { "国・地域": countryName(country, "ja"), 所在地: [municipality, j.text("address_line", 120)].filter(Boolean).join(" ") });
  }
  // Repeated in the acknowledgment email: no web address there, so no one can send a link in our name.
  if (company && hasLink(company)) invalid.push("company");
  if (name && hasLink(name)) invalid.push("name");
  if (invalid.length) return fail("invalid", 400, [...new Set(invalid)]);
  // Free webmail is accepted (small firms use it); the admin sees it and confirms the company another way.
  if (role === "contractor") data["料金の条件"] = `${JP_FEES.version}版：ご紹介先からのご入金額（税抜）の${JP_FEES.rate}%、ご紹介から${JP_FEES.months}か月以内のご契約`;
  if (email && isWebmail(email)) data["確認事項"] = "フリーメール・携帯キャリアのアドレス：会社の確認は公表電話番号などで行う";
  try {
    await registerOrg(
      {
        role,
        name: name!,
        email: email!,
        phone: phone!,
        title: j.text("title", 60),
        company: {
          company: company!,
          company_kana: j.text("company_kana", 120),
          corporate_number: corporate ?? "",
          postal_code: postal ?? "",
          prefecture: prefecture!,
          municipality: municipality!,
          address_line: j.text("address_line", 120),
          coverage,
          capabilities,
          profile,
        },
        data,
        // A business agrees the fee at registration (30 Nov 2026); a partner signs its own agreement.
        consentText: role === "contractor" ? DECLARATION_CONTRACTOR : DECLARATION_ORG,
        referralCode: j.text("ref", 10).toUpperCase(),
        attribution: readAttribution(form),
        country,
      },
      files ?? [],
    );
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[jp-register] failed:", error instanceof Error ? error.message : "unknown");
    return fail("server", 500);
  }
}
