"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import type { Dict } from "@/content";
import { Done, Field, Honeypot, Select, Submit, useSubmit } from "@/components/Forms";
import {
  AGENT_TYPES,
  AGENT_TYPE_KEYS,
  AVAILABILITY,
  CAPABILITIES,
  CAPABILITY_KEYS,
  CONTRACT_FORMS,
  CONTRACT_FORM_KEYS,
  EMPLOYEES,
  EMPLOYEE_KEYS,
  INTERESTS,
  INTEREST_KEYS,
  LICENCES,
  LICENCE_KEYS,
  NATIONWIDE,
  PREFECTURES,
  REGIONS,
  SITE_KEYS,
  SITE_TYPES,
  SIZE_BANDS,
  SIZE_KEYS,
  TIMINGS,
  TIMING_KEYS,
  prefName,
} from "@/lib/jp/data";
import { DECLARATION_AGENT_PROJECT, DECLARATION_CONTRACTOR, DECLARATION_ORG, DECLARATION_PROJECT, DECLARATION_PROJECT_NOW } from "@/lib/jp/copy";

type FormText = Dict["form"];
const REF_KEY = "iw_ref";

/** A partner's referral code from ?ref= (kept for the tab's session), posted with the form. */
function RefField() {
  const [ref, setRef] = useState("");
  useEffect(() => {
    try {
      const fromUrl = new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase() ?? "";
      if (/^R[A-HJ-NP-Z2-9]{6}$/.test(fromUrl)) window.sessionStorage.setItem(REF_KEY, fromUrl);
      setRef(window.sessionStorage.getItem(REF_KEY) ?? "");
    } catch {
      // storage blocked: no referral recorded
    }
  }, []);
  return <input type="hidden" name="ref" value={ref} />;
}

/** After a refused submit, the first field marked invalid gets the focus (long forms). */
function useFocusInvalid(status: string, invalid: string[]) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (status !== "invalid") return;
    const el = ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    el?.focus({ preventScroll: true });
  }, [status, invalid]);
  return ref;
}

export function Section({ children }: { children: ReactNode }) {
  return <p className="mt-2 border-b border-line pb-2 text-[13px] font-bold tracking-[0.12em] text-orange sm:col-span-2">{children}</p>;
}

const Req = () => <span className="ml-1.5 rounded bg-orange/10 px-1.5 py-0.5 text-[11.5px] font-bold text-orange-deep">必須</span>;
const Opt = () => <span className="ml-1.5 rounded bg-sky px-1.5 py-0.5 text-[11.5px] font-semibold text-mute">任意</span>;
const L = ({ text, req }: { text: string; req?: boolean }) => (
  <>
    {text}
    {req ? <Req /> : <Opt />}
  </>
);

/** A labelled field whose label carries 必須 / 任意. */
function F({ id, label, req, wide, hint, children }: { id: string; label: string; req?: boolean; wide?: boolean; hint?: string; children: ReactNode }) {
  return (
    <div data-label={label} className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-semibold text-navy">
        <L text={label} req={req} />
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[13px] leading-relaxed text-mute">{hint}</p>}
    </div>
  );
}

/** Checkboxes in a fieldset (capabilities, interests, sizes). */
function Checks({ name, legend, options, req, bad, defaults = [], hint }: { name: string; legend: string; options: [string, string][]; req?: boolean; bad?: boolean; defaults?: string[]; hint?: string }) {
  return (
    <fieldset data-label={legend} className="sm:col-span-2" aria-invalid={bad || undefined}>
      <legend className="mb-2 text-[14px] font-semibold text-navy">
        <L text={legend} req={req} />
      </legend>
      <div className={`grid gap-2 rounded-lg p-1 sm:grid-cols-2 ${bad ? "ring-2 ring-orange/50" : ""}`}>
        {options.map(([value, label]) => (
          <label key={value} className="flex cursor-pointer items-start gap-2.5 rounded-md bg-mist px-3 py-2.5 text-[14.5px] text-ink ring-1 ring-line has-[:checked]:bg-sky has-[:checked]:ring-navy/40">
            <input type="checkbox" name={name} value={value} defaultChecked={defaults.includes(value)} className="mt-0.5 size-4 shrink-0 accent-navy" aria-invalid={bad || undefined} />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {hint && <p className="mt-1.5 text-[13px] text-mute">{hint}</p>}
    </fieldset>
  );
}

/** Prefectures by region, with 全国 (nationwide). */
export function Coverage({ name = "coverage", legend, bad, defaults = [] }: { name?: string; legend: string; bad?: boolean; defaults?: string[] }) {
  const [all, setAll] = useState(defaults.includes(NATIONWIDE));
  return (
    <fieldset data-label={legend} className="sm:col-span-2" aria-invalid={bad || undefined}>
      <legend className="mb-2 text-[14px] font-semibold text-navy">
        <L text={legend} req />
      </legend>
      <div className={`rounded-lg p-1 ${bad ? "ring-2 ring-orange/50" : ""}`}>
        <label className="mb-2 inline-flex cursor-pointer items-center gap-2.5 rounded-md bg-sky px-3 py-2.5 text-[14.5px] font-semibold text-navy ring-1 ring-navy/20">
          <input type="checkbox" name={name} value={NATIONWIDE} defaultChecked={all} onChange={(e) => setAll(e.target.checked)} className="size-4 accent-navy" aria-invalid={bad || undefined} />
          全国に対応
        </label>
        <div className={`space-y-2 ${all ? "pointer-events-none opacity-40" : ""}`}>
          {REGIONS.map((r) => (
            <div key={r.name} className="rounded-md bg-mist p-3 ring-1 ring-line">
              <p className="mb-2 text-[12.5px] font-bold text-mute">{r.name}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {r.codes.map((c) => (
                  <label key={c} className="inline-flex cursor-pointer items-center gap-1.5 text-[14px]">
                    <input type="checkbox" name={name} value={c} defaultChecked={defaults.includes(c)} disabled={all} className="size-4 accent-navy" />
                    {prefName(c)}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </fieldset>
  );
}

function Declaration({ text, bad, name = "declaration" }: { text: string; bad?: boolean; name?: string }) {
  // Arrived through a partner's referral link: say so before the declaration (the partner sees the company and progress).
  const [referred, setReferred] = useState(false);
  useEffect(() => {
    try {
      setReferred(Boolean(window.sessionStorage.getItem(REF_KEY)));
    } catch {
      // storage blocked
    }
  }, []);
  return (
    <label data-label="誓約・同意" data-declaration="" className={`flex items-start gap-3 rounded-lg bg-sky p-4 text-[14.5px] leading-relaxed text-ink sm:col-span-2 ${bad ? "ring-2 ring-orange/60" : "ring-1 ring-navy/10"}`}>
      <input type="checkbox" name={name} value="yes" className="mt-1 size-4 shrink-0 accent-navy" aria-invalid={bad || undefined} />
      <span>
        {text}
        {referred && <span className="mt-1 block text-[13px] text-navy">紹介パートナーのリンクからお越しのため、そのパートナーにも社名と進捗状況が表示されます。</span>}
        <span className="mt-1 block text-[13px] text-mute">
          <a href="/ja/business-terms" target="_blank" className="font-semibold text-navy underline underline-offset-2">
            法人向けサービス利用規約・個人情報の取扱い
          </a>
        </span>
      </span>
    </label>
  );
}

const prefOptions = PREFECTURES.map(([c, n]) => [c, n] as [string, string]);
const capOptions = CAPABILITY_KEYS.map((k) => [k, CAPABILITIES[k].label] as [string, string]);

/** Company block shared by the business and partner forms. */
/** Country and city for a partner outside Japan (agent type international), in place of the Japanese address. */
function AbroadFields({ p, bad, countries }: { p: string; bad: (n: string) => true | undefined; countries: [string, string][] }) {
  return (
    <>
      <F id={`${p}-company`} label="会社名（Company name）" req>
        <input id={`${p}-company`} name="company" maxLength={120} autoComplete="organization" className="field" aria-invalid={bad("company")} />
      </F>
      <F id={`${p}-web`} label="ウェブサイト（Website）">
        <input id={`${p}-web`} name="website" maxLength={200} placeholder="https://" className="field placeholder:text-mute/60" aria-invalid={bad("website")} />
      </F>
      <F id={`${p}-country`} label="国・地域（Country）" req>
        <Select id={`${p}-country`} name="country" options={countries} placeholder="選択してください / Select" optional bad={bad("country")} />
      </F>
      <F id={`${p}-city`} label="都市（City）" req>
        <input id={`${p}-city`} name="city" maxLength={60} autoComplete="address-level2" className="field" aria-invalid={bad("city")} />
      </F>
      <F id={`${p}-addr`} label="所在地（Address）" wide>
        <input id={`${p}-addr`} name="address_line" maxLength={120} autoComplete="street-address" className="field" />
      </F>
    </>
  );
}

function CompanyFields({ p, bad }: { p: string; bad: (n: string) => true | undefined }) {
  return (
    <>
      <F id={`${p}-company`} label="会社名（屋号）" req>
        <input id={`${p}-company`} name="company" maxLength={120} autoComplete="organization" placeholder="例：株式会社一対電設" className="field placeholder:text-mute/60" aria-invalid={bad("company")} />
      </F>
      <F id={`${p}-kana`} label="会社名（フリガナ）">
        <input id={`${p}-kana`} name="company_kana" maxLength={120} placeholder="例：カブシキガイシャイッツイデンセツ" className="field placeholder:text-mute/60" />
      </F>
      <F id={`${p}-cn`} label="法人番号（13桁）" hint="個人事業主の方は空欄で構いません。国税庁の法人番号公表サイトで照合します。">
        <input id={`${p}-cn`} name="corporate_number" inputMode="numeric" maxLength={16} placeholder="例：1234567890123" className="field placeholder:text-mute/60" aria-invalid={bad("corporate_number")} />
      </F>
      <F id={`${p}-web`} label="ウェブサイト">
        <input id={`${p}-web`} name="website" maxLength={200} placeholder="https://" className="field placeholder:text-mute/60" aria-invalid={bad("website")} />
      </F>
      <F id={`${p}-postal`} label="郵便番号">
        <input id={`${p}-postal`} name="postal_code" inputMode="numeric" autoComplete="postal-code" maxLength={10} placeholder="例：105-0011" className="field placeholder:text-mute/60" aria-invalid={bad("postal_code")} />
      </F>
      <F id={`${p}-pref`} label="本社所在地（都道府県）" req>
        <Select id={`${p}-pref`} name="prefecture" options={prefOptions} placeholder="選択してください" optional bad={bad("prefecture")} />
      </F>
      <F id={`${p}-muni`} label="市区町村" req>
        <input id={`${p}-muni`} name="municipality" maxLength={60} autoComplete="address-level2" placeholder="例：港区" className="field placeholder:text-mute/60" aria-invalid={bad("municipality")} />
      </F>
      <F id={`${p}-addr`} label="町名・番地・建物名">
        <input id={`${p}-addr`} name="address_line" maxLength={120} autoComplete="address-line1" placeholder="例：芝公園4-2-8" className="field placeholder:text-mute/60" />
      </F>
    </>
  );
}

function PersonFields({ p, bad, emailHint, abroad }: { p: string; bad: (n: string) => true | undefined; emailHint?: string; abroad?: boolean }) {
  return (
    <>
      <F id={`${p}-name`} label="ご担当者名" req>
        <input id={`${p}-name`} name="name" maxLength={80} autoComplete="name" placeholder="例：山田 太郎" className="field placeholder:text-mute/60" aria-invalid={bad("name")} />
      </F>
      <F id={`${p}-kana`} label="ご担当者名（フリガナ）">
        <input id={`${p}-kana`} name="name_kana" maxLength={80} placeholder="例：ヤマダ タロウ" className="field placeholder:text-mute/60" />
      </F>
      <F id={`${p}-title`} label="部署・役職">
        <input id={`${p}-title`} name="title" maxLength={60} autoComplete="organization-title" placeholder="例：工事部 部長" className="field placeholder:text-mute/60" />
      </F>
      <F id={`${p}-email`} label="メールアドレス（会社）" req hint={emailHint}>
        <input id={`${p}-email`} name="email" type="email" maxLength={120} autoComplete="email" className="field" aria-invalid={bad("email")} />
      </F>
      <F id={`${p}-phone`} label={abroad ? "電話番号（Phone, with country code）" : "電話番号"} req>
        <input id={`${p}-phone`} name="phone" type="tel" maxLength={30} autoComplete="tel" placeholder={abroad ? "+1 307 555 0100" : "例：03-1234-5678"} className="field placeholder:text-mute/60" aria-invalid={bad("phone")} />
      </F>
    </>
  );
}

const FILE_HINT = "PDF、JPG、PNG、Word。3ファイル・合計4MBまで。";
function Files({ id, label, hint, bad }: { id: string; label: string; hint: string; bad?: boolean }) {
  return (
    <F id={id} label={label} wide hint={`${hint}${FILE_HINT}`}>
      <input id={id} name="documents" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.heic,.doc,.docx" className="field file:mr-3 file:rounded file:border-0 file:bg-sky file:px-3 file:py-1.5 file:text-navy" aria-invalid={bad} />
    </F>
  );
}

// ------------------------------------------------------------------ 入力内容の確認 (the confirmation screen)

/** What was filled in, label by label, read from the form itself (data-label on each field or group). */
function collect(form: HTMLFormElement): [string, string][] {
  const rows = new Map<string, string[]>();
  let declared: boolean | null = null;
  for (const el of Array.from(form.elements) as (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[]) {
    if (!el.name || el.type === "hidden" || el.disabled) continue;
    const host = el.closest<HTMLElement>("[data-label]");
    if (!host) continue;
    if (host.hasAttribute("data-declaration")) {
      declared = (el as HTMLInputElement).checked;
      continue;
    }
    let value = "";
    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
      if (!el.checked) continue;
      value = (el.closest("label")?.textContent ?? el.value).trim();
    } else if (el instanceof HTMLSelectElement) {
      value = el.value ? (el.selectedOptions[0]?.textContent ?? "").trim() : "";
    } else if (el instanceof HTMLInputElement && el.type === "file") {
      value = Array.from(el.files ?? []).map((f) => f.name).join("、");
    } else value = el.value.trim();
    if (!value) continue;
    const label = host.dataset.label ?? "";
    rows.set(label, [...(rows.get(label) ?? []), value]);
  }
  const out = [...rows].map(([k, v]) => [k, v.join("、")] as [string, string]);
  if (declared !== null) out.push(["誓約・同意", declared ? "同意する" : "チェックされていません（修正する から同意をお願いします）"]);
  return out;
}

/**
 * A Japanese form with 入力 -> 入力内容の確認 -> 送信. The fields stay in the form (hidden while reviewing), so the
 * final submit posts exactly what was reviewed; a field the server refuses brings the form back, highlighted.
 */
function ConfirmForm({ formRef, submit, status, f, label, children }: { formRef: RefObject<HTMLFormElement | null>; submit: (e: FormEvent<HTMLFormElement>) => void; status: Parameters<typeof Submit>[0]["status"]; f: FormText; label: string; children: ReactNode }) {
  const [review, setReview] = useState<[string, string][] | null>(null);
  useEffect(() => {
    if (status === "invalid") setReview(null);
  }, [status]);
  return (
    <form
      ref={formRef}
      noValidate
      encType="multipart/form-data"
      className="grid scroll-mt-28 gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        if (review) return submit(e);
        e.preventDefault();
        setReview(collect(e.currentTarget));
        e.currentTarget.scrollIntoView({ block: "start", behavior: "smooth" });
      }}
    >
      <div className={review ? "hidden" : "contents"}>
        {children}
        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
          <button type="submit" className="inline-flex items-center justify-center gap-3 rounded-md bg-navy px-7 py-4 text-[16px] font-semibold text-white transition hover:bg-navy-deep">
            入力内容を確認する
          </button>
          {status === "invalid" && <p className="text-[14.5px] font-medium text-orange-deep">{f.invalid}</p>}
        </div>
      </div>
      {review && (
        <div className="sm:col-span-2">
          <p className="font-display text-[26px] text-navy">入力内容の確認</p>
          <p className="mt-2 text-[14.5px] text-mute">内容をご確認のうえ、送信してください。修正する場合は「修正する」を押してください。</p>
          <dl className="mt-5 divide-y divide-line rounded-xl ring-1 ring-line">
            {review.map(([k, v]) => (
              <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[220px_1fr]">
                <dt className="text-[13.5px] font-semibold text-navy">{k}</dt>
                <dd className="whitespace-pre-wrap break-words text-[14.5px] text-ink/85">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 grid gap-3">
            <Submit t={f} label={label} status={status} />
            <button type="button" onClick={() => setReview(null)} className="justify-self-start rounded-md px-5 py-3 text-[15px] font-semibold text-navy ring-1 ring-navy/30 hover:bg-sky">
              修正する
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

// ------------------------------------------------------------------ the business (協力会社)

export function ContractorForm({ f }: { f: FormText }) {
  const { status, submit, bad, invalid } = useSubmit("/api/jp/register");
  const ref = useFocusInvalid(status, invalid);
  if (status === "done")
    return (
      <Done
        title="ご登録を受け付けました"
        text="ご登録のメールアドレスに、受付番号とダッシュボードへのリンクをお送りしました。担当者が会社情報と許可・登録を確認し、確認が済みましたら案件のご案内が届くようになります。"
      />
    );
  return (
    <ConfirmForm formRef={ref} submit={submit} status={status} f={f} label="この内容で登録する">
      <input type="hidden" name="role" value="contractor" />
      <input type="hidden" name="lang" value="ja" />
      <Honeypot />
      <RefField />
      <Section>会社情報</Section>
      <CompanyFields p="jc" bad={bad} />
      <Section>ご担当者</Section>
      <PersonFields p="jc" bad={bad} emailHint="案件のご案内と、ダッシュボードへのリンクをお送りします。" />
      <Section>対応分野と対応地域</Section>
      <Checks name="capabilities" legend="対応できる分野（複数選択可）" options={capOptions} req bad={Boolean(bad("capabilities"))} />
      <Coverage legend="対応地域" bad={Boolean(bad("coverage"))} />
      <Section>許可・登録・資格</Section>
      <p className="text-[14px] leading-relaxed text-mute sm:col-span-2">お持ちの許可・登録の番号をご記入ください。担当者が公的な登録簿で確認し、確認が済んだ分野の案件だけをご案内します。お持ちでないものは空欄で構いません。</p>
      {LICENCE_KEYS.map((k) => (
        <F key={k} id={`jc-lic-${k}`} label={LICENCES[k].label} wide={k === "construction"}>
          <input id={`jc-lic-${k}`} name={`licence_${k}`} maxLength={120} placeholder={LICENCES[k].hint} className="field placeholder:text-mute/60" />
        </F>
      ))}
      <F id="jc-ins" label="加入している保険" wide>
        <input id="jc-ins" name="insurance" maxLength={300} placeholder="例：請負業者賠償責任保険（てん補限度額1億円）、生産物賠償責任保険" className="field placeholder:text-mute/60" />
      </F>
      {/* Easy to use (30 Nov 2026): what we must check stays above; the rest is optional and folded away. */}
      <details open={Boolean(bad("invoice_reg_no") || bad("documents")) || undefined} className="rounded-lg bg-mist px-4 py-3 ring-1 ring-line sm:col-span-2">
        <summary className="cursor-pointer text-[15px] font-semibold text-navy">
          詳しい情報を入力する（任意）<span className="ml-2 text-[13px] font-normal text-mute">ご紹介の精度が上がります。</span>
        </summary>
        <div className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
      <F id="jc-est" label="設立年">
        <input id="jc-est" name="established" maxLength={20} placeholder="例：1998年" className="field placeholder:text-mute/60" />
      </F>
      <F id="jc-emp" label="従業員数">
        <Select id="jc-emp" name="employees" options={EMPLOYEE_KEYS.map((k) => [k, EMPLOYEES[k]])} placeholder="選択してください" defaultValue="" optional />
      </F>
      <F id="jc-qual" label="保有資格・技術者" wide>
        <textarea id="jc-qual" name="qualifications" rows={3} maxLength={600} placeholder="例：第一種電気工事士 4名、1級電気工事施工管理技士 2名、第三種電気主任技術者 1名" className="field resize-y placeholder:text-mute/60" />
      </F>
      <F id="jc-reg" label="適格請求書発行事業者の登録番号" hint="「T」から始まる14文字。登録がある場合のみ、請求書に記載します。">
        <input id="jc-reg" name="invoice_reg_no" maxLength={16} placeholder="例：T1234567890123" className="field placeholder:text-mute/60" aria-invalid={bad("invoice_reg_no")} />
      </F>
      <F id="jc-cap" label="施工体制" wide>
        <input id="jc-cap" name="capacity" maxLength={400} placeholder="例：自社施工班3班（12名）、同時に3現場まで対応可能、夜間・休日作業可" className="field placeholder:text-mute/60" />
      </F>
      <F id="jc-eq" label="主な機材・設備" wide>
        <textarea id="jc-eq" name="equipment" rows={2} maxLength={800} placeholder="例：高所作業車2台、絶縁抵抗計、冷媒回収装置" className="field resize-y placeholder:text-mute/60" />
      </F>
      <F id="jc-pref" label="得意な案件・ご希望" wide>
        <textarea id="jc-pref" name="preferences" rows={3} maxLength={800} placeholder="例：稼働中のデータセンターでの電源設備更新、工場の受変電設備改修を得意としています。" className="field resize-y placeholder:text-mute/60" />
      </F>
      <Checks name="sizes" legend="ご希望の案件規模" options={SIZE_KEYS.filter((k) => k !== "unknown").map((k) => [k, SIZE_BANDS[k]])} />
      <F id="jc-av" label="新規案件の対応可能時期">
        <Select id="jc-av" name="availability" options={Object.entries(AVAILABILITY)} defaultValue="now" optional />
      </F>
      <Checks name="interests" legend="関心のある取引" options={INTEREST_KEYS.map((k) => [k, INTERESTS[k]])} defaults={["prime", "sub"]} />
      <Files id="jc-docs" label="許可証・保険証券などの書類" hint="建設業許可通知書、電気工事業の登録通知書、保険証券の写しなど。" bad={bad("documents")} />
        </div>
      </details>
      <Declaration text={DECLARATION_CONTRACTOR} bad={Boolean(bad("declaration"))} />
    </ConfirmForm>
  );
}

// ------------------------------------------------------------------ the referral / agency partner

export function AgentForm({ f, countries }: { f: FormText; countries: [string, string][] }) {
  const { status, submit, bad, invalid } = useSubmit("/api/jp/register");
  const ref = useFocusInvalid(status, invalid);
  const [abroad, setAbroad] = useState(false);
  if (status === "done")
    return <Done title="お申し込みを受け付けました" text="ご登録のメールアドレスに、受付番号とダッシュボードへのリンクをお送りしました。担当者が会社情報を確認し、担当範囲や条件について書面でのお取り決めをご相談いたします。" />;
  return (
    <ConfirmForm formRef={ref} submit={submit} status={status} f={f} label="この内容で申し込む">
      <input type="hidden" name="role" value="agent" />
      <input type="hidden" name="lang" value="ja" />
      <Honeypot />
      <Section>会社情報</Section>
      <F id="ja-type" label="パートナーの種別" req wide hint="海外の企業の方は「海外の企業」をお選びください。英語でご記入いただけます。 Companies outside Japan: choose 海外の企業; you may write in English.">
        <Select id="ja-type" name="agent_type" options={AGENT_TYPE_KEYS.map((k) => [k, AGENT_TYPES[k]])} placeholder="選択してください" optional bad={bad("agent_type")} onChange={(v) => setAbroad(v === "international")} />
      </F>
      {abroad ? <AbroadFields p="ja" bad={bad} countries={countries} /> : <CompanyFields p="ja" bad={bad} />}
      <Section>ご担当者</Section>
      <PersonFields p="ja" bad={bad} abroad={abroad} />
      <Section>担当を希望する範囲</Section>
      <Checks name="capabilities" legend="関係をお持ちの分野（複数選択可）" options={capOptions} req bad={Boolean(bad("capabilities"))} />
      <Coverage legend="担当を希望する地域" bad={Boolean(bad("coverage"))} />
      <F id="ja-net" label="関係をお持ちの企業・業界" req wide hint="社名を挙げる場合は、先方の了承のある範囲でお書きください。">
        <textarea id="ja-net" name="network" rows={4} maxLength={1500} placeholder="例：静岡県内の工場・物流倉庫の設備管理部門と、地元の電気工事会社10社程度との取引があります。" className="field resize-y placeholder:text-mute/60" aria-invalid={bad("network")} />
      </F>
      <F id="ja-prop" label="ご提案・ご質問" wide>
        <textarea id="ja-prop" name="proposal" rows={3} maxLength={1500} className="field resize-y" />
      </F>
      <Declaration text={DECLARATION_ORG} bad={Boolean(bad("declaration"))} />
    </ConfirmForm>
  );
}

// ------------------------------------------------------------------ the project inquiry

/** The project fields; the public form and a partner's dashboard both use them. */
export function ProjectFields({ bad, p = "pj" }: { bad: (n: string) => true | undefined; p?: string }) {
  const [hvac, setHvac] = useState(false);
  const [form, setForm] = useState("");
  // Easy to use (30 Nov 2026): what is needed and where come first; the rest is optional, folded away, and opens by
  // itself when one of its fields needs correcting.
  const [more, setMore] = useState(false);
  const detailBad = ["project_title", "capabilities", "site_type", "contract_form", "budget_yen", "documents"].some((n) => bad(n));
  return (
    <>
      <F id={`${p}-desc`} label="必要な作業" req wide hint="例：稼働中のデータセンターで、UPS 2台の更新と幹線の増設。電気工事士が4名ほど必要です。設備や台数が分かれば、あわせてお書きください。">
        <textarea id={`${p}-desc`} name="description" rows={5} maxLength={4000} className="field resize-y" aria-invalid={bad("description")} />
      </F>
      <F id={`${p}-pref`} label="現場の都道府県" req>
        <Select id={`${p}-pref`} name="prefecture" options={prefOptions} placeholder="選択してください" optional bad={bad("prefecture")} />
      </F>
      <details open={more || detailBad} onToggle={(e) => setMore((e.currentTarget as HTMLDetailsElement).open)} className="group/more rounded-lg bg-mist px-4 py-3 ring-1 ring-line sm:col-span-2">
        <summary className="cursor-pointer text-[15px] font-semibold text-navy">
          詳しく入力する（任意）<span className="ml-2 text-[13px] font-normal text-mute">分かる範囲で。足りない点は担当者からお尋ねします。</span>
        </summary>
        <div className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
      <F id={`${p}-ptitle`} label="案件名" wide>
        <input id={`${p}-ptitle`} name="project_title" maxLength={120} placeholder="例：データセンター2階 UPS更新と幹線の増設" className="field placeholder:text-mute/60" aria-invalid={bad("project_title")} />
      </F>
      <fieldset data-label="必要な分野" className="sm:col-span-2" aria-invalid={bad("capabilities")} onChange={(e) => {
        const t = e.target as unknown as HTMLInputElement;
        if (t.name === "capabilities" && t.value === "hvac") setHvac(t.checked);
      }}>
        <legend className="mb-2 text-[14px] font-semibold text-navy">
          <L text="必要な分野（複数選択可）" />
        </legend>
        <div className={`grid gap-2 rounded-lg p-1 sm:grid-cols-2 ${bad("capabilities") ? "ring-2 ring-orange/50" : ""}`}>
          {capOptions.map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-start gap-2.5 rounded-md bg-mist px-3 py-2.5 text-[14.5px] ring-1 ring-line has-[:checked]:bg-sky has-[:checked]:ring-navy/40">
              <input type="checkbox" name="capabilities" value={value} className="mt-0.5 size-4 shrink-0 accent-navy" />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {hvac && (
        <F id={`${p}-ref`} label="冷媒（フロン類）の充塡・回収を伴いますか" wide>
          <Select id={`${p}-ref`} name="refrigerant" options={[["unknown", "わからない"], ["yes", "はい"], ["no", "いいえ"]]} defaultValue="unknown" optional />
        </F>
      )}
      <F id={`${p}-site`} label="施設の種類">
        <Select id={`${p}-site`} name="site_type" options={SITE_KEYS.map((k) => [k, SITE_TYPES[k]])} placeholder="選択してください" optional bad={bad("site_type")} />
      </F>
      <F id={`${p}-form`} label="ご依頼の形" hint="未選択の場合は「まずは見積・技術的なご相談」として承ります。">
        <Select id={`${p}-form`} name="contract_form" options={CONTRACT_FORM_KEYS.map((k) => [k, CONTRACT_FORMS[k]])} placeholder="選択してください" optional bad={bad("contract_form")} onChange={setForm} />
      </F>
      {form === "staffing" && (
        <p role="note" className="rounded-lg bg-orange/10 p-4 text-[14.5px] leading-relaxed text-orange-deep sm:col-span-2">
          一対ワークスは、日本国内で労働者派遣事業・職業紹介事業の許可を取得していないため、人員の派遣や常駐のご依頼はお受けできません（建設業務への労働者派遣は法律で禁止されています）。このまま送信された場合は一般のお問い合わせとして承り、協力会社へのご案内は行いません。工事や作業を完成させる請負、または業務委託としてのご相談であれば、上の選択肢からお選びください。
        </p>
      )}
      <F id={`${p}-muni`} label="現場の市区町村">
        <input id={`${p}-muni`} name="municipality" maxLength={60} placeholder="例：印西市" className="field placeholder:text-mute/60" />
      </F>
      <F id={`${p}-timing`} label="ご希望の時期">
        <Select id={`${p}-timing`} name="timing" options={TIMING_KEYS.map((k) => [k, TIMINGS[k]])} defaultValue="undecided" optional />
      </F>
      <F id={`${p}-size`} label="概算の規模（税込）" hint="未定で構いません。必要な許可の確認に使います。">
        <Select id={`${p}-size`} name="size_band" options={SIZE_KEYS.map((k) => [k, SIZE_BANDS[k]])} defaultValue="unknown" optional />
      </F>
      <F id={`${p}-budget`} label="ご予算（円・税込）" hint="決まっている場合のみ。協力会社には表示しません。">
        <input id={`${p}-budget`} name="budget_yen" inputMode="numeric" maxLength={16} placeholder="例：12,000,000" className="field placeholder:text-mute/60" aria-invalid={bad("budget_yen")} />
      </F>
      <Files id={`${p}-docs`} label="図面・仕様書・現場写真" hint="関心を示した協力会社だけがダウンロードできます。" bad={bad("documents")} />
        </div>
      </details>
    </>
  );
}

export function ProjectForm({ f, listing }: { f: FormText; listing: boolean }) {
  const { status, submit, bad, invalid, result } = useSubmit("/api/jp/inquiry");
  const ref = useFocusInvalid(status, invalid);
  if (status === "done") {
    const hold = Boolean((result as { hold?: boolean }).hold);
    return (
      <Done
        title="ご相談を受け付けました"
        text={
          hold
            ? "ご入力のメールアドレスに、受付番号と専用ページへのリンクをお送りしました。人員の派遣・常駐についてはお受けできないため、一般のお問い合わせとして承り、担当者からご連絡いたします。"
            : "ご入力のメールアドレスに、受付番号と専用ページ（ダッシュボード）へのリンクをお送りしました。担当者が内容を確認し、条件に合う確認済みの協力会社へご案内いたします。"
        }
      />
    );
  }
  return (
    <ConfirmForm formRef={ref} submit={submit} status={status} f={f} label="この内容で相談する">
      <input type="hidden" name="lang" value="ja" />
      <Honeypot />
      <RefField />
      <Section>ご依頼の内容</Section>
      <ProjectFields bad={bad} />
      <Section>御社について</Section>
      <F id="pj-company" label="会社名" req>
        <input id="pj-company" name="company" maxLength={120} autoComplete="organization" className="field" aria-invalid={bad("company")} />
      </F>
      <F id="pj-cn" label="法人番号（13桁）">
        <input id="pj-cn" name="corporate_number" inputMode="numeric" maxLength={16} className="field" aria-invalid={bad("corporate_number")} />
      </F>
      <F id="pj-addr" label="会社の所在地" wide>
        <input id="pj-addr" name="address" maxLength={160} autoComplete="street-address" placeholder="見積書・請求書の宛先に使います" className="field placeholder:text-mute/60" />
      </F>
      <PersonFields
        p="pj"
        bad={bad}
        emailHint={listing ? "受付のご連絡と、専用ページへのリンクをお送りします。協力会社には、受注確定まで開示しません。" : "受付のご連絡と、専用ページへのリンクをお送りします。協力会社には、了承をいただくまでお伝えしません。"}
      />
      <label data-label="秘密保持契約（NDA）" className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink sm:col-span-2">
        <input type="checkbox" name="nda" value="yes" className="mt-1 size-4 shrink-0 accent-navy" />
        <span>
          秘密保持契約（NDA）の締結を希望する（図面などの資料をお預かりする前に締結します。御社の書式でも構いません）<span className="ml-1.5 rounded bg-sky px-1.5 py-0.5 text-[11.5px] font-semibold text-mute">任意</span>
        </span>
      </label>
      {listing && <label data-label="公開案件一覧への掲載" className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink sm:col-span-2">
        <input type="checkbox" name="public_listing" value="yes" className="mt-1 size-4 shrink-0 accent-navy" />
        <span>
          案件の概要（案件名、都道府県、分野、時期、規模の目安）を、担当者の確認後に「公開案件一覧」へ掲載してもかまいません。社名、市区町村、ご予算、詳しい内容は掲載しません。<span className="ml-1.5 rounded bg-sky px-1.5 py-0.5 text-[11.5px] font-semibold text-mute">任意</span>
        </span>
      </label>}
      <Declaration text={listing ? DECLARATION_PROJECT : DECLARATION_PROJECT_NOW} bad={Boolean(bad("declaration"))} />
    </ConfirmForm>
  );
}

// ------------------------------------------------------------------ a partner registers a project for a client

export function AgentProjectForm({ token }: { token: string }) {
  const { status, submit, bad, invalid } = useSubmit("/api/jp/action");
  const ref = useFocusInvalid(status, invalid);
  const f = AGENT_FORM_TEXT;
  if (status === "done")
    return (
      <Done title="案件を登録しました" text="担当者が発注企業のご担当者に直接ご意向を確認したうえで、協力会社へのご案内を始めます。進捗は「紹介した案件」に表示されます。">
        <button type="button" onClick={() => window.location.reload()} className="rounded-md px-5 py-2.5 text-[14.5px] font-semibold text-navy ring-1 ring-navy/30 hover:bg-sky">
          続けて登録する
        </button>
      </Done>
    );
  return (
    <ConfirmForm formRef={ref} submit={submit} status={status} f={f} label="この内容で登録する">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="action" value="register_project" />
      <Section>案件の内容</Section>
      <ProjectFields bad={bad} p="ag" />
      <Section>発注企業</Section>
      <F id="ag-company" label="発注企業の会社名" req>
        <input id="ag-company" name="company" maxLength={120} className="field" aria-invalid={bad("company")} />
      </F>
      <F id="ag-cn" label="発注企業の法人番号">
        <input id="ag-cn" name="corporate_number" inputMode="numeric" maxLength={16} className="field" aria-invalid={bad("corporate_number")} />
      </F>
      <PersonFields p="ag" bad={bad} emailHint="担当者からのご意向確認に使います。発注企業へ自動でメールが送られることはありません。" />
      <label data-label="発注企業の了承" data-declaration="" className={`flex items-start gap-3 rounded-lg bg-sky p-4 text-[14.5px] leading-relaxed sm:col-span-2 ${bad("client_ok") ? "ring-2 ring-orange/60" : "ring-1 ring-navy/10"}`}>
        <input type="checkbox" name="client_ok" value="yes" className="mt-1 size-4 shrink-0 accent-navy" aria-invalid={bad("client_ok")} />
        <span>{DECLARATION_AGENT_PROJECT}</span>
      </label>
    </ConfirmForm>
  );
}

/** Form messages for the dashboard forms (same words as the Japanese site). */
const AGENT_FORM_TEXT = {
  sending: "送信中",
  failed: "送信できませんでした。もう一度お試しいただくか、contact@ittsuiworks.com までご連絡ください。",
  invalid: "強調表示された項目をご確認ください。",
  busy: "送信回数が上限に達しました。数分おいてからお試しください。",
  duplicate: "すでに登録されています。",
} as unknown as FormText;

// ------------------------------------------------------------------ sign-in link

export function SignInForm({ f, text }: { f: FormText; text: { email: string; submit: string; sent: string } }) {
  const { status, submit, bad } = useSubmit("/api/jp/signin");
  if (status === "done") return <Done title="メールをご確認ください" text={text.sent} />;
  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <Honeypot />
      <Field id="si-email" label={text.email}>
        <input id="si-email" name="email" type="email" required maxLength={120} autoComplete="email" className="field" aria-invalid={bad("email")} />
      </Field>
      <Submit t={f} label={text.submit} status={status} />
    </form>
  );
}

/** The last dashboard this browser opened (saved on the dashboard page), for phones that installed the site. */
export function LastDashboard({ label }: { label: string }) {
  const [href, setHref] = useState("");
  useEffect(() => {
    try {
      const v = window.localStorage.getItem("iw_dashboard") ?? "";
      if (/^\/ja\/business\/[\w-]{20,40}$/.test(v)) {
        // Opened from the home-screen icon (start_url ?source=app): go straight to the dashboard.
        if (new URLSearchParams(window.location.search).get("source") === "app") return window.location.replace(v);
        setHref(v);
      }
    } catch {
      // storage blocked
    }
  }, []);
  if (!href) return null;
  return (
    <a href={href} className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-3 text-[15px] font-semibold text-white hover:bg-navy-deep">
      {label}
    </a>
  );
}

