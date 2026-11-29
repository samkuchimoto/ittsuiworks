import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { PrintButton } from "@/components/jp/JpActions";
import { hasDatabase, isToken } from "@/lib/db";
import { AGREEMENT_STATUS, PAYMENT_NOTE } from "@/lib/jp/copy";
import { jpOnly } from "@/lib/jp/page";
import { byToken, documentFor, type DocParty } from "@/lib/jp/platform";
import { jpDate, jpDateTime, yen, type LineItem } from "@/lib/jp/rules";
import { privatePage } from "@/lib/seo";

export const metadata: Metadata = { ...privatePage, title: "書類｜一対ワークス" };

/**
 * 見積書, 請求書 and the 合意内容 record (28 Nov 2026), on one A4 page that prints or saves as PDF from the browser.
 * Only a party to the document can open it (documentFor). Amounts come from the server's own totals.
 */
export default async function Document({ params }: PageProps<"/[lang]/business/[token]/doc/[id]">) {
  const { lang, token, id } = await params;
  jpOnly(lang);
  await connection();
  if (!isToken(token) || !/^[a-z0-9]{6,12}$/.test(id) || !hasDatabase()) notFound();
  const inq = await byToken(token);
  if (!inq) notFound();
  const d = await documentFor(inq, id);
  if (!d) notFound();

  return (
    <main className="min-h-screen bg-mist py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-[800px] items-center justify-between px-4 print:hidden">
        <a href={`/ja/business/${token}`} className="text-[14.5px] font-semibold text-navy underline underline-offset-4">
          ← ダッシュボードに戻る
        </a>
        <PrintButton />
      </div>
      <article className="mx-auto max-w-[800px] bg-white px-10 py-12 text-[13.5px] leading-relaxed text-ink shadow-[0_30px_60px_-40px_rgb(15_39_71/0.5)] ring-1 ring-line print:max-w-none print:px-0 print:py-0 print:shadow-none print:ring-0">
        {d.type === "quote" && (
          <Sheet
            heading="御見積書"
            number={d.quote.number}
            date={jpDate(d.quote.created_at)}
            to={d.to}
            from={d.from}
            lead="下記のとおり、お見積り申し上げます。"
            title={d.title}
            total={Number(d.quote.total)}
            items={d.quote.items}
            subtotal={Number(d.quote.subtotal)}
            tax={Number(d.quote.tax)}
            rate={d.quote.tax_rate}
            rows={[
              ["有効期限", jpDate(d.quote.valid_until)],
              ["お支払い条件", d.quote.payment_terms],
              ["工期・日程", d.quote.schedule],
              ["備考", d.quote.notes],
            ]}
          />
        )}
        {d.type === "invoice" && (
          <Sheet
            heading="請求書"
            number={d.invoice.number}
            date={jpDate(d.invoice.issue_date)}
            to={d.to}
            from={d.from}
            lead="下記のとおり、ご請求申し上げます。"
            title={d.title}
            total={Number(d.invoice.total)}
            items={d.invoice.items}
            subtotal={Number(d.invoice.subtotal)}
            tax={Number(d.invoice.tax)}
            rate={d.invoice.tax_rate}
            rows={[
              ["お支払期限", jpDate(d.invoice.due_date)],
              ["お振込先", d.invoice.remittance],
              ["振込番号", `${d.invoice.payment_reference}（お振込の際は、振込依頼人名の前にこの番号をご入力ください）`],
              ["消費税", d.invoice.tax_note],
              ["備考", d.invoice.notes],
              ["お支払い", d.invoice.kind === "work" ? PAYMENT_NOTE : ""],
            ]}
          />
        )}
        {d.type === "agreement" && <AgreementSheet a={d.agreement} />}
      </article>
    </main>
  );
}

function Party({ p, to }: { p: DocParty; to?: boolean }) {
  return to ? (
    <div>
      <p className="border-b-2 border-ink pb-1 text-[18px] font-bold">{p.company} 御中</p>
      {p.address && <p className="mt-2">{p.address}</p>}
      {p.person && <p>{p.person} 様</p>}
    </div>
  ) : (
    <div className="text-right">
      <p className="text-[15px] font-bold">{p.company}</p>
      {p.address && <p>{p.address}</p>}
      {p.phone && <p>TEL {p.phone}</p>}
      {p.email && <p>{p.email}</p>}
      <p>{p.invoice_reg_no ? `登録番号 ${p.invoice_reg_no}` : "（登録番号の記載なし）"}</p>
    </div>
  );
}

function Sheet(props: {
  heading: string;
  number: string;
  date: string;
  to: DocParty;
  from: DocParty;
  lead: string;
  title: string;
  total: number;
  items: (LineItem & { amount: number })[];
  subtotal: number;
  tax: number;
  rate: number;
  rows: [string, string][];
}) {
  return (
    <>
      <h1 className="text-center text-[26px] font-bold tracking-[0.4em]">{props.heading}</h1>
      <p className="mt-6 text-right">
        No. {props.number}
        <br />
        発行日 {props.date}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-8">
        <Party p={props.to} to />
        <Party p={props.from} />
      </div>
      <p className="mt-8">{props.lead}</p>
      {props.title && <p className="mt-1">件名：{props.title}</p>}
      <p className="mt-4 inline-block border-b-2 border-ink pb-1 text-[20px] font-bold">
        合計金額 {yen(props.total)}（税込）
      </p>
      <table className="mt-6 w-full border-collapse text-[13px]">
        <thead>
          <tr className="bg-sky print:bg-transparent">
            <Th>品名・内容</Th>
            <Th right>数量</Th>
            <Th>単位</Th>
            <Th right>単価</Th>
            <Th right>金額</Th>
          </tr>
        </thead>
        <tbody>
          {props.items.map((i, n) => (
            <tr key={n}>
              <Td>{i.name}</Td>
              <Td right>{i.qty}</Td>
              <Td>{i.unit}</Td>
              <Td right>{yen(i.price)}</Td>
              <Td right>{yen(i.amount)}</Td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <Td colSpan={4} right>
              小計（{props.rate}%対象）
            </Td>
            <Td right>{yen(props.subtotal)}</Td>
          </tr>
          <tr>
            <Td colSpan={4} right>
              消費税（{props.rate}%）
            </Td>
            <Td right>{yen(props.tax)}</Td>
          </tr>
          <tr>
            <Td colSpan={4} right>
              <b>合計</b>
            </Td>
            <Td right>
              <b>{yen(props.total)}</b>
            </Td>
          </tr>
        </tfoot>
      </table>
      <dl className="mt-6 space-y-1.5">
        {props.rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[110px_1fr] gap-3">
              <dt className="font-bold">{k}</dt>
              <dd className="whitespace-pre-wrap">{v}</dd>
            </div>
          ))}
      </dl>
      <p className="mt-10 text-[11.5px] text-mute">この書類は一対ワークス（運営：Kuchimoto LLC）のシステムで作成されました。発行者は上記の事業者です。</p>
    </>
  );
}

const Th = ({ children, right }: { children: ReactNode; right?: boolean }) => <th className={`border border-line px-2 py-1.5 font-bold ${right ? "text-right" : "text-left"}`}>{children}</th>;
const Td = ({ children, right, colSpan }: { children: ReactNode; right?: boolean; colSpan?: number }) => (
  <td colSpan={colSpan} className={`border border-line px-2 py-1.5 ${right ? "text-right" : ""}`}>
    {children}
  </td>
);

function AgreementSheet({ a }: { a: import("@/lib/jp/platform").Agreement }) {
  const t = a.terms;
  const party = (title: string, p: typeof t.client) => (
    <div>
      <p className="font-bold">{title}</p>
      <p>{p.company}</p>
      <p>{p.address}</p>
      <p>
        {p.name}
        {p.role ? `（${p.role}）` : ""}
      </p>
      <p>
        {p.email} / {p.phone}
      </p>
      {p.corporate_number && <p>法人番号 {p.corporate_number}</p>}
    </div>
  );
  return (
    <>
      <h1 className="text-center text-[24px] font-bold tracking-[0.2em]">取引条件の合意記録</h1>
      <p className="mt-6 text-right">
        記録番号 {a.id.toUpperCase()}
        <br />
        状態 {AGREEMENT_STATUS[a.status] ?? a.status}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-8">
        {party("発注企業", t.client)}
        {party("協力会社", t.contractor)}
      </div>
      <dl className="mt-8 space-y-1.5">
        {(
          [
            ["件名", t.opportunity.title],
            ["場所", t.opportunity.place],
            ["契約の形", t.opportunity.contract_form],
            ["業務の内容", t.opportunity.description],
            ["見積番号", t.quote.number],
            ["合計金額", `${yen(t.quote.total)}（税込、うち消費税 ${yen(t.quote.tax)}）`],
            ["お支払い条件", t.quote.payment_terms],
            ["支払期日", t.quote.payment_due ? jpDate(t.quote.payment_due) : ""],
            ["工期・日程", t.quote.schedule],
            ["備考・前提条件", t.quote.notes],
            ["発注企業の承諾", `${jpDateTime(a.client_accepted_at)}（${a.client_accepted_by}）`],
            ["協力会社の受注確定", a.contractor_confirmed_at ? `${jpDateTime(a.contractor_confirmed_at)}（${a.contractor_confirmed_by}）` : "未確定"],
          ] as [string, string][]
        )
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[140px_1fr] gap-3">
              <dt className="font-bold">{k}</dt>
              <dd className="whitespace-pre-wrap">{v}</dd>
            </div>
          ))}
      </dl>
      <table className="mt-6 w-full border-collapse text-[13px]">
        <tbody>
          {t.quote.items.map((i, n) => (
            <tr key={n}>
              <Td>{i.name}</Td>
              <Td right>
                {i.qty} {i.unit}
              </Td>
              <Td right>{yen(i.price)}</Td>
              <Td right>{yen(i.amount)}</Td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-8 space-y-1.5 text-[12px] text-mute">
        {t.notes.map((n) => (
          <li key={n}>※ {n}</li>
        ))}
      </ul>
    </>
  );
}
