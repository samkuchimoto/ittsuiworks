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
  /**
   * One problem, one solution (Samuel, 30 Nov 2026: "simplify means one problem one solution, easy to use"; the problem
   * is Japan's shortage: companies cannot find workers). The answer the platform can lawfully give: a verified contractor
   * company that has the people (請負・業務委託), never dispatch or placement.
   */
  hero: {
    badge: "全国47都道府県・ご相談無料",
    title: ["人手が足りない現場に、", "確認済みの協力会社を。"],
    lead: `電気・空調・データセンター・ロボット設備の工事・保守で、人手が足りないときに。許可と保険を確認した協力会社を、ご相談内容の確認から${JP_FEES.introDays}営業日以内にご紹介します。`,
    cta: "無料で相談する",
    register: "協力会社として登録する",
  },
  /**
   * The problem, from published data (checked 30 Nov 2026 on the publications themselves): JILPT's FY2025 job-offers
   * ratio by occupation (from MHLW 一般職業紹介状況), and Teikoku Databank's labour-shortage bankruptcies (2025, released
   * 8 Jan 2026) and its October 2025 survey (released 17 Nov 2025). Update the figures when newer ones are published.
   */
  problem: {
    label: "解決する課題",
    title: "人手不足は、御社だけの課題ではありません。",
    items: [
      { value: "5.02", unit: "倍", label: "建設・採掘の職業の有効求人倍率", text: "求職者1人に、およそ5件の求人。職業全体では1.10倍です（2025年度）。", source: "出典：労働政策研究・研修機構（厚生労働省「一般職業紹介状況」より）", href: "https://www.jil.go.jp/kokunai/blt/backnumber/2026/07/toukei_01.html" },
      { value: "427", unit: "件", label: "人手不足による倒産", text: "2025年、3年連続で過去最多。うち建設業は113件で、初めて100件を超えました。", source: "出典：帝国データバンク（2026年1月8日公表）", href: "" },
      { value: "51.6", unit: "%", label: "正社員が不足している企業", text: "2025年10月時点。4年連続で半数を超えています。", source: "出典：帝国データバンク「人手不足に対する企業の動向調査（2025年10月）」", href: "" },
    ],
    answer: "人を集めるのではなく、人員を擁する協力会社とおつなぎする。それが一対ワークスの答えです。",
  },
  /**
   * Trust without a track record or an office in Japan (30 Nov 2026): three reasons, each one a rule the site keeps,
   * so a first-time client risks nothing by asking.
   */
  trust: {
    title: "はじめてのご相談でも、安心していただける理由",
    items: [
      { title: "発注企業の費用は0円", text: "ご相談、協力会社のご紹介、見積の受け取りまで、料金はかかりません。" },
      { title: "代金をお預かりしません", text: "見積・契約・お支払いは、協力会社と直接。当社がお金をお預かりすることはありません。" },
      { title: "ご紹介の前に確認します", text: "法人番号、建設業許可、電気工事業の登録、保険を、担当者が公的な登録簿などで確認します。" },
    ],
  },
  /** The printable introduction (資料, masouken.com's 資料ダウンロード): two A4 sheets with QR codes, for introductions in person. */
  document: {
    label: "資料ダウンロード",
    title: "ご紹介資料",
    edition: "2026年12月版",
    print: "印刷・PDFで保存",
    back: "トップページへ戻る",
    client: "発注企業の皆さまへ",
    business: "協力会社・紹介パートナーの皆さまへ",
    consultQr: "ご相談（無料）はこちら",
    contractorQr: "協力会社のご登録はこちら",
    partnerQr: "紹介パートナーのお申し込みはこちら",
    contractor: {
      title: "協力会社として登録する",
      points: [`登録料・月額費用は0円`, `料金は、ご紹介先からご入金があったときだけ、入金額（消費税抜き）の${JP_FEES.rate}%`, `ご紹介の日から${JP_FEES.months}か月以内のご契約が対象`, "見積・契約・ご請求は、発注企業と直接"],
    },
    partner: {
      title: "紹介パートナーになる",
      points: [`ご紹介いただいたお取引で当社が受け取った料金の${JP_FEES.partnerShare}%をお支払い`, "担当範囲と報酬は、パートナー契約書で取り決め", "紹介した案件と会社の進捗は、ダッシュボードで確認"],
    },
    company: "運営会社",
  },
  steps: {
    label: "ご利用の流れ",
    title: "ご相談から、ご紹介まで。",
    items: [
      { title: "ご相談", tag: "無料", text: "必要な作業と現場の都道府県を、フォームでお送りください。図面やご予算は後からで構いません。" },
      { title: "絞り込み", tag: "全国から", text: "ご登録いただいた全国の協力会社から、分野・対応地域・許可の条件に合う会社をシステムが選び出します。" },
      { title: "ご紹介", tag: `${JP_FEES.introDays}営業日以内`, text: "担当者が許可・登録・保険を公的な登録簿などで確認してからご紹介します。合う会社がない場合も、同じ期限までにお伝えします。" },
    ],
    // Shown only while the AI runs in the background (JP_AI on): never claim what is switched off.
    ai: "ご相談の内容は、AIがその場で整理します（必要な分野、足りない情報、ご確認いただきたい点）。判断とご紹介は、必ず担当者が行います。",
    contract: "見積と契約は協力会社と直接。工事代金も、協力会社へ直接お支払いいただきます。",
    more: "取引の流れと条件を詳しく見る",
  },
  figures: {
    items: [
      { label: "ご相談からご紹介まで", value: "0", unit: "円", note: "※1" },
      { label: "ご紹介可否のご連絡まで", value: `${JP_FEES.introDays}`, unit: "営業日以内", note: "※2" },
      { label: "協力会社の利用料", pre: "入金額の", value: `${JP_FEES.rate}`, unit: "%", note: "※3" },
    ] satisfies Figure[],
    notes: [
      "※1 発注企業さまの場合、ご相談、協力会社のご紹介、見積の受け取りは無料です。",
      "※2 ご相談内容の確認日から起算します。条件に合う会社がない場合も、同じ期限までにその旨をお伝えします。",
      `※3 当社がご紹介した発注企業からの入金額（消費税抜き）に対して、入金があったときだけ発生します。ご紹介の日から${JP_FEES.months}か月以内のご契約が対象です。入金がなければ0円です。`,
    ],
  },
  feeFlow: {
    title: "協力会社の利用料は、発注企業から入金があったときだけ。",
    intro: "登録から受注まで、料金は一切かかりません。",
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
    title: "法人向けご相談窓口",
    sub: "相談無料・秘密保持契約にも対応",
    cta: "無料で相談する",
    href: "/ja/consult",
    second: "協力会社登録",
    secondHref: "/ja/contractors",
    close: "閉じる",
    label: "ご相談の窓口",
  },
  notice: { more: "詳しく見る" },
  /**
   * The home page in a fifth of the words (Samuel, 1 Dec 2026: "reduce the text ... by 5 in japanese"). What a buyer
   * needs in ten seconds stays; the FAQ, the full company table and the fee details moved to /ja/faq and /ja/process,
   * one click away. The printed 資料 (/ja/document) keeps the longer texts above.
   */
  home: {
    lead: `許可と保険を確認した協力会社を、ご相談内容の確認から${JP_FEES.introDays}営業日以内にご紹介します。`,
    note: `※ ご紹介から${JP_FEES.months}か月以内のご契約の入金額（税抜）が対象です。`,
    notice: "ご相談とご登録を受け付けています。担当者が3営業日以内を目安にご連絡します。オンラインでの見積・請求は準備中です。",
    problemTitle: "人手不足は、御社だけの課題ではありません。",
    sources: ["出典：JILPT（2025年度）", "出典：帝国データバンク（2025年）", "出典：帝国データバンク（2025年10月）"],
    steps: ["必要な作業と都道府県をお送りください。", "条件に合う協力会社を、全国から選びます。", "担当者が許可・保険を確認してご紹介します。"],
    contract: "見積・契約・お支払いは、協力会社と直接です。",
    fee: `発注企業は0円。協力会社は、ご紹介先から入金があったときだけ、入金額の${JP_FEES.rate}%。`,
    faq: "よくあるご質問・会社概要",
    // Samuel, 3 Dec 2026: the problem in place of the three figures.
    problem: {
      title: "フィジカルAIも、つくるのは人の手です。",
      text: "データセンター、冷却、電力、ロボット。工事を進めるのは、電気・空調・制御の技術者です。その人手をそろえることが、私たちの取り組む課題です。",
    },
    companyKeys: ["運営会社", "代表者", "所在地", "日本国内の拠点", "お問い合わせ"],
  },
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
  /**
   * The home page in a seventh of the words (Samuel, 1 Dec 2026: "reduce the text by 7 in the english"). The title and
   * the mission are his and stay word for word; the FAQ and the company table moved to /faq, the fees to /deal.
   */
  home: {
    lead: "We find, check and connect the technicians and licensed contractors for the work that remains human.",
    note: "US hires only, under a written recruiting agreement. Replacement if the hire leaves within 90 days, when the invoice was paid within 15 days (not for layoffs or a changed role).",
    tools: [
      { icon: "hire", label: "Request Technicians", sub: "Direct hires, US", href: "/request" },
      { icon: "project", label: "Submit a Project", sub: "Licensed trade partners", href: "/post-project" },
      { icon: "deal", label: "See the Deal", sub: "Fees and terms", href: "/deal" },
      { icon: "human", label: "What Remains Human", sub: "Tasks by trade", href: "/human" },
    ],
    stepsLabel: "How it works",
    stepsTitle: "Three steps.",
    steps: [
      { title: "Send a role or a project", text: "No charge." },
      { title: "We find and check", text: "Technicians, or licensed and insured partners." },
      { title: "You meet and decide", text: "Pay only on results." },
    ],
    projects: "Projects: you contract and pay the trade partner directly.",
    deal: "See the full deal",
    faq: "Questions and company",
    join: "Apply as a technician or trade partner",
    // Samuel, 3 Dec 2026: the problem in place of the three price figures, which "don't close the deal".
    problem: {
      title: "Physical AI is built by hands.",
      text: "Data centers, cooling, power and robots need electricians, HVAC and controls technicians to get the work done. Getting those people on site is the problem we solve.",
      cta: "Tell us the work",
    },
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
