/**
 * The deterministic rules of the Japan platform (28 Nov 2026): validation, compliance flags, eligibility, ranking,
 * money. Pure functions, no database and no AI, so every permission, price and financial figure is reproducible and
 * testable. AI (lib/jp/ai.ts) may suggest; these rules decide.
 */
import { CAPABILITIES, LICENCES, NATIONWIDE, TAX_RATE, isCapability, prefName, regionOf, type Capability, type LicenceKey, type SizeBand } from "./data";

// ------------------------------------------------------------------ identifiers

/**
 * 法人番号 (corporate number): 13 digits, the first a check digit over the other 12 (国税庁の定める計算方法):
 * check = 9 - (Σ Pn × Qn mod 9), Pn the n-th digit counted from the right of the 12, Qn = 1 for odd n, 2 for even n.
 */
export function validCorporateNumber(value: string): boolean {
  if (!/^\d{13}$/.test(value)) return false;
  const base = value.slice(1);
  let sum = 0;
  for (let n = 1; n <= 12; n++) sum += Number(base[12 - n]) * (n % 2 === 1 ? 1 : 2);
  return Number(value[0]) === 9 - (sum % 9);
}

/** 適格請求書発行事業者の登録番号: "T" and 13 digits. A corporation's is T + its 法人番号, so that one is checked too. */
export function validInvoiceNumber(value: string): boolean {
  return /^T\d{13}$/.test(value);
}

/** Digits only, full-width digits and hyphens accepted ("０３－１２３４－５６７８"). */
export const halfWidth = (v: string) => v.replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0)).replace(/[－ー―‐ｰ]/g, "-");

/** A Japanese telephone number (10 or 11 digits starting with 0, or +81), returned as typed in half-width. Null when not one. */
export function jpPhone(value: string): string | null {
  const v = halfWidth(value).replace(/[\s()]/g, "");
  const digits = v.replace(/^\+81-?/, "0").replace(/-/g, "");
  return /^0\d{9,10}$/.test(digits) ? v : null;
}

/** A web address inside a name or title (http:, https:, www.), full-width forms included. */
export const hasLink = (value: string): boolean => /https?[:：]|www[.．]/i.test(halfWidth(value));

/** A phone number outside Japan, written from its country code (+1 307 555 0100): 7 to 15 digits. */
export function intlPhone(value: string): string | null {
  // Full-width ＋, hyphens and brackets typed with a Japanese keyboard count as their ASCII forms.
  const v = halfWidth(value).replace(/＋/g, "+").replace(/[－‐ー]/g, "-").replace(/（/g, "(").replace(/）/g, ")").trim().replace(/\s+/g, " ");
  const digits = v.replace(/[\s().-]/g, "");
  return /^\+[1-9]\d{6,14}$/.test(digits) ? v : null;
}

export function postalCode(value: string): string | null {
  const v = halfWidth(value).replace(/[\s〒]/g, "");
  return /^\d{3}-?\d{4}$/.test(v) ? `${v.replace("-", "").slice(0, 3)}-${v.replace("-", "").slice(3)}` : null;
}

// ------------------------------------------------------------------ inquiry analysis (rules, always on, free)

/** Words that describe supplying people rather than completed work. Any match puts the inquiry under review. */
const LABOUR_WORDS = [/派遣/, /人工(?:出し|貸し|での|単価)?/, /常駐/, /応援(?:要員|人員|者)/, /人手(?:が|を)?(?:足り|不足|補充)/, /人員(?:の|を)?(?:確保|補充|手配|派遣)/, /作業員[^。]{0,8}(?:名|人)[^。]{0,8}(?:手配|お願い|派遣|送って)/, /時給|日当|日給/, /労働者/, /指揮命令/];
export function labourSupplyWording(text: string): string[] {
  return LABOUR_WORDS.filter((re) => re.test(text)).map((re) => text.match(re)?.[0] ?? "");
}

/** Keywords that point to a capability, to suggest it when the client did not choose it. */
const CAP_WORDS: [Capability, RegExp][] = [
  ["electrical", /受変電|キュービクル|高圧|低圧|分電盤|幹線|動力|照明|電気工事|配線|発電機|太陽光|蓄電/],
  ["hvac", /空調|エアコン|チラー|冷凍|冷却|冷媒|フロン|パッケージ|ＧＨＰ|GHP|EHP|VRF|ビル用マルチ|換気/],
  ["plumbing", /給排水|衛生|配管|ポンプ|給湯|消火配管/],
  ["datacenter", /データセンター|サーバールーム|サーバ室|UPS|ラック|ホットアイル|液冷|DC/],
  ["telecom", /通信|LAN|ネットワーク|光ファイバ|弱電/],
  ["plant", /プラント|生産設備|機械据付|据え付け|据付|コンベア|クレーン|ボイラ/],
  ["marine", /船舶|船|舶用|造船|艤装|機関室|ドック/],
  ["building", /建築|改修|内装|リフォーム|解体|躯体|防水|塗装/],
  ["maintenance", /保守|点検|メンテナンス|定期|修理|故障/],
  ["engineering", /設計|図面|エンジニアリング|施工管理|監理|技術支援|コンサル/],
];
export function suggestCapabilities(text: string): Capability[] {
  return CAP_WORDS.filter(([, re]) => re.test(text)).map(([cap]) => cap);
}

export type InquiryFacts = {
  description: string;
  capabilities: string[];
  contractForm: string;
  timing: string;
  size: string;
  siteType: string;
  files: number;
  refrigerant: string;
};

/** What a person should ask the client before matching, as questions ready to send (Japanese). */
export function missingInformation(f: InquiryFacts): { key: string; question: string }[] {
  const out: { key: string; question: string }[] = [];
  if (f.description.length < 80) out.push({ key: "detail", question: "作業の範囲、対象の設備（メーカー・型式・台数・容量など）、現場の状況について、もう少し詳しくお教えいただけますか。" });
  if (!f.siteType || f.siteType === "other") out.push({ key: "site", question: "施設の種類（データセンター、工場、オフィスビルなど）と、稼働中の施設かどうかをお教えください。" });
  if (!f.timing || f.timing === "undecided") out.push({ key: "timing", question: "着工または対応のご希望時期は、おおよそいつ頃でしょうか。" });
  if (!f.size || f.size === "unknown") out.push({ key: "size", question: "概算のご予算規模（税込）が分かれば、500万円未満か以上かだけでもお教えください。必要な許可を確認するためです。" });
  if (f.capabilities.length === 0 || (f.capabilities.length === 1 && f.capabilities[0] === "other")) out.push({ key: "capability", question: "必要な工事・作業の分野（電気、空調、配管など）をお教えください。" });
  if (f.capabilities.includes("hvac") && (!f.refrigerant || f.refrigerant === "unknown")) out.push({ key: "refrigerant", question: "冷媒（フロン類）の充塡・回収を伴う作業でしょうか。" });
  if (f.files === 0) out.push({ key: "documents", question: "図面、仕様書、現場写真などがあれば、ご返信に添付してお送りください。" });
  return out;
}

/** Flags recorded on the inquiry. "staffing" and "labour_wording" block matching until a person clears them. */
export function inquiryFlags(f: InquiryFacts): string[] {
  const flags: string[] = [];
  if (f.contractForm === "staffing") flags.push("staffing");
  if (labourSupplyWording(f.description).length) flags.push("labour_wording");
  const suggested = suggestCapabilities(f.description).filter((c) => !f.capabilities.includes(c));
  if (suggested.length) flags.push(`suggest:${suggested.join(",")}`);
  return flags;
}

/** Free or carrier webmail (Japanese and global). Not refused: small firms use them; a person checks the company first. */
const WEBMAIL = /@(gmail.com|googlemail.com|yahoo.co.jp|ymail.ne.jp|yahoo.com|outlook.(com|jp)|hotmail.(com|co.jp)|live.(com|jp)|icloud.com|me.com|docomo.ne.jp|ezweb.ne.jp|au.com|softbank.ne.jp|i.softbank.jp|ymobile.ne.jp|rakuten.jp|nifty.com|biglobe.ne.jp|ocn.ne.jp|so-net.ne.jp|proton.me|protonmail.com)$/i;
export const isWebmail = (email: string) => WEBMAIL.test(email.trim());

// ------------------------------------------------------------------ licences and eligibility

/** The licences one capability needs on one opportunity. */
export function licencesFor(cap: Capability, opp: { size: string; refrigerant: string }): LicenceKey[] {
  const needs = new Set<LicenceKey>(CAPABILITIES[cap].needs);
  // 軽微な建設工事 (under 5 million yen, tax included) needs no 建設業許可; an unknown size is treated as needing it.
  if (opp.size === "under5m") needs.delete("construction");
  if (cap === "hvac" && opp.refrigerant === "yes") needs.add("fluorocarbon");
  return [...needs];
}

export const licenceCheckKey = (key: LicenceKey) => `lic_${key}`;

export type ContractorFacts = {
  id: string;
  stage: string;
  checks: Record<string, string>;
  capabilities: string[];
  coverage: string[];
  prefecture: string;
  accepting: boolean;
};
export type OpportunityFacts = { capabilities: string[]; prefecture: string; size: SizeBand | string; refrigerant: string };

export type Eligibility = { ok: boolean; score: number; matched: Capability[]; reasons: string[]; missing: string[] };

/**
 * Can this business receive this opportunity? Only a business at Verified (a person ticked its checks), accepting
 * work, covering the prefecture, with at least one asked-for capability whose licences a person has checked.
 * Reasons are written for the admin page and for the contractor's own dashboard.
 */
export function eligibility(c: ContractorFacts, o: OpportunityFacts): Eligibility {
  const reasons: string[] = [];
  const missing: string[] = [];
  if (c.stage !== "verified") missing.push("事業者の確認が完了していません");
  if (!c.accepting) missing.push("新規受付を停止中です");
  const covers = c.coverage.includes(NATIONWIDE) || c.coverage.includes(o.prefecture);
  if (!covers) missing.push(`${prefName(o.prefecture)}は対応地域外です`);
  const asked = o.capabilities.filter(isCapability);
  const overlap = asked.filter((cap) => c.capabilities.includes(cap));
  if (!overlap.length) missing.push("必要な分野に対応していません");
  const matched: Capability[] = [];
  for (const cap of overlap) {
    const lacking = licencesFor(cap, o).filter((l) => !c.checks[licenceCheckKey(l)]);
    if (lacking.length) missing.push(`${CAPABILITIES[cap].short}：${lacking.map((l) => LICENCES[l].label).join("、")}が未確認`);
    else matched.push(cap);
  }
  const ok = c.stage === "verified" && c.accepting && covers && matched.length > 0;
  let score = 0;
  if (ok) {
    score = matched.length * 10;
    reasons.push(`対応分野：${matched.map((m) => CAPABILITIES[m].short).join("、")}`);
    if (c.prefecture === o.prefecture) {
      score += 6;
      reasons.push(`本社が同じ${prefName(o.prefecture)}`);
    } else if (regionOf(c.prefecture) && regionOf(c.prefecture) === regionOf(o.prefecture)) {
      score += 3;
      reasons.push(`本社が同じ${regionOf(o.prefecture)}地方`);
    }
    if (!c.coverage.includes(NATIONWIDE)) score += 1;
  }
  return { ok, score, matched, reasons, missing };
}

/** Eligible businesses, best first (ties: the one offered least recently, then registration order by id). */
export function rank<T extends ContractorFacts>(contractors: T[], o: OpportunityFacts): (T & { fit: Eligibility })[] {
  return contractors
    .map((c) => ({ ...c, fit: eligibility(c, o) }))
    .sort((a, b) => Number(b.fit.ok) - Number(a.fit.ok) || b.fit.score - a.fit.score || a.id.localeCompare(b.id));
}

// ------------------------------------------------------------------ money (integer yen, server-side only)

export type LineItem = { name: string; qty: number; unit: string; price: number };
export type Totals = { lines: (LineItem & { amount: number })[]; subtotal: number; tax: number; total: number; taxRate: number };

/** Yen amounts: an integer from 0 to 100 billion. Quantities: up to 2 decimals. */
export const MAX_YEN = 100_000_000_000;
export function parseYen(value: string): number | null {
  const v = halfWidth(value).replace(/[,\s円¥￥]/g, "");
  if (!/^\d{1,12}$/.test(v)) return null;
  const n = Number(v);
  return n <= MAX_YEN ? n : null;
}
export function parseQty(value: string): number | null {
  const v = halfWidth(value).replace(/[,\s]/g, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(v)) return null;
  const n = Number(v);
  return n > 0 ? n : null;
}

/**
 * Line amounts rounded to the yen, tax computed once on the subtotal and rounded down (インボイス制度: one rounding per
 * rate per document; 切り捨て is the common choice. REVIEW with the tax adviser).
 */
export function totals(items: LineItem[], taxRate = TAX_RATE): Totals {
  const lines = items.map((i) => ({ ...i, amount: Math.round(i.qty * i.price) }));
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const tax = Math.floor((subtotal * taxRate) / 100);
  return { lines, subtotal, tax, total: subtotal + tax, taxRate };
}

/** "1,234,567円". */
export const yen = (n: number | string | null | undefined) => (n === null || n === undefined || n === "" ? "" : `${Number(n).toLocaleString("ja-JP")}円`);

/** A fee from a written arrangement: basis points of the agreed subtotal, or a fixed amount. Rounded down. */
export function feeAmount(basis: number, arrangement: { rate_bp: number | null; fixed_yen: number | string | null }): number {
  if (arrangement.fixed_yen !== null && arrangement.fixed_yen !== undefined) return Number(arrangement.fixed_yen);
  return Math.floor((basis * (arrangement.rate_bp ?? 0)) / 10_000);
}

// ------------------------------------------------------------------ dates in Japan Standard Time

const JST = "Asia/Tokyo";
/** "2026年11月28日". */
export const jpDate = (v: Date | string) => new Intl.DateTimeFormat("ja-JP", { year: "numeric", month: "long", day: "numeric", timeZone: JST }).format(new Date(v));
/** "2026年11月28日 14:05". */
export const jpDateTime = (v: Date | string) =>
  new Intl.DateTimeFormat("ja-JP", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: JST }).format(new Date(v));
/** Today in Japan, as YYYY-MM-DD. */
export const jstToday = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: JST, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
/** YYYY-MM-DD plus n days. */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
