/**
 * The three dashboards of the Japan platform (28 Nov 2026): a business (協力会社), a client's project (発注企業), a
 * referral partner. Server-rendered; every button is an <Action> that the server authorises again.
 */
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { Card } from "@/components/Shell";
import { Label } from "@/components/Typo";
import { AGREEMENT_STATUS, INVOICE_STATUS, OFFER_STATUS, ORG_STAGE, PARTNER_RULES, PAYMENT_NOTE, PROJECT_STAGE, QUOTE_STATUS } from "@/lib/jp/copy";
import { AVAILABILITY, CAPABILITIES, CAPABILITY_KEYS, CONTRACT_FORMS, EMPLOYEES, LICENCES, LICENCE_KEYS, NATIONWIDE, SITE_TYPES, SIZE_BANDS, TIMINGS, capLabel, isCapability, prefName } from "@/lib/jp/data";
import { placeOf, type Agreement, type AgreedTerms, type Arrangement, type FeeRecord, type Invoice, type InterestView, type Message, type OfferView, type Opportunity, type Org, type Quote } from "@/lib/jp/platform";
import { addDays, jpDate, jpDateTime, jstToday, licenceCheckKey, licencesFor, yen } from "@/lib/jp/rules";
import type { Inquiry } from "@/lib/pipeline";
import { SITE_URL } from "@/lib/site";
import { Action, LineItems } from "./JpActions";
import { AgentProjectForm, Coverage } from "./JpForms";

const label = <T extends Record<string, string>>(map: T, key: string) => map[key as keyof T] ?? key;
const doc = (token: string, id: string) => `/ja/business/${token}/doc/${id}`;

export function Section({ id, title, children, note }: { id?: string; title: string; children: ReactNode; note?: string }) {
  return (
    <section id={id} className="scroll-mt-24">
      <Label>{title}</Label>
      {note && <p className="mt-3 max-w-[48rem] text-[14.5px] leading-relaxed text-mute">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-line">
      {rows
        .filter(([, v]) => v !== "" && v !== null && v !== undefined)
        .map(([k, v]) => (
          <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[180px_1fr]">
            <dt className="text-[13.5px] font-semibold text-navy">{k}</dt>
            <dd className="whitespace-pre-wrap break-words text-[14.5px] text-ink/85">{v}</dd>
          </div>
        ))}
    </dl>
  );
}

export const Badge = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12.5px] font-bold ${ok ? "bg-navy text-white" : "bg-mist text-mute ring-1 ring-line"}`}>{children}</span>
);

const field = "field placeholder:text-mute/60";
const In = ({ name, label: l, ...rest }: { name: string; label: string } & InputHTMLAttributes<HTMLInputElement>) => (
  <label className="block">
    <span className="mb-1 block text-[13.5px] font-semibold text-navy">{l}</span>
    <input name={name} className={field} {...rest} />
  </label>
);
const Area = ({ name, label: l, ...rest }: { name: string; label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <label className="block">
    <span className="mb-1 block text-[13.5px] font-semibold text-navy">{l}</span>
    <textarea name={name} className={`${field} resize-y`} {...rest} />
  </label>
);

/** The facts of a project, as a business or the client sees them (never the budget for a business). */
function ProjectFacts({ o, budget }: { o: Opportunity; budget?: boolean }) {
  return (
    <Facts
      rows={[
        ["分野", o.capabilities.map(capLabel).join("、")],
        ["場所", placeOf(o)],
        ["施設", label(SITE_TYPES, o.site_type)],
        ["ご依頼の形", label(CONTRACT_FORMS, o.contract_form)],
        ["時期", label(TIMINGS, o.timing)],
        ["規模の目安（税込）", label(SIZE_BANDS, o.size_band)],
        ["冷媒の充塡・回収", o.capabilities.includes("hvac") ? ({ yes: "あり", no: "なし", unknown: "未確認" } as Record<string, string>)[o.refrigerant] : ""],
        ["ご予算（税込）", budget && o.budget_yen ? yen(o.budget_yen) : ""],
        ["内容", o.description],
      ]}
    />
  );
}

function Thread({ messages, me }: { messages: Message[]; me: "client" | "contractor" }) {
  if (!messages.length) return <p className="text-[14px] text-mute">まだメッセージはありません。</p>;
  const who = { client: "発注企業", contractor: "協力会社", admin: "一対ワークス" };
  return (
    <ol className="space-y-2.5">
      {messages.map((m) => (
        <li key={m.id} className={`max-w-[46rem] rounded-xl px-4 py-3 text-[14.5px] ${m.author === me ? "ml-auto bg-sky" : m.author === "admin" ? "bg-amber/10 ring-1 ring-amber/30" : "bg-mist ring-1 ring-line"}`}>
          <p className="text-[12px] font-semibold text-mute">
            {m.author === me ? "自社" : who[m.author]} ・ {jpDateTime(m.at)}
          </p>
          <p className="mt-1 whitespace-pre-wrap break-words">{m.text}</p>
        </li>
      ))}
    </ol>
  );
}

function MessageForm({ token, offer }: { token: string; offer: string }) {
  return (
    <Action token={token} action="message" hidden={{ offer }} label="メッセージを送る" tone="navy" className="mt-4">
      <Area name="text" label="新しいメッセージ" rows={3} maxLength={4000} placeholder="ご質問や、現地調査の日程のご相談など。連絡先の交換は受注確定後に行えます。" />
    </Action>
  );
}

function QuoteList({ quotes, token }: { quotes: Quote[]; token: string }) {
  if (!quotes.length) return null;
  return (
    <ul className="space-y-2">
      {quotes.map((q) => (
        <li key={q.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-mist px-4 py-3 text-[14px] ring-1 ring-line">
          <span>
            <b className="text-navy">{q.number}</b> ・ 合計 {yen(q.total)}（税込） ・ 有効期限 {jpDate(q.valid_until)}
          </span>
          <span className="flex items-center gap-3">
            <Badge ok={q.status === "accepted"}>{label(QUOTE_STATUS, q.status === "submitted" && q.valid_until < jstToday() ? "expired" : q.status)}</Badge>
            <a href={doc(token, q.id)} className="font-semibold text-navy underline underline-offset-4">
              見積書を表示
            </a>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Contacts({ terms, side }: { terms: AgreedTerms; side: "client" | "contractor" }) {
  const p = terms[side];
  return (
    <Facts
      rows={[
        ["会社名", p.company],
        ["ご担当者", `${p.name}${p.role ? `（${p.role}）` : ""}`],
        ["メール", p.email],
        ["電話", p.phone],
        ["所在地", p.address],
      ]}
    />
  );
}

function InvoiceList({ invoices, token, me }: { invoices: Invoice[]; token: string; me: "client" | "contractor" }) {
  if (!invoices.length) return null;
  return (
    <ul className="space-y-3">
      {invoices.map((v) => (
        <li key={v.id} className="rounded-lg bg-mist px-4 py-3 text-[14px] ring-1 ring-line">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <b className="text-navy">{v.number}</b> ・ {yen(v.total)}（税込） ・ 期限 {jpDate(v.due_date)} ・ 振込番号 {v.payment_reference}
            </span>
            <span className="flex items-center gap-3">
              <Badge ok={v.status === "paid"}>{label(INVOICE_STATUS, v.status)}</Badge>
              <a href={doc(token, v.id)} className="font-semibold text-navy underline underline-offset-4">
                請求書を表示
              </a>
            </span>
          </div>
          {v.payer_notice_at && v.status === "issued" && <p className="mt-1 text-[13px] text-mute">{jpDateTime(v.payer_notice_at)} に、発注企業から振込済みのご連絡がありました。</p>}
          {v.status === "paid" && v.paid_at && <p className="mt-1 text-[13px] text-mute">{jpDate(v.paid_at)} に {yen(v.paid_amount)} の入金を確認（{v.confirmed_by}）</p>}
          {me === "client" && v.status === "issued" && !v.payer_notice_at && (
            <Action token={token} action="pay_notice" hidden={{ invoice: v.id }} label="振込を行ったことを連絡する" tone="white" done="協力会社にお知らせしました。" />
          )}
          {me === "contractor" && v.status === "issued" && v.kind === "work" && (
            <Action token={token} action="paid" hidden={{ invoice: v.id }} label="入金を確認した" tone="white" className="mt-2 grid gap-3 sm:grid-cols-3">
              <In name="paid_on" label="入金日" type="date" defaultValue={jstToday()} />
              <In name="amount" label="入金額（円）" inputMode="numeric" defaultValue={String(v.total)} />
              <In name="by" label="確認者のお名前" maxLength={80} />
            </Action>
          )}
        </li>
      ))}
    </ul>
  );
}

// ------------------------------------------------------------------ the business

export function ContractorView({ inq, org, offers, feeInvoices, token, ai, line }: { inq: Inquiry; org: Org; offers: OfferView[]; feeInvoices: Invoice[]; token: string; ai: boolean; line: { on: boolean; friendUrl: string } }) {
  const checks: [string, string][] = [
    ["corporate", "法人番号・会社の実在"],
    ["contact", "ご担当者の在籍"],
    ["insurance", "賠償責任保険"],
    ["antisocial", "反社会的勢力の排除（誓約）"],
  ];
  const licences = (org.profile.licences as string[] | undefined) ?? [];
  return (
    <div className="space-y-14">
      <Section title="確認状況" note="担当者が公的な登録簿などで確認した項目だけを「確認済み」としています。確認済みになるまで、案件のご案内は届きません。許可・登録は分野ごとに確認し、確認できた分野の案件だけをご案内します。">
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[14px] font-semibold text-navy">事業者の状態</span>
            <Badge ok={inq.stage === "verified"}>{label(ORG_STAGE, inq.stage)}</Badge>
          </div>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {checks.map(([k, l]) => (
              <li key={k} className="flex items-center justify-between gap-3 rounded-lg bg-mist px-4 py-2.5 text-[14px] ring-1 ring-line">
                {l}
                <Badge ok={Boolean(inq.checks[k])}>{inq.checks[k] ? "確認済み" : "未確認"}</Badge>
              </li>
            ))}
            {LICENCE_KEYS.map((k) => {
              const given = licences.find((s) => s.startsWith(LICENCES[k].label));
              const ok = Boolean(inq.checks[licenceCheckKey(k)]);
              if (!given && !ok) return null;
              return (
                <li key={k} className="flex items-center justify-between gap-3 rounded-lg bg-mist px-4 py-2.5 text-[14px] ring-1 ring-line">
                  <span>{given ?? LICENCES[k].label}</span>
                  <Badge ok={ok}>{ok ? "確認済み" : "未確認"}</Badge>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-[13.5px] font-semibold text-navy">分野ごとのご案内の条件</p>
          <ul className="mt-2 space-y-1.5 text-[14px]">
            {org.capabilities.filter(isCapability).map((c) => {
              const needs = licencesFor(c, { size: "unknown", refrigerant: "no" });
              const missing = needs.filter((l) => !inq.checks[licenceCheckKey(l)]);
              return (
                <li key={c} className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{CAPABILITIES[c].short}</span>
                  <span className="text-mute">
                    {!needs.length
                      ? "許可・登録の要件なし"
                      : !missing.length
                        ? "必要な許可・登録を確認済み"
                        : `${missing.map((l) => LICENCES[l].label).join("、")}が未確認${missing.length === 1 && missing[0] === "construction" ? "（500万円未満の案件のみご案内）" : ""}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      </Section>

      <Section id="offers" title={`案件のご案内（${offers.length}件）`} note={offers.length ? "ご関心があれば「関心あり」を押してください。発注企業の社名が表示され、資料のダウンロード、質問、見積の提出ができるようになります。" : "条件に合う案件がご案内されると、ここに表示され、メールでもお知らせします。"}>
        <div className="space-y-4">
          {offers.map((f) => (
            <OfferCard key={f.id} f={f} token={token} ai={ai} />
          ))}
        </div>
      </Section>

      {feeInvoices.length > 0 && (
        <Section title="一対ワークスからのご請求" note="書面でお取り決めしたプラットフォーム利用料の請求書です。">
          <InvoiceList invoices={feeInvoices} token={token} me="client" />
        </Section>
      )}

      <Section id="settings" title="設定">
        <Card className="space-y-8">
          <Action token={token} action="settings" label="設定を保存する" done="保存しました。" className="grid gap-4">
            <label className="flex items-center gap-3 text-[14.5px]">
              <input type="checkbox" name="accepting" value="yes" defaultChecked={org.accepting} className="size-4 accent-navy" />
              新しい案件のご案内を受け付ける（オフにすると、ご案内が届かなくなります）
            </label>
            <label className="flex items-center gap-3 text-[14.5px]">
              <input type="checkbox" name="notify_email" value="yes" defaultChecked={org.notify_email} className="size-4 accent-navy" />
              案件のご案内をメールで受け取る（取引中の案件のご連絡は、オフでも届きます）
            </label>
            <Area name="remittance" label="振込先（請求書に記載します）" rows={3} maxLength={400} defaultValue={org.remittance} placeholder={"例：○○銀行 ○○支店 普通 1234567 カ）イッツイデンセツ"} />
            <In name="invoice_reg_no" label="適格請求書発行事業者の登録番号" defaultValue={org.invoice_reg_no} maxLength={16} placeholder="T1234567890123" />
            <fieldset>
              <legend className="mb-2 text-[13.5px] font-semibold text-navy">対応できる分野（追加した分野も、許可・登録の確認後にご案内します）</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {CAPABILITY_KEYS.map((k) => (
                  <label key={k} className="flex items-start gap-2.5 rounded-md bg-mist px-3 py-2 text-[14px] ring-1 ring-line">
                    <input type="checkbox" name="capabilities" value={k} defaultChecked={org.capabilities.includes(k)} className="mt-0.5 size-4 accent-navy" />
                    {CAPABILITIES[k].label}
                  </label>
                ))}
              </div>
            </fieldset>
            <Coverage legend="対応地域" defaults={org.coverage} />
          </Action>
          <LineBlock org={org} token={token} line={line} />
          <RotateBlock token={token} />
        </Card>
      </Section>
    </div>
  );
}

function OfferCard({ f, token, ai }: { f: OfferView; token: string; ai: boolean }) {
  const o = f.opportunity;
  const open = f.stage === "open";
  const engaged = ["interested", "quoted", "selected"].includes(f.status);
  const a = f.agreement;
  const active = f.status === "offered" || (engaged && f.stage !== "closed");
  return (
    <details open={active} className="group rounded-2xl bg-white shadow-[0_30px_60px_-46px_rgb(15_39_71/0.6)] ring-1 ring-navy/10">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-6 py-5">
        <span>
          <span className="block text-[12.5px] font-semibold text-mute">
            案件番号 {f.opportunity_id.toUpperCase()} ・ {jpDate(f.created_at)} ご案内
          </span>
          <span className="font-display mt-1 block text-[21px] leading-snug text-navy">{o.title}</span>
          <span className="mt-1 block text-[14px] text-ink/75">
            {prefName(o.prefecture)} ・ {o.capabilities.map(capLabel).join("、")}
          </span>
        </span>
        <Badge ok={engaged}>{label(OFFER_STATUS, f.status)}</Badge>
      </summary>
      <div className="space-y-7 border-t border-line px-6 pb-7 pt-5">
        {engaged && <p className="text-[14.5px]"><span className="font-semibold text-navy">発注企業：</span>{f.client_company}</p>}
        <ProjectFacts o={o} />
        {f.fit.reasons?.length ? <p className="text-[13px] text-mute">ご案内の理由：{f.fit.reasons.join(" ／ ")}</p> : null}

        {f.status === "offered" && open && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Action token={token} action="interest" hidden={{ offer: f.id }} label="関心あり（詳細を確認・質問する）" tone="orange" />
            <Action token={token} action="decline" hidden={{ offer: f.id }} label="今回は辞退する" tone="white" confirm="この案件を辞退します。よろしいですか？">
              <In name="reason" label="辞退の理由（任意・発注企業には表示しません）" maxLength={300} />
            </Action>
          </div>
        )}
        {f.status === "offered" && !open && <p className="text-[14px] text-mute">この案件の受付は終了しました。</p>}

        {engaged && (
          <>
            <div>
              <p className="text-[14px] font-semibold text-navy">メッセージ</p>
              <div className="mt-3">
                <Thread messages={f.messages} me="contractor" />
              </div>
              {f.stage !== "closed" && <MessageForm token={token} offer={f.id} />}
            </div>
            <div>
              <p className="text-[14px] font-semibold text-navy">見積</p>
              <div className="mt-3 space-y-3">
                <QuoteList quotes={f.quotes} token={token} />
                {f.quotes.filter((q) => q.status === "submitted").map((q) => (
                  <Action key={q.id} token={token} action="withdraw_quote" hidden={{ quote: q.id }} label={`${q.number} を取り下げる`} tone="danger" confirm="この見積を取り下げます。よろしいですか？" />
                ))}
              </div>
              {open && !a && (
                <Action token={token} action="quote" hidden={{ offer: f.id }} label="見積を提出する" tone="orange" className="mt-5 grid gap-4 sm:grid-cols-2" confirm="この内容で見積を提出します。発注企業に通知されます。よろしいですか？">
                  <LineItems token={token} offer={f.id} ai={ai} />
                  <In name="valid_until" label="有効期限" type="date" required defaultValue={addDays(jstToday(), 30)} />
                  <In name="payment_terms" label="お支払い条件" maxLength={300} placeholder="例：完了月末締め、翌月末日 銀行振込" />
                  <In name="schedule" label="工期・日程" maxLength={300} placeholder="例：着手から約2週間（休日作業を含む）" />
                  <Area name="notes" label="備考・前提条件" rows={2} maxLength={1000} placeholder="例：現地調査後に確定。高所作業車の費用を含む。" />
                </Action>
              )}
            </div>
          </>
        )}

        {a && <AgreementBlock a={a} token={token} me="contractor" invoices={f.invoices} />}
        {["not_selected", "withdrawn", "declined"].includes(f.status) && <p className="text-[14px] text-mute">{label(OFFER_STATUS, f.status)}となりました。ご対応ありがとうございました。</p>}
      </div>
    </details>
  );
}

function AgreementBlock({ a, token, me, invoices }: { a: Agreement; token: string; me: "client" | "contractor"; invoices: Invoice[] }) {
  const t = a.terms;
  return (
    <div className="rounded-xl bg-sky p-5 ring-1 ring-navy/15">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-[20px] text-navy">合意内容</p>
        <span className="flex items-center gap-3">
          <Badge ok={a.status === "agreed"}>{label(AGREEMENT_STATUS, a.status)}</Badge>
          <a href={doc(token, a.id)} className="text-[14px] font-semibold text-navy underline underline-offset-4">
            合意内容の記録を表示
          </a>
        </span>
      </div>
      <p className="mt-2 text-[14px]">
        見積 {t.quote.number} ・ 合計 {yen(t.quote.total)}（税込） ・ 承諾 {jpDateTime(a.client_accepted_at)}（{a.client_accepted_by}）
        {a.contractor_confirmed_at ? ` ・ 受注確定 ${jpDateTime(a.contractor_confirmed_at)}（${a.contractor_confirmed_by}）` : ""}
        {t.quote.payment_due ? ` ・ 支払期日 ${jpDate(t.quote.payment_due)}` : ""}
      </p>
      {me === "contractor" && a.status === "pending_contractor" && (
        <Action token={token} action="confirm" hidden={{ agreement: a.id }} label="受注を確定する" tone="orange" className="mt-4 grid gap-3 sm:grid-cols-2" confirm="合意内容のとおり受注を確定します。よろしいですか？">
          <In name="by" label="確定者のお名前（役職）" maxLength={80} required />
          <label className="flex items-start gap-2.5 self-end text-[14px]">
            <input type="checkbox" name="authority" value="yes" className="mt-1 size-4 accent-navy" />
            社内の権限に基づき、この内容で受注することを確定します。
          </label>
        </Action>
      )}
      {a.status === "agreed" && (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <p className="text-[13.5px] font-semibold text-navy">{me === "contractor" ? "発注企業のご連絡先" : "協力会社のご連絡先"}</p>
            <Contacts terms={t} side={me === "contractor" ? "client" : "contractor"} />
          </div>
          <div>
            <p className="text-[13.5px] font-semibold text-navy">請求書</p>
            <p className="mt-1 text-[13px] text-mute">{PAYMENT_NOTE}</p>
            <div className="mt-3">
              <InvoiceList invoices={invoices} token={token} me={me} />
              {!invoices.length && me === "client" && <p className="text-[14px] text-mute">請求書が発行されると、ここに表示され、メールでもお知らせします。</p>}
            </div>
          </div>
          {me === "contractor" && (
            <Action token={token} action="invoice" hidden={{ agreement: a.id }} label="請求書を発行する" tone="navy" className="grid gap-4 sm:grid-cols-2 lg:col-span-2" confirm="請求書を発行し、発注企業に通知します。よろしいですか？">
              <LineItems token={token} initial={t.quote.items.map((i) => ({ name: i.name, qty: String(i.qty), unit: i.unit, price: String(i.price) }))} />
              <In name="due_date" label="お支払期限" type="date" required defaultValue={t.quote.payment_due ?? addDays(jstToday(), 30)} />
              <Area name="notes" label="備考" rows={2} maxLength={600} placeholder="例：出来高払い（第1回）" />
            </Action>
          )}
        </div>
      )}
    </div>
  );
}

function LineBlock({ org, token, line }: { org: Org; token: string; line: { on: boolean; friendUrl: string } }) {
  if (!line.on) return <p className="text-[14px] text-mute">LINEでの通知は、公式アカウントの準備が整いしだいご利用いただけます。</p>;
  return (
    <div className="rounded-xl bg-mist p-5 ring-1 ring-line">
      <p className="text-[14.5px] font-semibold text-navy">LINEで通知を受け取る</p>
      {org.line_user_id ? (
        <>
          <p className="mt-2 text-[14px]">LINEと連携済みです。案件のご案内やお見積の結果を、LINEでもお知らせします。</p>
          <Action token={token} action="line_unlink" label="LINEとの連携を解除する" tone="white" />
        </>
      ) : (
        <p className="mt-2 text-[14px] leading-relaxed">
          {line.friendUrl ? (
            <a href={line.friendUrl} className="font-semibold text-navy underline underline-offset-4">
              一対ワークスの公式アカウントを友だち追加
            </a>
          ) : (
            "一対ワークスの公式アカウントを友だち追加"
          )}
          し、トークで次の連携コードを送信してください：<b className="ml-1 font-mono text-[16px] text-navy">{org.line_code}</b>
        </p>
      )}
    </div>
  );
}

function RotateBlock({ token }: { token: string }) {
  return (
    <Action token={token} action="rotate" label="ダッシュボードのリンクを再発行する" tone="white" done="新しいリンクをメールでお送りしました。このページのリンクは使えなくなりました。" confirm="リンクを再発行すると、今のリンクは使えなくなります。新しいリンクは登録のメールアドレスに届きます。よろしいですか？">
      <p className="text-[13.5px] text-mute">このページのリンクを第三者に知られた可能性がある場合は、再発行してください。</p>
    </Action>
  );
}

// ------------------------------------------------------------------ the client company

export function ProjectView({ inq, opportunity, interested, offered, token }: { inq: Inquiry; opportunity: Opportunity; interested: InterestView[]; offered: number; token: string }) {
  const stage = inq.stage;
  const status =
    stage === "hold"
      ? "人員の派遣・常駐のご依頼はお受けできないため、一般のお問い合わせとして承りました。担当者からご連絡いたします。請負・業務委託としてのご相談であれば、改めてご相談ください。"
      : stage === "received" || stage === "reviewing"
        ? "担当者が内容を確認しています。確認が済みしだい、条件に合う確認済みの協力会社にご案内します。"
        : stage === "open"
          ? `${offered}社の確認済み協力会社にご案内しています。関心を示した協力会社が下に表示されます。`
          : stage === "agreed"
            ? "受注が確定しました。合意内容と協力会社のご連絡先は下に表示されています。"
            : "この案件は終了しています。";
  return (
    <div className="space-y-14">
      <Section title="ご相談の状況">
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <Badge ok={stage === "open" || stage === "agreed"}>{label(PROJECT_STAGE, stage)}</Badge>
            <p className="text-[14.5px] text-ink/85">{status}</p>
          </div>
          <div className="mt-5">
            <ProjectFacts o={opportunity} budget />
          </div>
          {(inq as Inquiry & { files?: { id: string; name: string }[] }).files?.length ? (
            <p className="mt-4 text-[14px]">
              <span className="font-semibold text-navy">資料：</span>
              {(inq as Inquiry & { files: { id: string; name: string }[] }).files.map((file) => (
                <a key={file.id} href={`/api/jp/file/${token}/${file.id}`} className="mr-3 underline underline-offset-4">
                  {file.name}
                </a>
              ))}
            </p>
          ) : null}
        </Card>
      </Section>

      <Section id="interested" title={`関心を示した協力会社（${interested.length}社）`} note="表示しているのは、担当者が確認を済ませ、ご案内した案件に関心を示した協力会社だけです。連絡先は、見積を承諾し協力会社が受注を確定した後に表示されます。">
        <div className="space-y-4">
          {interested.map((x) => (
            <InterestCard key={x.id} x={x} token={token} open={stage === "open"} />
          ))}
          {!interested.length && <p className="text-[14.5px] text-mute">まだありません。関心が示されると、ここに表示され、メールでもお知らせします。</p>}
        </div>
      </Section>

      {["received", "reviewing", "open", "hold"].includes(stage) && (
        <Section title="案件を終了する">
          <Action token={token} action="close" label="この案件を終了する" tone="danger" confirm="この案件を終了します。ご案内中の協力会社にもお知らせします。よろしいですか？">
            <p className="text-[14px] text-mute">社内で取りやめになった場合や、他の方法で発注先が決まった場合は、終了してください。</p>
          </Action>
        </Section>
      )}
      <Section title="リンクの管理">
        <RotateBlock token={token} />
      </Section>
    </div>
  );
}

function InterestCard({ x, token, open }: { x: InterestView; token: string; open: boolean }) {
  const o = x.org;
  const confirmed = LICENCE_KEYS.filter((k) => x.contractor.checks[licenceCheckKey(k)]);
  const solo = o.profile.employees === "solo";
  return (
    <details open={x.status !== "not_selected"} className="rounded-2xl bg-white shadow-[0_30px_60px_-46px_rgb(15_39_71/0.6)] ring-1 ring-navy/10">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-6 py-5">
        <span>
          <span className="font-display block text-[21px] text-navy">{o.company}</span>
          <span className="mt-1 block text-[14px] text-ink/75">
            本社 {prefName(o.prefecture)} ・ {(x.fit.matched ?? []).map(capLabel).join("、")}
          </span>
        </span>
        <span className="flex flex-wrap gap-2">
          <Badge ok={x.contractor.stage === "verified"}>確認済み事業者</Badge>
          <Badge ok={x.status === "quoted" || x.status === "selected"}>{label(OFFER_STATUS, x.status)}</Badge>
        </span>
      </summary>
      <div className="space-y-7 border-t border-line px-6 pb-7 pt-5">
        <Facts
          rows={[
            ["確認済みの許可・登録", confirmed.length ? confirmed.map((k) => LICENCES[k].label).join("、") : "（この案件に必要な許可・登録はありません）"],
            ["従業員数", label(EMPLOYEES, String(o.profile.employees ?? ""))],
            ["設立", String(o.profile.established ?? "")],
            ["保有資格・技術者", String(o.profile.qualifications ?? "")],
            ["施工体制", String(o.profile.capacity ?? "")],
            ["得意な案件", String(o.profile.preferences ?? "")],
            ["対応可能時期", label(AVAILABILITY, String(o.profile.availability ?? ""))],
            ["対応地域", o.coverage.includes(NATIONWIDE) ? "全国" : o.coverage.map(prefName).join("、")],
            ["適格請求書発行事業者", o.invoice_reg_no ? `登録あり（${o.invoice_reg_no}）` : "登録の記載なし"],
          ]}
        />
        <div>
          <p className="text-[14px] font-semibold text-navy">メッセージ</p>
          <div className="mt-3">
            <Thread messages={x.messages} me="client" />
          </div>
          {x.status !== "not_selected" && <MessageForm token={token} offer={x.id} />}
        </div>
        <div>
          <p className="text-[14px] font-semibold text-navy">見積</p>
          <div className="mt-3 space-y-4">
            <QuoteList quotes={x.quotes} token={token} />
            {!x.quotes.length && <p className="text-[14px] text-mute">見積はまだ届いていません。</p>}
            {open &&
              !x.agreement &&
              x.quotes
                .filter((q) => q.status === "submitted" && q.valid_until >= jstToday())
                .map((q) => (
                  <div key={q.id} className="grid gap-4 rounded-xl bg-mist p-5 ring-1 ring-line lg:grid-cols-[2fr_1fr]">
                    <Action token={token} action="accept" hidden={{ quote: q.id }} label={`${q.number}（${yen(q.total)}）を承諾する`} tone="orange" className="grid gap-3 sm:grid-cols-2" confirm="この見積を承諾します。協力会社が受注を確定すると、合意内容として記録されます。よろしいですか？">
                      <In name="by" label="承諾者のお名前" maxLength={60} required />
                      <In name="by_title" label="役職" maxLength={60} />
                      {solo && <In name="payment_due" label="支払期日（給付受領から60日以内）" type="date" required min={jstToday()} />}
                      <label className="flex items-start gap-2.5 text-[14px] sm:col-span-2">
                        <input type="checkbox" name="authority" value="yes" className="mt-1 size-4 accent-navy" />
                        社内の決裁権限に基づき、この見積を承諾します。
                      </label>
                      {solo && <p className="text-[13px] leading-relaxed text-mute sm:col-span-2">この協力会社は従業員のいない事業者のため、フリーランス・事業者間取引適正化等法に基づき、支払期日を明示してください。</p>}
                    </Action>
                    <Action token={token} action="decline_quote" hidden={{ quote: q.id }} label="この見積をお断りする" tone="white" confirm="この見積をお断りします。よろしいですか？" />
                  </div>
                ))}
          </div>
        </div>
        {x.agreement && <AgreementBlock a={x.agreement} token={token} me="client" invoices={x.invoices} />}
      </div>
    </details>
  );
}

// ------------------------------------------------------------------ the referral partner

export function AgentView({
  inq,
  org,
  projects,
  businesses,
  arrangements,
  fees,
  token,
  line,
}: {
  inq: Inquiry;
  org: Org;
  projects: { id: string; created_at: Date; company: string; stage: string; title: string; prefecture: string; offers: number; agreed: number }[];
  businesses: { id: string; created_at: Date; company: string; stage: string; prefecture: string }[];
  arrangements: Arrangement[];
  fees: (FeeRecord & { title: string })[];
  token: string;
  line: { on: boolean; friendUrl: string };
}) {
  const active = inq.stage === "active";
  const code = org.referral_code;
  return (
    <div className="space-y-14">
      <Section title="パートナーの状態">
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <Badge ok={active}>{label(ORG_STAGE, inq.stage)}</Badge>
            <p className="text-[14.5px] text-ink/85">{active ? "書面でのお取り決めが完了しています。紹介用のリンクと案件の登録をご利用いただけます。" : "担当者が会社情報を確認し、担当範囲などを定めた書面でのお取り決めをご相談します。完了後に紹介用のリンクを発行します。"}</p>
          </div>
          {active && code && (
            <div className="mt-5 grid gap-3 text-[14px]">
              <p>
                <span className="font-semibold text-navy">案件のご相談用リンク：</span>
                <span className="break-all font-mono">{`${SITE_URL}/ja/consult?ref=${code}`}</span>
              </p>
              <p>
                <span className="font-semibold text-navy">協力会社登録用リンク：</span>
                <span className="break-all font-mono">{`${SITE_URL}/ja/contractors?ref=${code}`}</span>
              </p>
              <p className="text-mute">このリンクから届いたご相談と登録は、自動で御社のご紹介として記録されます。</p>
            </div>
          )}
          <ul className="mt-6 space-y-1.5 text-[13.5px] leading-relaxed text-mute">
            {PARTNER_RULES.map((r) => (
              <li key={r}>・{r}</li>
            ))}
          </ul>
        </Card>
      </Section>

      <Section title="書面でのお取り決めと報酬の記録" note="報酬は、書面で合意した条件がある場合にのみ記録されます。">
        <Card>
          {arrangements.length ? (
            <ul className="space-y-2 text-[14px]">
              {arrangements.map((a) => (
                <li key={a.id}>
                  {a.kind === "referral_share" ? "紹介報酬" : "利用料"}：{a.rate_bp !== null ? `合意金額（税抜）の${a.rate_bp / 100}%` : yen(a.fixed_yen)} ・ {a.scope} ・ 書面 {a.written_ref}（{jpDate(a.signed_on)}締結）{a.active ? "" : "（終了）"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-mute">書面でのお取り決めは、まだ登録されていません。</p>
          )}
          {fees.length > 0 && (
            <ul className="mt-5 space-y-1.5 text-[14px]">
              {fees.map((r) => (
                <li key={r.id}>
                  {r.title}：{yen(r.amount)}（基準額 {yen(r.basis)}） ・ {({ accrued: "確定・未払い", invoiced: "請求済み", paid: "支払済み", void: "取消" } as Record<string, string>)[r.status] ?? r.status}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </Section>

      <Section title={`紹介した案件（${projects.length}件）`}>
        <Card>
          {projects.length ? (
            <table className="w-full text-[14px]">
              <thead className="text-left text-[12.5px] text-mute">
                <tr>
                  <th className="py-1.5">案件</th>
                  <th>発注企業</th>
                  <th>状況</th>
                  <th>ご案内</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-t border-line align-top">
                    <td className="py-2 pr-3">
                      {p.title}
                      <span className="block text-[12px] text-mute">
                        {p.id.toUpperCase()} ・ {prefName(p.prefecture)} ・ {jpDate(p.created_at)}
                      </span>
                    </td>
                    <td className="pr-3">{p.company}</td>
                    <td className="pr-3">{label(PROJECT_STAGE, p.stage)}</td>
                    <td>
                      {p.offers}社{p.agreed ? "・受注確定" : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-[14px] text-mute">まだありません。</p>
          )}
        </Card>
      </Section>

      <Section title={`紹介した協力会社（${businesses.length}社）`}>
        <Card>
          {businesses.length ? (
            <ul className="space-y-1.5 text-[14px]">
              {businesses.map((b) => (
                <li key={b.id}>
                  {b.company}（{prefName(b.prefecture)}） ・ {label(ORG_STAGE, b.stage)} ・ {jpDate(b.created_at)}登録
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-mute">まだありません。</p>
          )}
        </Card>
      </Section>

      {active && (
        <Section title="案件を登録する" note="発注企業のご担当者の了承を得たうえでご登録ください。担当者が発注企業に直接ご意向を確認してから、協力会社へのご案内を始めます。発注企業へ自動でメールが送られることはありません。">
          <Card>
            <AgentProjectForm token={token} />
          </Card>
        </Section>
      )}

      <Section title="設定">
        <Card className="space-y-6">
          <Action token={token} action="settings" label="設定を保存する" done="保存しました。">
            <label className="flex items-center gap-3 text-[14.5px]">
              <input type="checkbox" name="notify_email" value="yes" defaultChecked={org.notify_email} className="size-4 accent-navy" />
              お知らせをメールで受け取る
            </label>
          </Action>
          <LineBlock org={org} token={token} line={line} />
          <RotateBlock token={token} />
        </Card>
      </Section>
    </div>
  );
}

