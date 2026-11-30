import { JP_FEES } from "@/content/jp-platform";

/**
 * The home page pieces taken from the reference sites (Samuel, 30 Nov 2026: "review and update the Japanese version
 * UI and UX based on masouken.com and toyota.jp, the English version on masouken.com/en and toyota.com"):
 * - key figures under the hero, with numbered notes (masouken.com),
 * - a fee flow that marks each step 0 and puts the fee on the last one (masouken.com, 流れ with 無料 badges),
 * - a "when you pay" table (masouken.com/en, fee structure table),
 * - four task shortcuts (toyota.com, Shopping tools),
 * - a consult button that stays on screen (masouken.com and toyota.jp).
 * Every figure is a term the site already promises (jp-platform.ts JP_FEES, en.ts fees, deal.ts). No figure we cannot keep.
 */
export type Figure = { label: string; pre?: string; value: string; unit: string; note: string };

export const UI_JA = {
  figures: {
    items: [
      { label: "ご相談からご紹介まで", value: "0", unit: "円", note: "※1" },
      { label: "ご紹介のご回答まで", value: `${JP_FEES.introDays}`, unit: "営業日以内", note: "※2" },
      { label: "協力会社の料金", pre: "入金額の", value: `${JP_FEES.rate}`, unit: "%", note: "※3" },
    ] satisfies Figure[],
    notes: [
      "※1 発注企業の方。ご相談、協力会社のご紹介、見積の受け取りは無料です。",
      "※2 ご相談内容の確認から。条件に合う会社がない場合も、同じ期限までにその旨をお伝えします。",
      `※3 当社がご紹介した発注企業からご入金があったときだけ（消費税抜き）。ご紹介の日から${JP_FEES.months}か月以内のご契約が対象です。ご入金がなければ0円です。`,
    ],
  },
  feeFlow: {
    title: "協力会社の料金は、ご入金があったときだけ。",
    intro: "登録から受注まで、料金は一切かかりません。料金がかかるのは、ご紹介先からご入金があったときだけです。",
    steps: [
      { title: "協力会社登録", fee: "登録料", value: "0円" },
      { title: "許可・登録の確認", fee: "月額費用", value: "0円" },
      { title: "案件のご紹介", fee: "紹介料", value: "0円" },
      { title: "見積・受注", fee: "手数料", value: "0円" },
      { title: "施工・ご入金", fee: "成果報酬", value: `${JP_FEES.rate}%` },
    ],
    client: "発注企業のご利用は、ご相談からご紹介まですべて0円です。",
  },
  float: {
    title: "法人の案件のご相談窓口",
    sub: "相談無料・秘密保持契約にも対応",
    cta: "ご相談はこちら",
    href: "/ja/consult",
    second: "協力会社登録",
    secondHref: "/ja/contractors",
    close: "閉じる",
    label: "ご相談の窓口",
  },
  notice: { more: "詳しく見る" },
} as const;

export const UI_EN = {
  figures: {
    items: [
      { label: "Until your hire starts", pre: "", value: "$0", unit: "", note: "*1" },
      { label: "Placement fee, per hire", value: "25", unit: "%", note: "*2" },
      { label: "Free replacement window", value: "90", unit: "days", note: "*3" },
    ] satisfies Figure[],
    notes: [
      "*1 Sending a role, sourcing, screening and interviews have no charge. Submitting a commercial project has no charge.",
      "*2 Of first-year base pay, payable only when you hire a candidate we introduce, under a written recruiting agreement. US hires only.",
      "*3 If the hire leaves within 90 days of starting, when the invoice was paid within 15 days (not for layoffs or a changed role).",
    ],
  },
  tools: [
    { icon: "hire", label: "Request Technicians", sub: "Direct hires for HVAC, electrical, data center and marine", href: "/request" },
    { icon: "project", label: "Submit a Project", sub: "Licensed trade partners for commercial work", href: "/post-project" },
    { icon: "deal", label: "See the Deal", sub: "Fees, terms and when you pay", href: "/deal" },
    { icon: "human", label: "What Remains Human", sub: "Check the tasks of any trade", href: "/human" },
  ],
  feeTable: {
    title: "When you pay",
    cols: ["Employers hiring technicians", "Owners and GCs with a project", "Trade partners"],
    rows: [
      { label: "Sign-up, request or application", cells: ["No fee", "No fee", "No fee"] },
      { label: "Sourcing, screening and introductions", cells: ["No fee", "No fee", "No fee"] },
      { label: "Retainer or monthly fee", cells: ["None", "None", "None"] },
      { label: "Fee on results", cells: ["25% of first-year base pay, when the hire starts", "None: you contract and pay the trade partner directly", "8% to 12% of paid project milestones"], result: true },
    ],
    note: "Technicians: no fee to join or apply. Every fee is agreed in writing before the first introduction.",
  },
  float: {
    title: "Need technicians?",
    sub: "No charge until a hire starts",
    cta: "Request Technicians",
    href: "/request",
    second: "Submit a Project",
    secondHref: "/post-project",
    close: "Close",
    label: "Request technicians",
  },
} as const;
