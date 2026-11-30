/** Reads a project inquiry (the public form and a partner's dashboard use the same fields). */
import "server-only";
import { reader } from "../guard";
import { CONTRACT_FORM_KEYS, SITE_KEYS, SIZE_KEYS, TIMING_KEYS, capLabel } from "./data";
import { jpReader } from "./form";
import { hasLink, suggestCapabilities } from "./rules";
import type { NewProject } from "./platform";

export function readProject(form: FormData): { invalid: string[]; input: Omit<NewProject, "consentText" | "attribution" | "referralCode" | "agentId"> } {
  const r = reader(form);
  const j = jpReader(form);
  const invalid: string[] = [];
  const need = <T,>(name: string, value: T, ok: boolean = Boolean(value)): T => {
    if (!ok) invalid.push(name);
    return value;
  };
  const corporate = j.corporateNumber();
  need("corporate_number", corporate, corporate !== null);
  const budget = j.yen("budget_yen");
  need("budget_yen", budget, budget !== null);
  // Easy to use (30 Nov 2026): what is needed and where, the company and how to reach it. Everything else is optional;
  // the person who reads the request asks for what is missing (missingInformation). A first contact is a request for a
  // quote or advice ("estimate") unless the company says otherwise; the fields are read from the text when none is ticked.
  const description = j.text("description", 4000);
  const chosen = j.capabilities();
  const capabilities = chosen.length ? chosen : suggestCapabilities(description);
  const title = j.text("project_title", 120) || description.replace(/\s+/g, " ").trim().slice(0, 40);
  const contractForm = j.oneOf("contract_form", CONTRACT_FORM_KEYS, "estimate");
  const siteType = j.oneOf("site_type", SITE_KEYS, "other");
  const timing = j.oneOf("timing", TIMING_KEYS, "undecided")!;
  const size = j.oneOf("size_band", SIZE_KEYS, "unknown")!;
  const refrigerant = j.oneOf("refrigerant", ["yes", "no", "unknown"] as const, "unknown")!;
  const prefecture = need("prefecture", j.prefecture());
  const input = {
    company: need("company", r.text("company", 120)),
    name: need("name", r.text("name", 80)),
    email: need("email", r.email("email")) ?? "",
    phone: need("phone", j.phone()) ?? "",
    title: j.text("title", 60),
    corporateNumber: corporate ?? "",
    data: {
      "ご担当者名（フリガナ）": j.text("name_kana", 80),
      所在地: j.text("address", 160),
      秘密保持契約: form.get("nda") === "yes" ? "締結を希望する" : "",
      施設: siteType ?? "",
      必要な分野: chosen.length ? chosen.map(capLabel).join("、") : capabilities.length ? `（未選択。内容から推定：${capabilities.map(capLabel).join("、")}）` : "（未選択）",
      "概算予算（税込）": typeof budget === "number" ? `${budget.toLocaleString("ja-JP")}円` : "",
    },
    opportunity: {
      title: need("project_title", title, title.length >= 2),
      description: need("description", description, description.length >= 10),
      capabilities,
      prefecture: prefecture ?? "",
      municipality: j.text("municipality", 60),
      site_type: siteType ?? "",
      contract_form: contractForm ?? "",
      timing,
      size_band: size,
      refrigerant: capabilities.includes("hvac") ? refrigerant : "unknown",
      public_listing: form.get("public_listing") === "yes",
      budget_yen: typeof budget === "number" ? budget : null,
    },
  };
  // These three are repeated in the acknowledgment email: no web address there, so no one can send a link in our name.
  for (const [field, value] of [["company", input.company], ["name", input.name], ["project_title", title]] as const) if (hasLink(value ?? "")) invalid.push(field);
  return { invalid, input };
}
