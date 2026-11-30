/**
 * The Japan commercial platform (Samuel, 28 Nov 2026): registration, inquiries, matching, offers, quotations,
 * messages, agreed terms, invoices and fee records. Business to business only.
 *
 * How it works, in the order a deal moves:
 *  1. A business registers (jp_contractor) or a partner registers (jp_agent); a company sends a project (jp_project).
 *     Each is an inquiry in the pipeline with a private dashboard link (/ja/business/<token>).
 *  2. A person checks: the company, the contact, insurance, the 反社 declaration, and each licence on its public
 *     register. Only then is a business Verified, and only checked licences make a capability matchable (rules.ts).
 *  3. A person confirms the project with the client and that it is a contract for a result, not labour supply, then
 *     opens it: it is offered to the best eligible businesses (JP_AUTO_OFFERS), who are notified by email (and LINE
 *     when linked). More can be offered by hand, eligible ones only.
 *  4. A business says it is interested and quotes; the client sees interested businesses and their quotes, messages
 *     them, accepts one; the business confirms. The agreed terms are frozen in jp_agreements, contact details are
 *     shared, the other businesses are told, and fee records accrue only where a written arrangement exists.
 *  5. The business invoices the client itself (銀行振込 to its own account); the client can say it has paid; the
 *     business confirms receipt. The platform never holds money.
 */
import "server-only";
import { randomBytes } from "node:crypto";
import { newId, newToken, query, takeLock, releaseLock } from "../db";
import { trySendMail } from "../mail";
import { addEvent, createInquiry, setStage, type Inquiry, type Upload } from "../pipeline";
import { SITE_URL, EMAIL } from "../site";
import type { Attribution } from "../attribution";
import { AGREEMENT_NOTE, FREELANCE_NOTE, MAIL_FOOTER, PAYMENT_NOTE } from "./copy";
import { CONTRACT_FORMS, TIMINGS, capLabel, prefName, type Capability } from "./data";
import { JP_FEES } from "@/content/jp-platform";
import { FEE_RULES_MATCH_TERMS, JP_AUTO_OFFERS, feeInvoicing, jpMatchingOn } from "./flags";
import { linePush, LINE_CODE } from "./line";
import { addDays, eligibility, feeAmount, inquiryFlags, isWebmail, jpDate, jstToday, missingInformation, rank, totals, yen, type ContractorFacts, type LineItem, type OpportunityFacts } from "./rules";

// ------------------------------------------------------------------ types

export type Org = {
  inquiry_id: string;
  role: "contractor" | "agent";
  company: string;
  company_kana: string;
  corporate_number: string;
  postal_code: string;
  prefecture: string;
  municipality: string;
  address_line: string;
  coverage: string[];
  capabilities: string[];
  profile: Record<string, string | string[]>;
  accepting: boolean;
  notify_email: boolean;
  line_user_id: string | null;
  line_code: string | null;
  referral_code: string | null;
  referred_by: string | null;
  remittance: string;
  invoice_reg_no: string;
};
export type Opportunity = {
  inquiry_id: string;
  title: string;
  description: string;
  capabilities: string[];
  prefecture: string;
  municipality: string;
  site_type: string;
  contract_form: string;
  timing: string;
  size_band: string;
  budget_yen: string | null;
  refrigerant: string;
  flags: string[];
  missing: { key: string; question: string }[];
  assist: Record<string, unknown>;
  referred_by: string | null;
  public_listing: boolean;
  opened_at: Date | null;
};
export type Offer = {
  id: string;
  opportunity_id: string;
  contractor_id: string;
  created_at: Date;
  offered_by: string;
  fit: { matched?: string[]; reasons?: string[] };
  status: string;
  responded_at: Date | null;
  decline_reason: string;
  last_notice: Record<string, string>;
};
export type Quote = {
  id: string;
  offer_id: string;
  created_at: Date;
  number: string;
  items: (LineItem & { amount: number })[];
  subtotal: string;
  tax: string;
  total: string;
  tax_rate: number;
  valid_until: string;
  payment_terms: string;
  schedule: string;
  notes: string;
  status: string;
  decided_at: Date | null;
  decided_by: string;
};
export type Message = { id: string; offer_id: string; at: Date; author: "client" | "contractor" | "admin"; text: string };
export type Agreement = {
  id: string;
  offer_id: string;
  quote_id: string;
  created_at: Date;
  terms: AgreedTerms;
  client_accepted_at: Date;
  client_accepted_by: string;
  contractor_confirmed_at: Date | null;
  contractor_confirmed_by: string;
  status: string;
};
export type Invoice = {
  id: string;
  number: string;
  kind: "work" | "platform_fee";
  agreement_id: string | null;
  issuer: string;
  recipient: string;
  created_at: Date;
  issue_date: string;
  due_date: string;
  items: (LineItem & { amount: number })[];
  subtotal: string;
  tax: string;
  total: string;
  tax_rate: number;
  tax_note: string;
  remittance: string;
  invoice_reg_no: string;
  payment_reference: string;
  notes: string;
  status: string;
  payer_notice_at: Date | null;
  paid_at: Date | null;
  paid_amount: string | null;
  confirmed_by: string;
};
export type Arrangement = {
  id: string;
  created_at: Date;
  party: string;
  kind: "platform_fee" | "referral_share";
  rate_bp: number | null;
  fixed_yen: string | null;
  scope: string;
  written_ref: string;
  signed_on: string;
  approved_by: string;
  active: boolean;
};
export type FeeRecord = { id: string; created_at: Date; kind: string; party: string; agreement_id: string; arrangement_id: string; basis: string; amount: string; status: string; invoice_id: string | null };

/** The terms frozen when both sides agree: what, where, how much, by when, on what basis, between whom. */
export type AgreedTerms = {
  opportunity: { id: string; title: string; description: string; place: string; contract_form: string };
  client: Party;
  contractor: Party;
  quote: { number: string; items: (LineItem & { amount: number })[]; subtotal: number; tax: number; total: number; tax_rate: number; valid_until: string; payment_terms: string; schedule: string; notes: string; payment_due?: string };
  /** The business has no employees: the client set a payment date (フリーランス・事業者間取引適正化等法). */
  freelance?: boolean;
  notes: string[];
};
export type Party = { company: string; name: string; role: string; email: string; phone: string; address: string; corporate_number: string; invoice_reg_no?: string };

// ------------------------------------------------------------------ helpers

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const code = (n: number) => Array.from(randomBytes(n), (b) => ALPHABET[b % ALPHABET.length]).join("");
export const dashboardLink = (token: string) => `${SITE_URL}/ja/business/${token}`;
const docNumber = (prefix: string) => `${prefix}-${jstToday().replace(/-/g, "")}-${code(4)}`;
/** A 7-digit number the payer types before its name in the 振込依頼人名, so the payee can match the transfer. */
const paymentReference = () => String(1_000_000 + (randomBytes(4).readUInt32BE(0) % 9_000_000));

export const orgAddress = (o: Pick<Org, "postal_code" | "prefecture" | "municipality" | "address_line">) =>
  [o.postal_code ? `〒${o.postal_code}` : "", `${prefName(o.prefecture)}${o.municipality}${o.address_line}`].filter(Boolean).join(" ");
export const placeOf = (o: Pick<Opportunity, "prefecture" | "municipality">) => `${prefName(o.prefecture)}${o.municipality}`;

async function inquiryById(id: string): Promise<Inquiry | null> {
  const [row] = await query<Inquiry>(`SELECT * FROM inquiries WHERE id = $1`, [id]);
  return row ?? null;
}
async function orgById(id: string): Promise<Org | null> {
  const [row] = await query<Org>(`SELECT * FROM jp_orgs WHERE inquiry_id = $1`, [id]);
  return row ?? null;
}
async function opportunityById(id: string): Promise<Opportunity | null> {
  const [row] = await query<Opportunity>(`SELECT * FROM jp_opportunities WHERE inquiry_id = $1`, [id]);
  return row ?? null;
}

/** Japanese transactional email (and a LINE push when the business linked its account). Never marketing. */
async function notify(to: { email: string; org?: Org | null }, subject: string, lines: string[], opts: { optional?: boolean; line?: string } = {}) {
  // A business that switched opportunity emails off still gets the ones about its own deals (optional: false).
  if (!(opts.optional && to.org && !to.org.notify_email)) {
    await trySendMail({ to: to.email, subject: `【一対ワークス】${subject}`, lines: [...lines, ...MAIL_FOOTER], replyTo: EMAIL });
  }
  if (to.org?.line_user_id && opts.line) await linePush(to.org.line_user_id, `【一対ワークス】${opts.line}`);
}
const inbox = (subject: string, lines: string[]) => trySendMail({ subject: `JAPAN: ${subject}`.slice(0, 180), lines });

// ------------------------------------------------------------------ registration

export type NewOrg = {
  role: "contractor" | "agent";
  name: string;
  email: string;
  phone: string;
  title: string;
  company: Omit<Org, "inquiry_id" | "role" | "accepting" | "notify_email" | "line_user_id" | "line_code" | "referral_code" | "referred_by" | "remittance" | "invoice_reg_no">;
  data: Record<string, string>;
  consentText: string;
  referralCode: string;
  attribution: Attribution;
  /** ISO code of a partner outside Japan (agent type international); Japan otherwise. */
  country?: string;
};

/** A partner's referral code, only while the partner is Active. */
export async function agentByReferral(codeValue: string): Promise<string | null> {
  if (!/^R[A-HJ-NP-Z2-9]{6}$/.test(codeValue)) return null;
  const [row] = await query<{ inquiry_id: string }>(
    `SELECT o.inquiry_id FROM jp_orgs o JOIN inquiries i ON i.id = o.inquiry_id WHERE o.referral_code = $1 AND o.role = 'agent' AND i.stage = 'active'`,
    [codeValue],
  );
  return row?.inquiry_id ?? null;
}

export async function registerOrg(input: NewOrg, files: Upload[]): Promise<{ id: string; token: string }> {
  const referredBy = await agentByReferral(input.referralCode);
  const id = await createInquiry(
    {
      kind: input.role === "contractor" ? "jp_contractor" : "jp_agent",
      source: referredBy ? `ref:${referredBy}` : "site",
      name: input.name,
      email: input.email,
      phone: input.phone,
      company: input.company.company,
      country: input.country ?? "JP",
      place: input.company.prefecture ? `${prefName(input.company.prefecture)}${input.company.municipality}` : input.company.municipality,
      trades: input.company.capabilities,
      data: { "部署・役職": input.title, ...input.data },
      lang: "ja",
      consentText: input.consentText,
      attribution: input.attribution,
      acknowledge: false,
    },
    files,
  );
  let lineCode = "";
  for (let i = 0; i < 5 && !lineCode; i++) {
    const candidate = `IW-${code(6)}`;
    const rows = await query(`SELECT 1 FROM jp_orgs WHERE line_code = $1`, [candidate]);
    if (!rows.length) lineCode = candidate;
  }
  const c = input.company;
  await query(
    `INSERT INTO jp_orgs (inquiry_id, role, company, company_kana, corporate_number, postal_code, prefecture, municipality, address_line, coverage, capabilities, profile, line_code, referred_by, invoice_reg_no)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
    [id, input.role, c.company, c.company_kana, c.corporate_number, c.postal_code, c.prefecture, c.municipality, c.address_line, c.coverage, c.capabilities, JSON.stringify(c.profile), lineCode || null, referredBy, String(c.profile.invoice_reg_no ?? "")],
  );
  const [row] = await query<{ token: string }>(`SELECT token FROM inquiries WHERE id = $1`, [id]);
  const ref = id.toUpperCase();
  await notify(
    { email: input.email },
    input.role === "contractor" ? `ご登録を受け付けました（受付番号 ${ref}）` : `パートナー登録のお申し込みを受け付けました（受付番号 ${ref}）`,
    [
      `${c.company} ${input.name} 様`,
      "",
      input.role === "contractor" ? "一対ワークスへの協力会社登録をお申し込みいただき、ありがとうございます。" : "一対ワークスのパートナー（紹介・代理店）登録をお申し込みいただき、ありがとうございます。",
      input.role === "contractor"
        ? "担当者が、会社情報、ご連絡先、保険、ならびに分野ごとに必要な許可・登録を公的な登録簿で確認いたします（書類がそろってから5営業日以内が目安です）。確認が完了するまで、案件のご案内はお届けしません。"
        : "担当者が会社情報を確認し、3営業日以内を目安にご連絡いたします。担当範囲などを定めた書面でのお取り決めの後に、紹介用のリンクを発行いたします。",
      input.role === "contractor"
        ? `料金：登録・月額・ご紹介は無料です。当社がご紹介した発注企業からご入金があったときだけ、ご入金額（消費税抜き）の${JP_FEES.rate}%をお支払いいただきます（ご紹介の日から${JP_FEES.months}か月以内のご契約が対象）。ご入金がなければ、料金はかかりません。`
        : `報酬：パートナー契約書を結んだうえで、ご紹介いただいたお取引で当社が受け取った料金の${JP_FEES.partnerShare}%をお支払いします。`,
      ...(jpMatchingOn() ? [] : [PHASE_LINE]),
      "",
      "登録内容と確認状況は、こちらの専用ページ（ダッシュボード）でいつでもご確認いただけます。このリンクは、社外の方と共有しないでください。",
      dashboardLink(row.token),
      "",
      "書類の追加やご質問は、このメールにご返信ください。",
      "",
      `お取引の流れと条件：${SITE_URL}/ja/process`,
    ],
  );
  return { id, token: row.token };
}

// ------------------------------------------------------------------ project inquiries

export type NewProject = {
  name: string;
  email: string;
  phone: string;
  title: string;
  company: string;
  corporateNumber: string;
  data: Record<string, string>;
  opportunity: Pick<Opportunity, "title" | "description" | "capabilities" | "prefecture" | "municipality" | "site_type" | "contract_form" | "timing" | "size_band" | "refrigerant" | "public_listing"> & { budget_yen: number | null };
  consentText: string;
  attribution: Attribution;
  referralCode: string;
  /** Registered on the client's behalf by an Active partner (from the partner's dashboard). */
  agentId?: string;
};

export async function createProject(input: NewProject, files: Upload[]): Promise<{ id: string; token: string; hold: boolean }> {
  const o = input.opportunity;
  const referredBy = input.agentId ?? (await agentByReferral(input.referralCode));
  const facts = { description: o.description, capabilities: o.capabilities, contractForm: o.contract_form, timing: o.timing, size: o.size_band, siteType: o.site_type, files: files.length, refrigerant: o.refrigerant };
  const flags = inquiryFlags(facts);
  const hold = flags.includes("staffing");
  const id = await createInquiry(
    {
      kind: "jp_project",
      source: input.agentId ? `agent:${input.agentId}` : referredBy ? `ref:${referredBy}` : "site",
      name: input.name,
      email: input.email,
      phone: input.phone,
      company: input.company,
      country: "JP",
      place: placeOf(o),
      trades: o.capabilities,
      stage: hold ? "hold" : "received",
      data: { "部署・役職": input.title, 法人番号: input.corporateNumber, 案件名: o.title, ...input.data },
      lang: "ja",
      consentText: input.consentText,
      attribution: input.attribution,
      acknowledge: false,
    },
    files,
  );
  await query(
    `INSERT INTO jp_opportunities (inquiry_id, title, description, capabilities, prefecture, municipality, site_type, contract_form, timing, size_band, budget_yen, refrigerant, flags, missing, referred_by, public_listing)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
    [id, o.title, o.description, o.capabilities, o.prefecture, o.municipality, o.site_type, o.contract_form, o.timing, o.size_band, o.budget_yen, o.refrigerant, isWebmail(input.email) ? [...flags, "webmail"] : flags, JSON.stringify(missingInformation(facts)), referredBy, o.public_listing],
  );
  const [row] = await query<{ token: string }>(`SELECT token FROM inquiries WHERE id = $1`, [id]);
  const ref = id.toUpperCase();
  const holdLines = hold
    ? [
        "",
        "人員の派遣・常駐・人手の補充をご希望の点について：一対ワークスは、日本国内で労働者派遣事業および職業紹介事業の許可を取得していないため、人員の派遣や人材の紹介はお受けしておりません。また、建設業務への労働者派遣は法律で禁止されています。",
        "工事や作業を完成させる請負、または保守・点検などの業務委託としてのご相談であれば承ります。いただいた内容は一般のお問い合わせとして記録し、担当者からご連絡いたします。",
      ]
    : [];
  if (input.agentId) {
    // Registered by a partner: the client gets nothing from the site; a person confirms with the client directly.
    const [agent] = await query<{ email: string; name: string; company: string }>(`SELECT email, name, company FROM inquiries WHERE id = $1`, [input.agentId]);
    if (agent) {
      await notify({ email: agent.email }, `ご紹介の案件を登録しました（受付番号 ${ref}）`, [
        `${agent.company} ${agent.name} 様`,
        "",
        `「${o.title}」（${input.company} 様）を登録いたしました。担当者が発注企業のご担当者に直接ご意向を確認したうえで、協力会社へのご案内を始めます。`,
        ...holdLines,
        "",
        "状況はダッシュボードでご確認いただけます。",
      ]);
    }
  } else {
    await notify({ email: input.email }, `案件のご相談を受け付けました（受付番号 ${ref}）`, [
      `${input.company} ${input.name} 様`,
      "",
      `一対ワークスに「${o.title}」のご相談をお寄せいただき、ありがとうございます。`,
      jpMatchingOn()
        ? "担当者が内容を拝見し、必要に応じてご連絡いたします。確認の後、条件に合う確認済みの協力会社にご案内し、関心を示した協力会社からお見積やご質問が届きます。"
        : `担当者が内容を拝見し、3営業日以内を目安にメールでご連絡いたします（日本時間、土日祝日を除く）。ご相談内容の確認から${JP_FEES.introDays}営業日以内に、条件に合う確認済みの協力会社をご紹介するか、該当する会社がない旨をお伝えします。ご相談とご紹介に料金はかかりません。`,
      ...(jpMatchingOn() ? [] : [PHASE_LINE]),
      jpMatchingOn()
        ? "御社のご連絡先は、お見積を承諾し受注が確定するまで、協力会社には開示しません。"
        : "御社のご連絡先は、協力会社をご紹介する際に、事前にご了承をいただいてからお伝えします。",
      ...(input.data["秘密保持契約"] ? ["秘密保持契約のご希望を承りました。図面などの資料をお預かりする前に締結いたします。"] : []),
      ...holdLines,
      "",
      jpMatchingOn()
        ? "ご相談の内容と状況、届いたお見積は、こちらの専用ページでご確認いただけます。このリンクは、社外の方と共有しないでください。"
        : "ご相談の内容と状況は、こちらの専用ページでご確認いただけます。このリンクは、社外の方と共有しないでください。",
      dashboardLink(row.token),
      "",
      "図面や資料の追加は、このメールにご返信ください。",
      "",
      `お取引の流れと条件（回答の目安・書類・お支払い）：${SITE_URL}/ja/process`,
    ]);
  }
  return { id, token: row.token, hold };
}

// ------------------------------------------------------------------ dashboards

export type DashboardInquiry = Inquiry & { files: { id: string; name: string; size: number }[] };

/** The JP inquiry a dashboard token opens, or null (a US token, or no such token). */
export async function byToken(token: string): Promise<DashboardInquiry | null> {
  const [row] = await query<DashboardInquiry>(
    `SELECT i.*, COALESCE((SELECT json_agg(json_build_object('id', f.id, 'name', f.name, 'size', f.size)) FROM inquiry_files f WHERE f.inquiry_id = i.id), '[]') AS files
     FROM inquiries i WHERE i.token = $1 AND i.kind IN ('jp_contractor', 'jp_project', 'jp_agent')`,
    [token],
  );
  return row ?? null;
}

export type OfferView = Offer & {
  opportunity: Opportunity;
  stage: string;
  client_company: string;
  quotes: Quote[];
  messages: Message[];
  agreement: Agreement | null;
  invoices: Invoice[];
};

/** A business's dashboard: its record, its profile, and every opportunity offered to it with quotes and messages. */
export async function contractorDashboard(inq: Inquiry) {
  const org = await orgById(inq.id);
  const offers = await query<Offer & { stage: string; client_company: string }>(
    `SELECT f.*, p.stage, p.company AS client_company FROM jp_offers f JOIN inquiries p ON p.id = f.opportunity_id WHERE f.contractor_id = $1 ORDER BY f.created_at DESC LIMIT 100`,
    [inq.id],
  );
  const views = await Promise.all(offers.map(async (f) => offerView(f)));
  const feeInvoices = await query<Invoice>(`SELECT * FROM jp_invoices WHERE kind = 'platform_fee' AND recipient = $1 ORDER BY created_at DESC`, [inq.id]);
  return { org, offers: views, feeInvoices };
}

async function offerView(f: Offer & { stage: string; client_company: string }): Promise<OfferView> {
  const [opportunity, quotes, messages, agreements, invoices] = await Promise.all([
    opportunityById(f.opportunity_id),
    query<Quote>(`SELECT *, to_char(valid_until, 'YYYY-MM-DD') AS valid_until FROM jp_quotes WHERE offer_id = $1 ORDER BY created_at DESC`, [f.id]),
    query<Message>(`SELECT * FROM jp_messages WHERE offer_id = $1 ORDER BY at`, [f.id]),
    query<Agreement>(`SELECT * FROM jp_agreements WHERE offer_id = $1`, [f.id]),
    query<Invoice>(
      `SELECT v.*, to_char(v.issue_date, 'YYYY-MM-DD') AS issue_date, to_char(v.due_date, 'YYYY-MM-DD') AS due_date FROM jp_invoices v JOIN jp_agreements a ON a.id = v.agreement_id WHERE a.offer_id = $1 AND v.kind = 'work' ORDER BY v.created_at`,
      [f.id],
    ),
  ]);
  return { ...f, opportunity: opportunity!, quotes, messages, agreement: agreements[0] ?? null, invoices };
}

export type InterestView = Offer & { org: Org; contractor: Pick<Inquiry, "checks" | "stage">; quotes: Quote[]; messages: Message[]; agreement: Agreement | null; invoices: Invoice[] };

/** A client's dashboard: the project, and the businesses that said they are interested (never the ones that did not). */
export async function projectDashboard(inq: Inquiry) {
  const opportunity = await opportunityById(inq.id);
  const offers = await query<Offer & { stage: string; client_company: string }>(
    `SELECT f.*, '' AS stage, '' AS client_company FROM jp_offers f WHERE f.opportunity_id = $1 AND f.status IN ('interested', 'quoted', 'selected', 'not_selected') ORDER BY f.responded_at`,
    [inq.id],
  );
  const counts = await query<{ status: string; n: number }>(`SELECT status, count(*)::int AS n FROM jp_offers WHERE opportunity_id = $1 GROUP BY 1`, [inq.id]);
  const interested: InterestView[] = [];
  for (const f of offers) {
    const view = await offerView(f);
    const org = await orgById(f.contractor_id);
    const [c] = await query<Pick<Inquiry, "checks" | "stage">>(`SELECT checks, stage FROM inquiries WHERE id = $1`, [f.contractor_id]);
    if (org && c) interested.push({ ...view, org, contractor: c });
  }
  return { opportunity, interested, offered: counts.reduce((s, r) => s + r.n, 0) };
}

/** A partner's dashboard: the projects and businesses it referred, its written arrangements and accrued fee records. */
export async function agentDashboard(inq: Inquiry) {
  const org = await orgById(inq.id);
  const projects = await query<{ id: string; created_at: Date; company: string; stage: string; title: string; prefecture: string; offers: number; agreed: number }>(
    `SELECT i.id, i.created_at, i.company, i.stage, o.title, o.prefecture,
            (SELECT count(*)::int FROM jp_offers f WHERE f.opportunity_id = i.id) AS offers,
            (SELECT count(*)::int FROM jp_agreements a JOIN jp_offers f ON f.id = a.offer_id WHERE f.opportunity_id = i.id AND a.status IN ('agreed', 'completed')) AS agreed
     FROM jp_opportunities o JOIN inquiries i ON i.id = o.inquiry_id WHERE o.referred_by = $1 ORDER BY i.created_at DESC`,
    [inq.id],
  );
  const businesses = await query<{ id: string; created_at: Date; company: string; stage: string; prefecture: string }>(
    `SELECT i.id, i.created_at, i.company, i.stage, o.prefecture FROM jp_orgs o JOIN inquiries i ON i.id = o.inquiry_id WHERE o.referred_by = $1 ORDER BY i.created_at DESC`,
    [inq.id],
  );
  const arrangements = await query<Arrangement>(`SELECT *, to_char(signed_on, 'YYYY-MM-DD') AS signed_on FROM jp_arrangements WHERE party = $1 ORDER BY created_at DESC`, [inq.id]);
  const fees = await query<FeeRecord & { title: string }>(
    `SELECT r.*, o.title FROM jp_fee_records r JOIN jp_agreements a ON a.id = r.agreement_id JOIN jp_offers f ON f.id = a.offer_id JOIN jp_opportunities o ON o.inquiry_id = f.opportunity_id WHERE r.party = $1 ORDER BY r.created_at DESC`,
    [inq.id],
  );
  const events = await query<{ at: Date; kind: string; text: string }>(`SELECT at, kind, text FROM inquiry_events WHERE inquiry_id = $1 ORDER BY at DESC LIMIT 30`, [inq.id]);
  return { org, projects, businesses, arrangements, fees, events };
}

// ------------------------------------------------------------------ matching and offers (admin)

type ContractorRow = ContractorFacts & { company: string; email: string };

async function contractorPool(): Promise<(ContractorRow & { org: Org })[]> {
  const rows = await query<Inquiry & { org: Org }>(
    `SELECT i.*, row_to_json(o) AS org FROM inquiries i JOIN jp_orgs o ON o.inquiry_id = i.id WHERE i.kind = 'jp_contractor' AND o.role = 'contractor' ORDER BY i.created_at`,
  );
  return rows.map((r) => ({ id: r.id, stage: r.stage, checks: r.checks, capabilities: r.org.capabilities, coverage: r.org.coverage, prefecture: r.org.prefecture, accepting: r.org.accepting, company: r.company, email: r.email, org: r.org }));
}

export const oppFacts = (o: Opportunity): OpportunityFacts => ({ capabilities: o.capabilities, prefecture: o.prefecture, size: o.size_band, refrigerant: o.refrigerant });

/** Every registered business against one project, eligible first, with the reasons (admin page). */
export async function matchesFor(opportunityId: string) {
  const opp = await opportunityById(opportunityId);
  if (!opp) return [];
  const offered = new Set((await query<{ contractor_id: string }>(`SELECT contractor_id FROM jp_offers WHERE opportunity_id = $1`, [opportunityId])).map((r) => r.contractor_id));
  return rank(await contractorPool(), oppFacts(opp)).map((c) => ({ ...c, offered: offered.has(c.id) }));
}

/**
 * Offers a project to businesses. Each is checked again here (eligible right now, not already offered), so a stale
 * admin page or a crafted request can never reach a business that is not Verified for this work.
 */
export async function offerTo(opportunityId: string, contractorIds: string[] | "auto", by: string): Promise<{ offered: number; refused: string[] }> {
  if (!jpMatchingOn()) return { offered: 0, refused: [MATCHING_OFF] };
  const [project] = await query<Inquiry>(`SELECT * FROM inquiries WHERE id = $1 AND kind = 'jp_project'`, [opportunityId]);
  const opp = await opportunityById(opportunityId);
  if (!project || !opp || project.stage !== "open") return { offered: 0, refused: ["The project is not Open."] };
  const ranked = await matchesFor(opportunityId);
  const pick = contractorIds === "auto" ? ranked.filter((c) => c.fit.ok && !c.offered).slice(0, JP_AUTO_OFFERS) : ranked.filter((c) => contractorIds.includes(c.id));
  const refused: string[] = [];
  let offered = 0;
  for (const c of pick) {
    if (!c.fit.ok) {
      refused.push(`${c.company}: ${c.fit.missing.join(" / ")}`);
      continue;
    }
    const rows = await query(
      `INSERT INTO jp_offers (id, opportunity_id, contractor_id, offered_by, fit) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (opportunity_id, contractor_id) DO NOTHING RETURNING id`,
      [newId(), opportunityId, c.id, by, JSON.stringify({ matched: c.fit.matched, reasons: c.fit.reasons, score: c.fit.score })],
    );
    if (!rows.length) continue;
    offered++;
    const [tok] = await query<{ token: string }>(`SELECT token FROM inquiries WHERE id = $1`, [c.id]);
    await notify(
      { email: c.email, org: c.org },
      `新しい案件のご案内：${opp.title}（${prefName(opp.prefecture)}）`,
      [
        `${c.company} ご担当者様`,
        "",
        `御社のご登録内容（${c.fit.matched.map(capLabel).join("、")}）に合う案件がございます。`,
        `案件：${opp.title}`,
        `場所：${placeOf(opp)}`,
        `分野：${opp.capabilities.map(capLabel).join("、")}`,
        `時期：${TIMINGS[opp.timing as keyof typeof TIMINGS] ?? "未定"}`,
        "",
        "詳細のご確認と、ご関心の有無のご回答は、ダッシュボードからお願いいたします。ご関心をお示しいただくと、発注企業の社名が表示され、ご質問やお見積の提出ができるようになります。",
        dashboardLink(tok.token),
      ],
      { optional: true, line: `新しい案件のご案内：${opp.title}（${prefName(opp.prefecture)}）\n${dashboardLink(tok.token)}` },
    );
    await addEvent(c.id, { kind: "note", text: `Offered project ${opportunityId.toUpperCase()} "${opp.title}" (${by}).` });
  }
  if (offered) await addEvent(opportunityId, { kind: "note", text: `Offered to ${offered} business(es) (${by}).` });
  return { offered, refused };
}

/** In acknowledgments while the transaction workflows are off: what is not open yet (as on the pages, JP.phase). */
const PHASE_LINE = "なお、見積・合意内容の記録・請求書をオンラインで行う機能は準備中です。それまでは担当者がメールでご連絡し、協力会社をご紹介する場合も、見積と契約は両社の間で直接行っていただきます。";

/** Why nothing is offered while the transaction workflows wait for the legal review (lib/jp/flags.ts). */
export const MATCHING_OFF = "Matching is off until the legal review (JP_MATCHING=on): projects are received and reviewed, never offered.";

/** A person opens a project (the pipeline checks its gates), then it is offered to the best eligible businesses. */
export async function publishProject(id: string, ticked: string[], note: string): Promise<{ error: string | null; offered: number }> {
  if (!jpMatchingOn()) return { error: MATCHING_OFF, offered: 0 };
  const error = await setStage(id, "open", ticked, note);
  if (error) return { error, offered: 0 };
  await query(`UPDATE jp_opportunities SET opened_at = COALESCE(opened_at, now()) WHERE inquiry_id = $1`, [id]);
  const { offered } = await offerTo(id, "auto", "auto");
  return { error: null, offered };
}

// ------------------------------------------------------------------ the business's side

type Result = { ok: true; info?: string } | { ok: false; error: string };
const no = (error: string): Result => ({ ok: false, error });

/** An offer of this business, only while the business is Verified: a suspended or declined business can no longer act. */
async function contractorOffer(inq: Inquiry, offerId: string) {
  if (inq.stage !== "verified") return null;
  const [f] = await query<Offer>(`SELECT * FROM jp_offers WHERE id = $1 AND contractor_id = $2`, [offerId, inq.id]);
  if (!f) return null;
  const [project] = await query<Inquiry>(`SELECT * FROM inquiries WHERE id = $1`, [f.opportunity_id]);
  const opp = await opportunityById(f.opportunity_id);
  return project && opp ? { f, project, opp } : null;
}

/** Interested or not. Interest shows the client's company name and opens messages and quotes. */
export async function respond(inq: Inquiry, offerId: string, answer: "interested" | "declined", reason: string): Promise<Result> {
  const found = await contractorOffer(inq, offerId);
  if (!found) return no("not_found");
  const { f, project, opp } = found;
  if (project.stage !== "open") return no("closed");
  if (f.status !== "offered" && !(answer === "declined" && ["interested", "quoted"].includes(f.status))) return no("already");
  if (answer === "declined") await query(`UPDATE jp_quotes SET status = 'withdrawn' WHERE offer_id = $1 AND status = 'submitted'`, [f.id]);
  await query(`UPDATE jp_offers SET status = $2, responded_at = now(), decline_reason = $3 WHERE id = $1`, [f.id, answer, reason.slice(0, 300)]);
  await addEvent(project.id, { kind: "note", text: `${inq.company}: ${answer === "interested" ? "interested" : `declined${reason ? ` (${reason})` : ""}`}.` });
  if (answer === "interested") {
    await notify({ email: project.email }, `協力会社がご案件に関心を示しました：${opp.title}`, [
      `${project.company} ${project.name} 様`,
      "",
      `「${opp.title}」に、確認済みの協力会社（${inq.company}）が関心を示しました。お見積やご質問が届きましたら、改めてお知らせいたします。`,
      "協力会社の概要の確認とメッセージのやり取りは、ダッシュボードから行えます。",
      dashboardLink(project.token!),
    ]);
  }
  return { ok: true };
}

/** A quotation: items priced by the business, totals computed here, valid until a date. A newer quote replaces the last. */
export async function submitQuote(
  inq: Inquiry,
  offerId: string,
  q: { items: LineItem[]; validUntil: string; paymentTerms: string; schedule: string; notes: string },
): Promise<Result> {
  const found = await contractorOffer(inq, offerId);
  if (!found) return no("not_found");
  const { f, project, opp } = found;
  if (project.stage !== "open") return no("closed");
  if (!["interested", "quoted"].includes(f.status)) return no("not_interested");
  if (inq.stage !== "verified") return no("not_verified");
  if (q.validUntil < jstToday()) return no("invalid");
  const t = totals(q.items);
  if (t.total <= 0) return no("invalid");
  await query(`UPDATE jp_quotes SET status = 'superseded' WHERE offer_id = $1 AND status = 'submitted'`, [f.id]);
  const number = docNumber("Q");
  await query(
    `INSERT INTO jp_quotes (id, offer_id, number, items, subtotal, tax, total, tax_rate, valid_until, payment_terms, schedule, notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [newId(), f.id, number, JSON.stringify(t.lines), t.subtotal, t.tax, t.total, t.taxRate, q.validUntil, q.paymentTerms, q.schedule, q.notes],
  );
  await query(`UPDATE jp_offers SET status = 'quoted' WHERE id = $1`, [f.id]);
  await addEvent(project.id, { kind: "proposal", text: `Quote ${number} from ${inq.company}: ${yen(t.total)} (tax incl.), valid until ${q.validUntil}.` });
  await notify({ email: project.email }, `お見積が届きました：${opp.title}（${inq.company}）`, [
    `${project.company} ${project.name} 様`,
    "",
    `「${opp.title}」について、${inq.company} からお見積（${number}）が届きました。`,
    `合計金額：${yen(t.total)}（うち消費税 ${yen(t.tax)}）`,
    `有効期限：${jpDate(q.validUntil)}`,
    "",
    "内容のご確認、ご質問、承諾またはお断りは、ダッシュボードから行えます。",
    dashboardLink(project.token!),
  ]);
  await inbox(`quote ${number} on ${opp.title}`, [`${inq.company} quoted ${yen(t.total)} to ${project.company} on ${opp.title} (${project.id.toUpperCase()}).`]);
  return { ok: true };
}

export async function withdrawQuote(inq: Inquiry, quoteId: string): Promise<Result> {
  const rows = await query<{ offer_id: string }>(
    `UPDATE jp_quotes q SET status = 'withdrawn', decided_at = now() FROM jp_offers f WHERE q.id = $1 AND q.offer_id = f.id AND f.contractor_id = $2 AND q.status = 'submitted' RETURNING q.offer_id`,
    [quoteId, inq.id],
  );
  if (!rows.length) return no("not_found");
  await query(`UPDATE jp_offers SET status = 'interested' WHERE id = $1 AND status = 'quoted'`, [rows[0].offer_id]);
  return { ok: true };
}

/** The business confirms the order the client accepted. This freezes the agreed terms and closes the project to others. */
export async function confirmAgreement(inq: Inquiry, agreementId: string, by: string): Promise<Result> {
  if (inq.stage !== "verified") return no("not_verified");
  const [a] = await query<Agreement & { opportunity_id: string }>(
    `SELECT a.*, f.opportunity_id FROM jp_agreements a JOIN jp_offers f ON f.id = a.offer_id WHERE a.id = $1 AND f.contractor_id = $2`,
    [agreementId, inq.id],
  );
  if (!a) return no("not_found");
  // Only while the project is still open: a project the client closed can never become an agreed deal.
  const [proj] = await query<{ stage: string }>(`SELECT stage FROM inquiries WHERE id = $1`, [a.opportunity_id]);
  if (proj?.stage !== "open") return no("closed");
  const [claimed] = await query(
    `UPDATE jp_agreements SET status = 'agreed', contractor_confirmed_at = now(), contractor_confirmed_by = $2 WHERE id = $1 AND status = 'pending_contractor' RETURNING id`,
    [a.id, by],
  );
  if (!claimed) return no("already");
  await query(`UPDATE jp_offers SET status = 'selected' WHERE id = $1`, [a.offer_id]);
  const error = await setStage(a.opportunity_id, "agreed", [], `Agreement ${a.id.toUpperCase()} confirmed by ${inq.company} (${by}).`);
  if (error) console.error("[jp] stage after agreement:", error);
  const opp = (await opportunityById(a.opportunity_id))!;
  const [project] = await query<Inquiry>(`SELECT * FROM inquiries WHERE id = $1`, [a.opportunity_id]);
  // Everyone else: their quotes close and they are told, politely, that another business was chosen.
  const others = await query<Offer & { email: string; company: string }>(
    `SELECT f.*, i.email, i.company FROM jp_offers f JOIN inquiries i ON i.id = f.contractor_id WHERE f.opportunity_id = $1 AND f.id <> $2 AND f.status IN ('offered', 'interested', 'quoted')`,
    [a.opportunity_id, a.offer_id],
  );
  await query(`UPDATE jp_quotes q SET status = 'declined', decided_at = now() FROM jp_offers f WHERE q.offer_id = f.id AND f.opportunity_id = $1 AND f.id <> $2 AND q.status = 'submitted'`, [a.opportunity_id, a.offer_id]);
  for (const o of others) {
    await query(`UPDATE jp_offers SET status = $2 WHERE id = $1`, [o.id, o.status === "offered" ? "withdrawn" : "not_selected"]);
    if (o.status !== "offered") {
      await notify({ email: o.email, org: await orgById(o.contractor_id) }, `案件のご案内結果：${opp.title}`, [
        `${o.company} ご担当者様`,
        "",
        `「${opp.title}」につきましては、発注企業が別の協力会社に決定いたしました。ご検討とご対応をいただき、ありがとうございました。`,
        "今後も、御社のご登録内容に合う案件をご案内いたします。",
      ]);
    }
  }
  await accrueFees(a.id, a.terms, inq.id, opp);
  await addEvent(inq.id, { kind: "note", text: `Agreement ${a.id.toUpperCase()} on "${opp.title}" confirmed (${by}).` });
  await notify({ email: project.email }, `受注が確定しました：${opp.title}`, [
    `${project.company} ${project.name} 様`,
    "",
    `「${opp.title}」について、${inq.company} が受注を確定しました。合意した条件は、ダッシュボードの「合意内容」に記録されています。`,
    "双方のご連絡先がダッシュボードに表示されるようになりました。工事の詳細や日程は、協力会社と直接お打ち合わせください。",
    AGREEMENT_NOTE[3],
    PAYMENT_NOTE,
    dashboardLink(project.token!),
  ]);
  await inbox(`AGREED ${opp.title}`, [`${project.company} and ${inq.company} agreed on ${opp.title}: ${yen(a.terms.quote.total)} (agreement ${a.id.toUpperCase()}).`]);
  return { ok: true };
}

/**
 * Fee records, only where a written arrangement is on record (jp_arrangements): the business's own platform fee
 * arrangement, and a referral share for the partner who referred the project or the business. No arrangement, no
 * record: the platform never invents a commercial term.
 */
async function accrueFees(agreementId: string, terms: AgreedTerms, contractorId: string, opp: Opportunity) {
  // Locked until the fee records follow the published terms (lib/jp/flags.ts FEE_RULES_MATCH_TERMS).
  if (!FEE_RULES_MATCH_TERMS) return;
  const contractor = await orgById(contractorId);
  const parties = [contractorId, opp.referred_by, contractor?.referred_by].filter((p): p is string => Boolean(p));
  const arrangements = await query<Arrangement>(`SELECT * FROM jp_arrangements WHERE active AND party = ANY($1)`, [parties]);
  for (const arr of arrangements) {
    if (arr.kind === "platform_fee" && arr.party !== contractorId) continue;
    if (arr.kind === "referral_share" && arr.party === contractorId) continue;
    const basis = terms.quote.subtotal;
    await query(
      `INSERT INTO jp_fee_records (id, kind, party, agreement_id, arrangement_id, basis, amount) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (agreement_id, arrangement_id) DO NOTHING`,
      [newId(), arr.kind, arr.party, agreementId, arr.id, basis, feeAmount(basis, arr)],
    );
  }
}

/** The business invoices the client for agreed work, to the business's own account. */
export async function issueWorkInvoice(inq: Inquiry, agreementId: string, inv: { items: LineItem[]; dueDate: string; notes: string }): Promise<Result> {
  if (inq.stage !== "verified") return no("not_verified");
  const org = await orgById(inq.id);
  const [a] = await query<Agreement & { opportunity_id: string }>(
    `SELECT a.*, f.opportunity_id FROM jp_agreements a JOIN jp_offers f ON f.id = a.offer_id WHERE a.id = $1 AND f.contractor_id = $2 AND a.status IN ('agreed', 'completed')`,
    [agreementId, inq.id],
  );
  if (!a || !org) return no("not_found");
  if (!org.remittance.trim()) return no("no_remittance");
  if (inv.dueDate < jstToday()) return no("invalid");
  const t = totals(inv.items);
  if (t.total <= 0) return no("invalid");
  let reference = "";
  for (let i = 0; i < 8 && !reference; i++) {
    const candidate = paymentReference();
    if (!(await query(`SELECT 1 FROM jp_invoices WHERE payment_reference = $1`, [candidate])).length) reference = candidate;
  }
  const number = docNumber("INV");
  await query(
    `INSERT INTO jp_invoices (id, number, kind, agreement_id, issuer, recipient, issue_date, due_date, items, subtotal, tax, total, tax_rate, remittance, invoice_reg_no, payment_reference, notes)
     VALUES ($1, $2, 'work', $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
    [newId(), number, a.id, inq.id, a.opportunity_id, jstToday(), inv.dueDate, JSON.stringify(t.lines), t.subtotal, t.tax, t.total, t.taxRate, org.remittance, org.invoice_reg_no, reference, inv.notes],
  );
  const [project] = await query<Inquiry>(`SELECT * FROM inquiries WHERE id = $1`, [a.opportunity_id]);
  await addEvent(project.id, { kind: "note", text: `Invoice ${number} from ${inq.company}: ${yen(t.total)}, due ${inv.dueDate}, reference ${reference}.` });
  await notify({ email: project.email }, `請求書が発行されました（${inq.company}・${number}）`, [
    `${project.company} ${project.name} 様`,
    "",
    `${inq.company} から「${a.terms.opportunity.title}」の請求書（${number}）が発行されました。`,
    `ご請求金額：${yen(t.total)}（うち消費税 ${yen(t.tax)}）`,
    `お支払期限：${jpDate(inv.dueDate)}`,
    `お振込の際は、振込依頼人名の前に番号「${reference}」をご入力ください。`,
    "",
    PAYMENT_NOTE,
    "請求書の表示・印刷と、お振込後のご連絡は、ダッシュボードから行えます。",
    dashboardLink(project.token!),
  ]);
  return { ok: true };
}

/** The payee confirms the money arrived (the business for its work invoice). */
export async function confirmPaid(inq: Inquiry, invoiceId: string, paidOn: string, amount: number, by: string): Promise<Result> {
  const [row] = await query<Invoice>(
    `UPDATE jp_invoices SET status = 'paid', paid_at = ($3::date + time '12:00') AT TIME ZONE 'Asia/Tokyo', paid_amount = $4, confirmed_by = $5
     WHERE id = $1 AND issuer = $2 AND kind = 'work' AND status = 'issued' RETURNING *`,
    [invoiceId, inq.id, paidOn, amount, by],
  );
  if (!row) return no("not_found");
  const [project] = await query<Inquiry>(`SELECT * FROM inquiries WHERE id = $1`, [row.recipient]);
  await addEvent(project.id, { kind: "note", text: `Invoice ${row.number}: payment of ${yen(amount)} confirmed by ${inq.company} (${by}).` });
  await notify({ email: project.email }, `ご入金を確認しました（${row.number}）`, [
    `${project.company} ${project.name} 様`,
    "",
    `${inq.company} が、請求書 ${row.number} のご入金（${yen(amount)}）を確認しました。ありがとうございました。`,
    dashboardLink(project.token!),
  ]);
  return { ok: true };
}

// ------------------------------------------------------------------ the client's side

async function clientOffer(inq: Inquiry, offerId: string) {
  const [f] = await query<Offer>(`SELECT * FROM jp_offers WHERE id = $1 AND opportunity_id = $2 AND status IN ('interested', 'quoted', 'selected', 'not_selected')`, [offerId, inq.id]);
  return f ?? null;
}

/** The client accepts one quote (with who accepts, on what authority) or declines it. */
export async function decideQuote(inq: Inquiry, quoteId: string, decision: "accept" | "decline", by: string, paymentDue = ""): Promise<Result> {
  const [q] = await query<Quote & { contractor_id: string; opportunity_id: string }>(
    `SELECT q.*, to_char(q.valid_until, 'YYYY-MM-DD') AS valid_until, f.contractor_id, f.opportunity_id FROM jp_quotes q JOIN jp_offers f ON f.id = q.offer_id WHERE q.id = $1 AND f.opportunity_id = $2`,
    [quoteId, inq.id],
  );
  if (!q) return no("not_found");
  if (q.status !== "submitted") return no("already");
  if (inq.stage !== "open") return no("closed");
  const contractor = (await inquiryById(q.contractor_id))!;
  const corg = await orgById(q.contractor_id);
  if (decision === "decline") {
    await query(`UPDATE jp_quotes SET status = 'declined', decided_at = now(), decided_by = $2 WHERE id = $1 AND status = 'submitted'`, [q.id, by]);
    await notify({ email: contractor.email, org: corg }, `お見積の結果：${q.number}`, [
      `${contractor.company} ご担当者様`,
      "",
      `お見積（${q.number}）について、発注企業からお断りのご連絡がありました。条件の見直しやご質問は、ダッシュボードのメッセージから行えます。`,
      dashboardLink(contractor.token!),
    ]);
    return { ok: true };
  }
  if (q.valid_until < jstToday()) return no("expired");
  if (contractor.stage !== "verified") return no("not_verified");
  // A business with no employees: the client states the payment date when it accepts (フリーランス・事業者間取引適正化等法).
  const freelance = corg?.profile?.employees === "solo";
  if (freelance && !paymentDue) return no("payment_due");
  if (!(await takeLock(`jp-accept:${inq.id}`, 15_000))) return no("busy");
  try {
    const existing = await query(`SELECT 1 FROM jp_agreements a JOIN jp_offers f ON f.id = a.offer_id WHERE f.opportunity_id = $1 AND a.status IN ('pending_contractor', 'agreed', 'completed')`, [inq.id]);
    if (existing.length) return no("already_accepted");
    const [claimed] = await query(`UPDATE jp_quotes SET status = 'accepted', decided_at = now(), decided_by = $2 WHERE id = $1 AND status = 'submitted' RETURNING id`, [q.id, by]);
    if (!claimed) return no("already");
    const opp = (await opportunityById(inq.id))!;
    const terms: AgreedTerms = {
      opportunity: { id: inq.id, title: opp.title, description: opp.description, place: placeOf(opp), contract_form: CONTRACT_FORMS[opp.contract_form as keyof typeof CONTRACT_FORMS] ?? opp.contract_form },
      client: { company: inq.company, name: inq.name, role: inq.data["部署・役職"] ?? "", email: inq.email, phone: inq.phone, address: inq.data["所在地"] ?? placeOf(opp), corporate_number: inq.data["法人番号"] ?? "" },
      contractor: { company: contractor.company, name: contractor.name, role: contractor.data["部署・役職"] ?? "", email: contractor.email, phone: contractor.phone, address: corg ? orgAddress(corg) : contractor.place, corporate_number: corg?.corporate_number ?? "", invoice_reg_no: corg?.invoice_reg_no ?? "" },
      quote: { number: q.number, items: q.items, subtotal: Number(q.subtotal), tax: Number(q.tax), total: Number(q.total), tax_rate: q.tax_rate, valid_until: q.valid_until, payment_terms: q.payment_terms, schedule: q.schedule, notes: q.notes, payment_due: paymentDue || undefined },
      freelance,
      notes: freelance ? [...AGREEMENT_NOTE, FREELANCE_NOTE] : AGREEMENT_NOTE,
    };
    const id = newId();
    await query(`INSERT INTO jp_agreements (id, offer_id, quote_id, terms, client_accepted_at, client_accepted_by) VALUES ($1, $2, $3, $4, now(), $5)`, [id, q.offer_id, q.id, JSON.stringify(terms), by]);
    await addEvent(inq.id, { kind: "note", text: `Quote ${q.number} of ${contractor.company} accepted by ${by}; waiting for the business to confirm (agreement ${id.toUpperCase()}).` });
    await notify(
      { email: contractor.email, org: corg },
      `お見積が承諾されました。受注の確定をお願いします：${opp.title}`,
      [
        `${contractor.company} ご担当者様`,
        "",
        `「${opp.title}」のお見積（${q.number}、${yen(q.total)}）を、${inq.company} が承諾しました（承諾者：${by}）。`,
        "ダッシュボードで合意内容をご確認のうえ、「受注を確定する」を押してください。確定すると、双方のご連絡先が表示されます。",
        dashboardLink(contractor.token!),
      ],
      { line: `お見積が承諾されました：${opp.title}\n${dashboardLink(contractor.token!)}` },
    );
    return { ok: true };
  } finally {
    await releaseLock(`jp-accept:${inq.id}`);
  }
}

/** The client tells the business it has transferred the money; the business still confirms receipt. */
export async function paymentNotice(inq: Inquiry, invoiceId: string): Promise<Result> {
  const [row] = await query<Invoice>(`UPDATE jp_invoices SET payer_notice_at = now() WHERE id = $1 AND recipient = $2 AND status = 'issued' AND payer_notice_at IS NULL RETURNING *`, [invoiceId, inq.id]);
  if (!row) return no("not_found");
  const issuer = await inquiryById(row.issuer);
  if (issuer) {
    await notify({ email: issuer.email, org: await orgById(issuer.id) }, `お振込のご連絡がありました（${row.number}）`, [
      `${issuer.company} ご担当者様`,
      "",
      `${inq.company} から、請求書 ${row.number}（${yen(row.total)}、番号 ${row.payment_reference}）のお振込を行った旨のご連絡がありました。口座へのご入金を確認されましたら、ダッシュボードで「入金を確認した」を押してください。`,
      dashboardLink(issuer.token!),
    ]);
  }
  return { ok: true };
}

export async function closeProject(inq: Inquiry): Promise<Result> {
  if (!["received", "reviewing", "open", "hold"].includes(inq.stage)) return no("already");
  await setStage(inq.id, "closed", [], "Closed by the client from the dashboard.");
  const offers = await query<Offer & { email: string; company: string }>(
    `SELECT f.*, i.email, i.company FROM jp_offers f JOIN inquiries i ON i.id = f.contractor_id WHERE f.opportunity_id = $1 AND f.status IN ('offered', 'interested', 'quoted')`,
    [inq.id],
  );
  await query(`UPDATE jp_quotes q SET status = 'withdrawn' FROM jp_offers f WHERE q.offer_id = f.id AND f.opportunity_id = $1 AND q.status = 'submitted'`, [inq.id]);
  await query(`UPDATE jp_offers SET status = 'withdrawn' WHERE opportunity_id = $1 AND status IN ('offered', 'interested', 'quoted')`, [inq.id]);
  // An accepted quote the business has not confirmed yet is cancelled with the project.
  await query(`UPDATE jp_agreements a SET status = 'cancelled' FROM jp_offers f WHERE a.offer_id = f.id AND f.opportunity_id = $1 AND a.status = 'pending_contractor'`, [inq.id]);
  const opp = await opportunityById(inq.id);
  for (const o of offers.filter((x) => x.status !== "offered")) {
    await notify({ email: o.email, org: await orgById(o.contractor_id) }, `案件が終了しました：${opp?.title ?? ""}`, [`${o.company} ご担当者様`, "", `「${opp?.title ?? ""}」は、発注企業により終了されました。ご対応いただき、ありがとうございました。`]);
  }
  return { ok: true };
}

// ------------------------------------------------------------------ messages (both sides)

const NOTICE_GAP_MS = 15 * 60_000;

/** A message on one offer's thread. The other side is emailed, at most once every 15 minutes per thread. */
export async function postMessage(inq: Inquiry, offerId: string, text: string): Promise<Result> {
  const body = text.trim().slice(0, 4000);
  if (body.length < 2) return no("invalid");
  let f: Offer | null = null;
  let author: Message["author"];
  if (inq.kind === "jp_contractor") {
    const found = await contractorOffer(inq, offerId);
    if (!found || !["interested", "quoted", "selected"].includes(found.f.status)) return no("not_found");
    f = found.f;
    author = "contractor";
  } else if (inq.kind === "jp_project") {
    f = await clientOffer(inq, offerId);
    if (!f || f.status === "not_selected") return no("not_found");
    author = "client";
  } else return no("not_found");
  await query(`INSERT INTO jp_messages (id, offer_id, author, text) VALUES ($1, $2, $3, $4)`, [newId(), f.id, author, body]);
  const last = f.last_notice?.[author] ? Date.parse(f.last_notice[author]) : 0;
  if (Date.now() - last > NOTICE_GAP_MS) {
    await query(`UPDATE jp_offers SET last_notice = last_notice || $2 WHERE id = $1`, [f.id, JSON.stringify({ [author]: new Date().toISOString() })]);
    const opp = await opportunityById(f.opportunity_id);
    const other = await inquiryById(author === "contractor" ? f.opportunity_id : f.contractor_id);
    if (other && opp) {
      await notify(
        { email: other.email, org: author === "client" ? await orgById(other.id) : null },
        `新しいメッセージ：${opp.title}`,
        [`${other.company} ご担当者様`, "", `「${opp.title}」について、${inq.company} から新しいメッセージが届きました。`, "", body.length > 300 ? `${body.slice(0, 300)}…` : body, "", "ご返信はダッシュボードからお願いいたします。", dashboardLink(other.token!)],
        { line: author === "client" ? `新しいメッセージ：${opp.title}\n${dashboardLink(other.token!)}` : undefined },
      );
    }
  }
  return { ok: true };
}

// ------------------------------------------------------------------ settings, links

export async function updateSettings(inq: Inquiry, s: { accepting?: boolean; notifyEmail?: boolean; remittance?: string; invoiceRegNo?: string; coverage?: string[]; capabilities?: Capability[] }): Promise<Result> {
  const org = await orgById(inq.id);
  if (!org) return no("not_found");
  const next = {
    accepting: s.accepting ?? org.accepting,
    notify: s.notifyEmail ?? org.notify_email,
    remittance: s.remittance ?? org.remittance,
    reg: s.invoiceRegNo ?? org.invoice_reg_no,
    coverage: s.coverage ?? org.coverage,
    capabilities: s.capabilities ?? org.capabilities,
  };
  await query(
    `UPDATE jp_orgs SET accepting = $2, notify_email = $3, remittance = $4, invoice_reg_no = $5, coverage = $6, capabilities = $7, updated_at = now() WHERE inquiry_id = $1`,
    [inq.id, next.accepting, next.notify, next.remittance, next.reg, next.coverage, next.capabilities],
  );
  const changed = [
    next.accepting !== org.accepting ? `accepting ${next.accepting ? "on" : "off"}` : "",
    next.notify !== org.notify_email ? `opportunity emails ${next.notify ? "on" : "off"}` : "",
    next.remittance !== org.remittance ? "remittance details changed" : "",
    next.reg !== org.invoice_reg_no ? `invoice registration number ${next.reg || "removed"}` : "",
    next.coverage.join() !== org.coverage.join() ? `coverage ${next.coverage.map((c) => (c === "all" ? "全国" : prefName(c))).join("・")}` : "",
    next.capabilities.join() !== org.capabilities.join() ? `capabilities ${next.capabilities.map(capLabel).join("・")} (licence checks still apply per capability)` : "",
  ].filter(Boolean);
  if (changed.length) await addEvent(inq.id, { kind: "note", text: `Settings changed by the business: ${changed.join("; ")}.` });
  return { ok: true };
}

/** A new private link; the old one stops working at once. Sent to the registered email only. */
export async function rotateToken(inq: Inquiry): Promise<Result> {
  const token = newToken();
  await query(`UPDATE inquiries SET token = $2 WHERE id = $1`, [inq.id, token]);
  // The LINE code is a second key to the dashboard's notices: a renewed link also renews it and unlinks LINE.
  await query(`UPDATE jp_orgs SET line_code = $2, line_user_id = NULL, updated_at = now() WHERE inquiry_id = $1`, [inq.id, `IW-${code(6)}`]);
  await addEvent(inq.id, { kind: "note", text: "Dashboard link renewed by its holder." });
  await notify({ email: inq.email }, "ダッシュボードの新しいリンク", [
    `${inq.company} ${inq.name} 様`,
    "",
    "ダッシュボードのリンクを再発行しました。これまでのリンクは使えなくなりました。",
    dashboardLink(token),
    "",
    "お心当たりがない場合は、このメールにご返信ください。",
  ]);
  return { ok: true, info: "rotated" };
}

/** "ログインリンクを送る": every dashboard for this email, in one email. The page answers the same either way. */
export async function sendSignInLinks(email: string): Promise<void> {
  const rows = await query<{ kind: string; company: string; name: string; token: string; created_at: Date; title: string | null }>(
    `SELECT i.kind, i.company, i.name, i.token, i.created_at, o.title FROM inquiries i LEFT JOIN jp_opportunities o ON o.inquiry_id = i.id
     WHERE lower(i.email) = lower($1) AND i.kind IN ('jp_contractor', 'jp_project', 'jp_agent') ORDER BY i.created_at DESC LIMIT 20`,
    [email],
  );
  if (!rows.length) return;
  const kindName: Record<string, string> = { jp_contractor: "協力会社", jp_project: "案件", jp_agent: "パートナー" };
  await notify({ email }, "ダッシュボードへのリンク", [
    `${rows[0].name} 様`,
    "",
    "ご依頼いただいた、一対ワークスのダッシュボードへのリンクです。",
    ...rows.flatMap((r) => ["", `${kindName[r.kind]}：${r.title ?? r.company}（${jpDate(r.created_at)}）`, dashboardLink(r.token)]),
    "",
    "お心当たりがない場合は、このメールを破棄してください。",
  ]);
}

/** LINE: a business sends its code to the official account; that LINE user then gets its notices. */
export async function linkLine(codeValue: string, userId: string): Promise<string | null> {
  if (!LINE_CODE.test(codeValue)) return null;
  // Never replaces another LINE account: the business unlinks first (or renews its link, which issues a new code).
  const [row] = await query<{ company: string }>(
    `UPDATE jp_orgs SET line_user_id = $2, updated_at = now() WHERE line_code = $1 AND (line_user_id IS NULL OR line_user_id = $2) RETURNING company`,
    [codeValue, userId],
  );
  return row?.company ?? null;
}
export async function unlinkLine(userId: string): Promise<void> {
  await query(`UPDATE jp_orgs SET line_user_id = NULL WHERE line_user_id = $1`, [userId]);
}
export async function unlinkLineFor(inq: Inquiry): Promise<Result> {
  await query(`UPDATE jp_orgs SET line_user_id = NULL WHERE inquiry_id = $1`, [inq.id]);
  return { ok: true };
}

// ------------------------------------------------------------------ partners and arrangements (admin)

/** On Active: the partner's referral code (once). */
export async function ensureReferralCode(agentId: string): Promise<string | null> {
  const org = await orgById(agentId);
  if (!org || org.role !== "agent") return null;
  if (org.referral_code) return org.referral_code;
  for (let i = 0; i < 5; i++) {
    const candidate = `R${code(6)}`;
    const rows = await query(`UPDATE jp_orgs SET referral_code = $2 WHERE inquiry_id = $1 AND referral_code IS NULL AND NOT EXISTS (SELECT 1 FROM jp_orgs WHERE referral_code = $2) RETURNING referral_code`, [agentId, candidate]);
    if (rows.length) return candidate;
  }
  return null;
}

/**
 * A written arrangement (Samuel's approval and the signed document's reference are required): a platform fee the
 * business pays Kuchimoto LLC, or a referral share Kuchimoto LLC pays a partner. Returns an error or null.
 */
export async function addArrangement(a: { party: string; kind: string; rateBp: number | null; fixedYen: number | null; scope: string; writtenRef: string; signedOn: string; approvedBy: string }): Promise<string | null> {
  const party = await inquiryById(a.party);
  if (!party) return "No such party.";
  if (a.kind === "platform_fee" && party.kind !== "jp_contractor") return "A platform fee is agreed with a business (jp_contractor).";
  if (a.kind === "referral_share" && party.kind !== "jp_agent") return "A referral share is agreed with a partner (jp_agent).";
  if (a.kind === "referral_share" && party.stage !== "active") return "The partner must be Active (written partner agreement checked) first.";
  if ((a.rateBp === null) === (a.fixedYen === null)) return "Give either a rate or a fixed amount.";
  if (a.rateBp !== null && !(a.rateBp > 0 && a.rateBp <= 3000)) return "A rate is between 0.01% and 30%.";
  if (a.writtenRef.trim().length < 4 || a.approvedBy.trim().length < 2 || a.scope.trim().length < 8) return "Name the signed document, its scope and who approved it.";
  await query(
    `INSERT INTO jp_arrangements (id, party, kind, rate_bp, fixed_yen, scope, written_ref, signed_on, approved_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [newId(), a.party, a.kind, a.rateBp, a.fixedYen, a.scope.trim(), a.writtenRef.trim(), a.signedOn, a.approvedBy.trim()],
  );
  await addEvent(a.party, { kind: "note", text: `Written arrangement recorded: ${a.kind}, ${a.rateBp !== null ? `${a.rateBp / 100}%` : yen(a.fixedYen)}; ${a.writtenRef} signed ${a.signedOn}; approved by ${a.approvedBy}.` });
  return null;
}

/** Kuchimoto LLC's own fee invoice, from an accrued record. Only when feeInvoicing() is on (approval, remittance, tax mode). */
export async function issueFeeInvoice(recordId: string): Promise<string | null> {
  const gate = feeInvoicing();
  if (!gate.on) return `Fee invoicing is off: set ${gate.missing.join(", ")}.`;
  const [r] = await query<FeeRecord & { title: string }>(
    `SELECT r.*, o.title FROM jp_fee_records r JOIN jp_agreements a ON a.id = r.agreement_id JOIN jp_offers f ON f.id = a.offer_id JOIN jp_opportunities o ON o.inquiry_id = f.opportunity_id WHERE r.id = $1`,
    [recordId],
  );
  if (!r || r.kind !== "platform_fee" || r.status !== "accrued") return "Only an accrued platform fee can be invoiced.";
  const reverse = process.env.JP_FEE_TAX_MODE === "reverse_charge";
  const t = totals([{ name: `プラットフォーム利用料（${r.title}）`, qty: 1, unit: "式", price: Number(r.amount) }], reverse ? 0 : 10);
  const number = docNumber("KL");
  const id = newId();
  let reference = "";
  for (let i = 0; i < 8 && !reference; i++) {
    const candidate = paymentReference();
    if (!(await query(`SELECT 1 FROM jp_invoices WHERE payment_reference = $1`, [candidate])).length) reference = candidate;
  }
  await query(
    `INSERT INTO jp_invoices (id, number, kind, agreement_id, issuer, recipient, issue_date, due_date, items, subtotal, tax, total, tax_rate, tax_note, remittance, invoice_reg_no, payment_reference)
     VALUES ($1, $2, 'platform_fee', $3, 'kuchimoto', $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
    [
      id,
      number,
      r.agreement_id,
      r.party,
      jstToday(),
      addDays(jstToday(), 30),
      JSON.stringify(t.lines),
      t.subtotal,
      t.tax,
      t.total,
      t.taxRate,
      // REVIEW (tax adviser): the platform fee as 事業者向け電気通信利用役務の提供 under a written, business-only arrangement.
      reverse ? "本取引は、事業者向け電気通信利用役務の提供に該当し、リバースチャージ方式の対象となります。消費税は貴社にて申告・納付ください。" : "",
      process.env.JP_KUCHIMOTO_REMITTANCE ?? "",
      process.env.JP_KUCHIMOTO_INVOICE_REG ?? "",
      reference,
    ],
  );
  await query(`UPDATE jp_fee_records SET status = 'invoiced', invoice_id = $2 WHERE id = $1`, [recordId, id]);
  const party = await inquiryById(r.party);
  if (party) {
    await notify({ email: party.email }, `ご請求書の発行（${number}）`, [
      `${party.company} ご担当者様`,
      "",
      `書面でお取り決めしたプラットフォーム利用料の請求書（${number}、${yen(t.total)}）を発行いたしました。`,
      "請求書の表示・印刷は、ダッシュボードから行えます。",
      dashboardLink(party.token!),
    ]);
  }
  return null;
}

/** A fee record or a Kuchimoto invoice marked paid by the admin (money Kuchimoto received or paid out). */
export async function adminMarkFee(recordId: string, status: "paid" | "void"): Promise<void> {
  const [r] = await query<FeeRecord>(`UPDATE jp_fee_records SET status = $2 WHERE id = $1 RETURNING *`, [recordId, status]);
  if (r?.invoice_id) await query(`UPDATE jp_invoices SET status = $2, paid_at = CASE WHEN $2 = 'paid' THEN now() ELSE paid_at END, confirmed_by = 'admin' WHERE id = $1`, [r.invoice_id, status]);
}

/** An admin message on a thread (visible to both sides), for help or moderation. */
export async function adminMessage(offerId: string, text: string): Promise<void> {
  if (text.trim().length < 2) return;
  await query(`INSERT INTO jp_messages (id, offer_id, author, text) VALUES ($1, $2, 'admin', $3)`, [newId(), offerId, text.trim().slice(0, 4000)]);
}

// ------------------------------------------------------------------ admin overview

export async function adminOverview() {
  const [projects, orgs, offers, quotes, agreements, invoices, arrangements, fees, messages] = await Promise.all([
    query<Inquiry & { opp: Opportunity }>(`SELECT i.*, row_to_json(o) AS opp FROM inquiries i JOIN jp_opportunities o ON o.inquiry_id = i.id ORDER BY i.created_at DESC LIMIT 200`),
    query<Inquiry & { org: Org; files: { id: string; name: string; size: number }[] }>(
      `SELECT i.*, row_to_json(o) AS org, COALESCE((SELECT json_agg(json_build_object('id', f.id, 'name', f.name, 'size', f.size)) FROM inquiry_files f WHERE f.inquiry_id = i.id), '[]') AS files
       FROM inquiries i JOIN jp_orgs o ON o.inquiry_id = i.id ORDER BY i.created_at DESC LIMIT 300`,
    ),
    query<Offer & { company: string }>(`SELECT f.*, i.company FROM jp_offers f JOIN inquiries i ON i.id = f.contractor_id ORDER BY f.created_at`),
    query<Quote & { opportunity_id: string; contractor_id: string }>(`SELECT q.*, to_char(q.valid_until, 'YYYY-MM-DD') AS valid_until, f.opportunity_id, f.contractor_id FROM jp_quotes q JOIN jp_offers f ON f.id = q.offer_id ORDER BY q.created_at`),
    query<Agreement & { opportunity_id: string }>(`SELECT a.*, f.opportunity_id FROM jp_agreements a JOIN jp_offers f ON f.id = a.offer_id ORDER BY a.created_at DESC`),
    query<Invoice>(`SELECT *, to_char(issue_date, 'YYYY-MM-DD') AS issue_date, to_char(due_date, 'YYYY-MM-DD') AS due_date FROM jp_invoices ORDER BY created_at DESC LIMIT 200`),
    query<Arrangement & { company: string }>(`SELECT a.*, to_char(a.signed_on, 'YYYY-MM-DD') AS signed_on, i.company FROM jp_arrangements a JOIN inquiries i ON i.id = a.party ORDER BY a.created_at DESC`),
    query<FeeRecord & { company: string }>(`SELECT r.*, i.company FROM jp_fee_records r JOIN inquiries i ON i.id = r.party ORDER BY r.created_at DESC`),
    query<Message & { opportunity_id: string }>(`SELECT m.*, f.opportunity_id FROM jp_messages m JOIN jp_offers f ON f.id = m.offer_id ORDER BY m.at`),
  ]);
  return { projects, orgs, offers, quotes, agreements, invoices, arrangements, fees, messages };
}

/** For the admin page: one line on why each business can or cannot receive a given project. */
export const fitLine = (c: ContractorFacts, o: Opportunity) => {
  const e = eligibility(c, oppFacts(o));
  return e.ok ? `Eligible (${e.score}): ${e.reasons.join("; ")}` : `Not eligible: ${e.missing.join("; ")}`;
};


// ------------------------------------------------------------------ the public project board (/ja/projects)

export type PublicProject = { id: string; title: string; capabilities: string[]; prefecture: string; site_type: string; timing: string; size_band: string; opened_at: Date };

/**
 * Open projects whose client ticked "公開案件一覧に掲載してよい", reviewed by a person (Open), without the client's
 * name, the municipality, the budget or the description. Empty when there are none: nothing is ever invented to fill it.
 */
export async function publicProjects(): Promise<PublicProject[]> {
  if (!jpMatchingOn()) return [];
  return query<PublicProject>(
    `SELECT i.id, o.title, o.capabilities, o.prefecture, o.site_type, o.timing, o.size_band, o.opened_at
     FROM jp_opportunities o JOIN inquiries i ON i.id = o.inquiry_id
     WHERE i.kind = 'jp_project' AND i.stage = 'open' AND o.public_listing AND o.opened_at IS NOT NULL
     ORDER BY o.opened_at DESC LIMIT 60`,
  );
}

// ------------------------------------------------------------------ printable documents (見積書, 請求書, 合意内容)

export type DocParty = { company: string; address: string; phone: string; email: string; corporate_number: string; invoice_reg_no: string; person: string };
export type JpDocument =
  | { type: "quote"; quote: Quote; title: string; from: DocParty; to: DocParty }
  | { type: "invoice"; invoice: Invoice; title: string; from: DocParty; to: DocParty }
  | { type: "agreement"; agreement: Agreement };

async function partyOf(inquiryId: string): Promise<DocParty> {
  const inq = await inquiryById(inquiryId);
  const org = inq ? await orgById(inq.id) : null;
  return {
    company: inq?.company ?? "",
    address: org ? orgAddress(org) : (inq?.data["所在地"] ?? inq?.place ?? ""),
    phone: inq?.phone ?? "",
    email: inq?.email ?? "",
    corporate_number: org?.corporate_number ?? inq?.data["法人番号"] ?? "",
    invoice_reg_no: org?.invoice_reg_no ?? "",
    person: inq?.name ?? "",
  };
}

/** Kuchimoto LLC, for its own fee invoices. Its registration number is printed only when JP_KUCHIMOTO_INVOICE_REG is set. */
const KUCHIMOTO: DocParty = {
  company: "Kuchimoto LLC（一対ワークス運営会社）",
  address: "30 N Gould St, Ste R, Sheridan, WY 82801, USA",
  phone: "",
  email: EMAIL,
  corporate_number: "",
  invoice_reg_no: process.env.JP_KUCHIMOTO_INVOICE_REG ?? "",
  person: "",
};

/**
 * A quote, invoice or agreement record, only for a party to it: the business on the offer, the client of the project
 * (once the business is interested), the issuer or the recipient of an invoice. Null for anyone else.
 */
export async function documentFor(inq: Inquiry, id: string): Promise<JpDocument | null> {
  const [q] = await query<Quote & { contractor_id: string; opportunity_id: string; status_offer: string }>(
    `SELECT q.*, to_char(q.valid_until, 'YYYY-MM-DD') AS valid_until, f.contractor_id, f.opportunity_id, f.status AS status_offer FROM jp_quotes q JOIN jp_offers f ON f.id = q.offer_id WHERE q.id = $1`,
    [id],
  );
  if (q) {
    if (q.contractor_id !== inq.id && q.opportunity_id !== inq.id) return null;
    const opp = await opportunityById(q.opportunity_id);
    // Contact details (person, phone, email) only once the order is confirmed, as the dashboards promise.
    const agreed = (await query(`SELECT 1 FROM jp_agreements WHERE offer_id = $1 AND status IN ('agreed', 'completed')`, [q.offer_id])).length > 0;
    const hide = (p: DocParty): DocParty => (agreed ? p : { ...p, person: "", phone: "", email: "" });
    return { type: "quote", quote: q, title: opp?.title ?? "", from: hide(await partyOf(q.contractor_id)), to: hide(await partyOf(q.opportunity_id)) };
  }
  const [v] = await query<Invoice>(`SELECT *, to_char(issue_date, 'YYYY-MM-DD') AS issue_date, to_char(due_date, 'YYYY-MM-DD') AS due_date FROM jp_invoices WHERE id = $1`, [id]);
  if (v) {
    if (v.issuer !== inq.id && v.recipient !== inq.id) return null;
    const [a] = v.agreement_id ? await query<Agreement>(`SELECT * FROM jp_agreements WHERE id = $1`, [v.agreement_id]) : [];
    return { type: "invoice", invoice: v, title: a?.terms.opportunity.title ?? "", from: v.issuer === "kuchimoto" ? KUCHIMOTO : await partyOf(v.issuer), to: await partyOf(v.recipient) };
  }
  const [a] = await query<Agreement & { contractor_id: string; opportunity_id: string }>(
    `SELECT a.*, f.contractor_id, f.opportunity_id FROM jp_agreements a JOIN jp_offers f ON f.id = a.offer_id WHERE a.id = $1`,
    [id],
  );
  if (a && (a.contractor_id === inq.id || a.opportunity_id === inq.id)) {
    if (["agreed", "completed"].includes(a.status)) return { type: "agreement", agreement: a };
    // Before the business confirms, the record shows no phone or email of either side.
    const hide = <T extends { email?: string; phone?: string }>(p: T): T => ({ ...p, email: "", phone: "" });
    return { type: "agreement", agreement: { ...a, terms: { ...a.terms, client: hide(a.terms.client), contractor: hide(a.terms.contractor) } } };
  }
  return null;
}
