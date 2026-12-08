/**
 * Ittsui Works as a computational modelling company for physical trade work (Samuel, 6 Dec 2026: "stick 100% to grok
 * recommendation"). The recommendation, in its own words: "Reorient Ittsui Works as the company that builds and verifies
 * computational models of physical trade work. Start with the task-duration/risk model and the data-collection
 * protocol." Recruitment and sourcing stay live but leave the front door (footer).
 * Short on purpose (Samuel, 1 Dec 2026: a tenth of the text; details behind a click).
 */
import type { Locale } from "@/lib/site";
import { RESEARCH } from "./research-site";

// English (7 Dec 2026 blueprint, Samuel: implement it): the HDPH-SE3 kernel at the front
// door, five links (Kernel | Playground | Notes | EU 2027 | Diligence). The task model moves to the footer as earlier
// work; the sourcing pages stay reachable by address but leave the menus. Japanese stays as it was.
const en = {
  meta: {
    title: "Ittsui Works | Energy-bounded control for contact-rich physical work",
    description:
      "HDPH-SE3: a control kernel built to keep a robot's energy within what it has stored, through contact, contact loss and unknown loads. Day-0 results in simulation, failures included. Hardware validation planned.",
  },
  positioning: "HDPH-SE3: energy-bounded control for robots doing contact-rich physical work.",
  // 8 Dec 2026 (his portfolio-audit PDF, "apply changes for ittsuiworks if relevant"): a second door for the people
  // side, so an employer short of technicians finds it from any page, phones included. The kernel tabs stay first.
  nav: [
    { label: "Kernel", href: "/" },
    { label: "Playground", href: "/playground" },
    { label: "Notes", href: "/notes/00-day0-audit" },
    { label: "EU 2027", href: "/eu-2027" },
    { label: "Diligence", href: "/diligence" },
    { label: "Technicians", href: "/request" },
  ],
  headerLinks: [
    { label: "Earlier work", href: "/model" },
    { label: "Company", href: "/faq#company" },
  ],
  cta: "Data room",
  ctaHref: "/diligence",
  secondary: { label: "Technical Note 00", href: "/notes/00-day0-audit" },
  hero: {
    kicker: "Physical AI is here. This is the human response.",
    title: ["Computational models", "of physical trade work."],
    lead: "Describe the work. See how long it takes, what it costs, where the risk sits and which hours stay human.",
    primary: "Run the model",
    secondary: "See the tests",
  },
  figuresLabel: "Verification v0.1, 6-7 Dec 2026",
  figures: [
    { value: "24.5%", label: "typical miss after 60 past jobs", note: "the noise floor is 24.3%" },
    { value: "51.6%", label: "typical miss of a static labour-unit table", note: "same jobs" },
    { value: "0 / 5", label: "tests passed on 151 real projects", note: "a standard method won" },
    { value: "6 / 17", label: "pre-registered tests passed", note: "11 failed, all shown" },
  ],
  figuresNote: "Simulated worlds and 151 real projects (OR&S DSLIB). No client record has been modelled yet.",
  doors: [
    { title: "Task model", text: "Days, hours, cost and risk as distributions.", href: "/model" },
    { title: "Tests", text: "Pass marks frozen before running. Failures stay.", href: "/tests" },
    { title: "Recording protocol", text: "How trade work is recorded for robots and AI.", href: "/protocol" },
    { title: "Capability map", text: "Which tasks stay human, with sources.", href: "/human" },
  ],
  sourcing: "Need technicians or a licensed contractor? Our sourcing service is still open.",
  sourcingHref: "/request",
  footerTagline: "HDPH-SE3, an energy-bounded control kernel for contact-rich physical work. Results published with their failures; simulation today, hardware next.",
  footerSourcing: [
    { label: "Request technicians", href: "/request" },
    { label: "Technician jobs", href: "/jobs" },
    { label: "The human response", href: "/physical-ai" },
    { label: "Contractors in Japan", href: "/japan" },
    { label: "Earlier work: task model", href: "/model" },
    { label: "Task model tests", href: "/tests" },
    { label: "Recording protocol", href: "/protocol" },
    { label: "Capability map", href: "/human" },
    { label: "FAQ and company", href: "/faq" },
  ],
};

const ja: typeof en = {
  meta: {
    title: "一対ワークス｜電気・空調・データセンター工事の計算モデル",
    description:
      "電気・空調・データセンター・船舶・ロボット保守の作業を入力すると、工期・工数・費用・リスクと、人に残る作業時間を分布で示します。検証は公開し、失敗した試験も載せています。",
  },
  positioning: "電気・空調・データセンター・船舶・ロボット保守の作業を計算するモデル",
  nav: [
    { label: "モデル", href: "/model" },
    { label: "検証", href: "/tests" },
    { label: "記録プロトコル", href: "/protocol" },
    { label: "人の力マップ", href: "/human" },
    { label: "レポート例", href: "/model/report" },
  ],
  headerLinks: [
    { label: "ご依頼", href: "/model#order" },
    { label: "会社概要", href: "/faq#company" },
  ],
  cta: "モデルを使う",
  ctaHref: "/model",
  // Japanese header (7 Dec 2026): the partner-company platform leads; research sits one click away.
  secondary: { label: "研究開発", href: "/notes/00-day0-audit" },
  hero: {
    kicker: "フィジカルAIの時代への、人の答え。",
    title: ["現場の仕事を、", "計算できるモデルに。"],
    lead: "作業を入力すると、工期・費用・リスクの所在と、人に残る作業時間がわかります。",
    primary: "モデルを使う",
    secondary: "検証を見る",
  },
  figuresLabel: "検証 v0.1（2026年12月6〜7日）",
  figures: [
    { value: "24.5%", label: "過去60件で学習した後の誤差（中央値）", note: "原理的な下限は24.3%" },
    { value: "51.6%", label: "固定の歩掛表の誤差（中央値）", note: "同じ案件で比較" },
    { value: "0 / 5", label: "実際の151件のプロジェクトでの試験に合格", note: "標準手法が上回りました" },
    { value: "6 / 17", label: "事前登録した試験に合格", note: "不合格の11件も公開" },
  ],
  figuresNote: "シミュレーション上の世界と、実際の151件のプロジェクト（OR&S DSLIB）での結果です。お客様の記録でのモデル化はまだありません。",
  doors: [
    { title: "作業モデル", text: "工期・工数・費用・リスクを分布で。", href: "/model" },
    { title: "検証", text: "合格基準は実行前に固定。不合格も残します。", href: "/tests" },
    { title: "記録プロトコル", text: "ロボットとAIのための作業記録の方法。", href: "/protocol" },
    { title: "人の力マップ", text: "人に残る作業を、出典つきで。", href: "/human" },
  ],
  sourcing: "協力会社のご紹介も、引き続きご相談いただけます。",
  sourcingHref: "/consult",
  footerTagline: "電気・空調・データセンター・船舶・ロボット保守の作業について、工期・費用・リスクと人に残る作業を計算するモデル（米国・日本）。",
  // The platform's own menu carries the partner-company pages; the footer keeps the research pages reachable.
  footerSourcing: [
    { label: "技術ノート00（研究開発）", href: "/notes/00-day0-audit" },
    { label: "作業モデル", href: "/model" },
    { label: "作業モデルの検証", href: "/tests" },
    { label: "記録プロトコル", href: "/protocol" },
    { label: "人の力マップ", href: "/human" },
    { label: "よくあるご質問・会社概要", href: "/faq" },
  ],
};

export const SITE_MODEL: Record<Locale, typeof en> = { en, ja } as Record<Locale, typeof en>;

/** The model page and tool. */
const toolEn = {
  metaTitle: "Task model | Ittsui Works",
  metaDescription: "Describe trade work and get days, paid hours, cost, risk and the hours that stay human as distributions. Runs in your browser; learns from your records.",
  label: "Task model v0.1",
  title: "Describe the work.",
  intro: "Pick an example or build your own. It runs in your browser: nothing is sent.",
  examples: "Examples",
  work: "The work",
  task: "Task",
  qty: "Quantity",
  add: "Add a task",
  remove: "Remove",
  crew: "People on site",
  experience: "Crew experience with these tasks",
  exp: { new: "New", some: "Some", expert: "Expert" },
  conditions: "Site",
  access: { ground: "Floor level", ladder: "Ladders", lift: "Lifts", confined: "Confined space" },
  congestion: { none: "No other trades", some: "Some other trades", heavy: "Crowded" },
  live: "Live facility",
  night: "Night shift",
  outdoor: "Outdoors",
  inspection: "Inspection",
  week: "Hours a week",
  rate: "Labour rate per hour (optional)",
  target: "Your deadline in working days (optional)",
  result: "Result",
  days: "working days",
  p50: "Half the time within",
  p80: "8 times in 10 within",
  range: "1 in 10 under, 1 in 10 over",
  hours: "Paid hours",
  cost: "Labour cost",
  table: "A static labour-unit table says",
  tableExceed: "of simulated jobs take longer.",
  target_: "Chance of missing your deadline",
  risk: "Where the risk is",
  riskNote: "share of the job's spread in days",
  who: "Who does the hours",
  status: { human: "Human", assisted: "Machine-assisted", candidate: "Machine candidate" },
  automate: "Automate first",
  warnings: {
    crew_below_safety_minimum: "Fewer people than a task needs for safety.",
    people_beyond_teams: "Some people cannot work in parallel on part of the job: paid, but at 30%.",
    uncalibrated_priors: "Starting values are our assumptions, not your records.",
  },
  learn: "Learn from your records",
  learnIntro: "Paste finished lines, one per row: task id, quantity, crew, experience, paid hours, job id.",
  learnExample: "Load simulated records",
  learnRun: "Learn",
  learnDone: "Learned from {n} records ({j} jobs).",
  calibrated: "calibrated on {n} records",
  learnBad: "No valid rows. Format: d-rack,20,4,some,140,job-1",
  correction: "Correction to the catalogue",
  download: "Download result (JSON)",
  copyApi: "Copy the API call",
  copied: "Copied",
  order: "Order the verified report",
  limitsTitle: "Limits",
  limits: [
    "Every starting number is our assumption (task catalogue v0.1), not a measurement. Your records replace them.",
    "Tested on simulated worlds and on 151 real projects (OR&S DSLIB), where a standard method, the calibrated index, beat it (see Tests). No client record has been modelled yet.",
    "Lines run one after another with the whole crew; real schedules overlap.",
    "Noise is lognormal and the same for every task size. On real projects 61% of activities finished exactly on time and short tasks overran most; this form overstated the expected work by about a fifth (tests R).",
    "Overtime factors (50 h x1.10, 60 h x1.20) have no verified published source.",
  ],
  sourcesTitle: "Our starting values against published data",
  apiTitle: "API",
  apiIntro: "Same model, same seed, same answer. Free at 30 calls an hour; keys for more on request.",
  orderTitle: "Order",
  offers: [
    { id: "report", title: "Model run + verification report", text: "Your scope, calibrated on your records if you have them, checked by a person. Fixed price before any work; paid on delivery." },
    { id: "api", title: "API key", text: "Plug the model into your estimating or planning tools." },
    { id: "protocol", title: "Protocol licence + training", text: "Record trade work your robot or AI team can use." },
    { id: "pilot", title: "Managed recording pilot", text: "Licensed technicians record tasks under the protocol, with consent and a written share. No recording yet." },
  ],
};

const toolJa: typeof toolEn = {
  metaTitle: "作業モデル｜一対ワークス",
  metaDescription: "作業を入力すると、工期・工数・費用・リスクと人に残る作業時間を分布で示します。ブラウザ内で計算し、お手元の記録から学習します。",
  label: "作業モデル v0.1",
  title: "作業を入力してください。",
  intro: "例を選ぶか、作業を追加してください。計算はブラウザ内で行い、何も送信しません。",
  examples: "例",
  work: "作業",
  task: "作業",
  qty: "数量",
  add: "作業を追加",
  remove: "削除",
  crew: "現場の人数",
  experience: "この作業の経験",
  exp: { new: "初めて", some: "ある程度", expert: "熟練" },
  conditions: "現場の条件",
  access: { ground: "床面", ladder: "脚立", lift: "高所作業車", confined: "狭所" },
  congestion: { none: "他業種なし", some: "他業種あり", heavy: "混雑" },
  live: "稼働中の施設",
  night: "夜間",
  outdoor: "屋外",
  inspection: "検査あり",
  week: "週の労働時間",
  rate: "1時間あたりの労務単価（任意）",
  target: "希望工期（営業日、任意）",
  result: "結果",
  days: "営業日",
  p50: "半分の確率でこの日数以内",
  p80: "10回に8回はこの日数以内",
  range: "これより短いのが10回に1回、長いのも10回に1回",
  hours: "支払工数（時間）",
  cost: "労務費",
  table: "固定の歩掛表では",
  tableExceed: "のシミュレーションで、それより長くかかります。",
  target_: "希望工期を超える確率",
  risk: "リスクの所在",
  riskNote: "工期のばらつきに占める割合",
  who: "作業時間の担い手",
  status: { human: "人", assisted: "機械が補助", candidate: "機械化の候補" },
  automate: "機械化の優先順位",
  warnings: {
    crew_below_safety_minimum: "安全上必要な人数より少ない作業があります。",
    people_beyond_teams: "一部の作業では全員が並行して作業できません（費用は発生し、生産性は30%）。",
    uncalibrated_priors: "初期値は当社の想定で、お客様の記録ではありません。",
  },
  learn: "お手元の記録から学習",
  learnIntro: "完了した作業を1行ずつ貼り付けてください：作業ID、数量、人数、経験、支払工数、案件ID。",
  learnExample: "シミュレーションの記録を読み込む",
  learnRun: "学習",
  learnDone: "{n}件の記録（{j}案件）から学習しました。",
  calibrated: "{n}件の記録で補正済み",
  learnBad: "有効な行がありません。形式：d-rack,20,4,some,140,job-1",
  correction: "カタログへの補正",
  download: "結果をダウンロード（JSON）",
  copyApi: "APIの呼び出しをコピー",
  copied: "コピーしました",
  order: "検証レポートを依頼する",
  limitsTitle: "限界",
  limits: [
    "初期値はすべて当社の想定（作業カタログ v0.1）で、実測値ではありません。お客様の記録で置き換わります。",
    "検証はシミュレーション上の世界と、実際の151件のプロジェクト（OR&S DSLIB）で行い、実プロジェクトでは標準手法（校正済み指数）が当社モデルを上回りました（検証ページ参照）。お客様の記録でのモデル化はまだありません。",
    "作業は全員で順番に行う前提です。実際の工程は重なります。",
    "ばらつきは対数正規分布で、作業の大きさによらず同じです。実プロジェクトでは61%の作業が予定どおりに終わり、短い作業ほど大きく遅れました。この形では予想作業量が約2割過大になりました（試験R）。",
    "残業の係数（週50時間で1.10倍、60時間で1.20倍）には、確認できた公表データがありません。",
  ],
  sourcesTitle: "初期値と公表データの比較",
  apiTitle: "API",
  apiIntro: "同じモデル、同じシード値なら同じ結果です。1時間30回まで無料。それ以上はキーを発行します。",
  orderTitle: "ご依頼",
  offers: [
    { id: "report", title: "モデル計算＋検証レポート", text: "お客様の範囲で計算し、記録があれば学習させ、担当者が確認します。作業前に固定価格をお伝えし、納品時にお支払いいただきます。" },
    { id: "api", title: "APIキー", text: "積算や工程計画のツールにモデルを組み込めます。" },
    { id: "protocol", title: "プロトコルのライセンスと研修", text: "ロボットやAIのチームが使える形で、作業を記録します。" },
    { id: "pilot", title: "記録パイロットの運営", text: "資格を持つ技術者が、同意と書面の分配条件のもとでプロトコルに沿って記録します（記録の実績はまだありません）。" },
  ],
};

export const TOOL: Record<Locale, typeof toolEn> = { en: toolEn, ja: toolJa } as Record<Locale, typeof toolEn>;

/** Published data our starting values are compared with (verified on Crossref and an official copy, 6 Dec 2026). */
export const PRIOR_SOURCES = [
  {
    ours: { en: "Line spread (log-sd) 0.30-0.70", ja: "作業ごとのばらつき（対数標準偏差）0.30〜0.70" },
    found: { en: "0.32-0.60 by project type; heavy tails (kurtosis about 10); variability, not average lateness, drives delays", ja: "工事種別で0.32〜0.60。裾が重い（尖度は約10）。遅延の主因は平均的な遅れではなく、ばらつき" },
    cite: "Ballesteros-Pérez et al. (2020), J. Constr. Eng. Manage. 146(1), 04019093: 101 projects, 5,289 activities",
    doi: "10.1061/(ASCE)CO.1943-7862.0001739",
  },
  {
    ours: { en: "Learning rate 0.85-0.98 per doubling", ja: "学習率：倍増ごとに0.85〜0.98" },
    found: { en: "87-93% per doubling in repetitive building operations", ja: "反復的な建築作業で、倍増ごとに87〜93%" },
    cite: "UN Economic Commission for Europe (1965), Effect of Repetition on Building Operations and Processes on Site, ST/ECE/HOU/14; curve form: Wright (1936), J. Aeronautical Sciences 3(4)",
    doi: "10.2514/8.155",
  },
  {
    ours: { en: "People beyond the teams work at 30%", ja: "班に入らない人員の生産性は30%" },
    found: { en: "0-41% productivity loss from overmanning (54 projects)", ja: "人員過多による生産性低下は0〜41%（54案件）" },
    cite: "Hanna, Chang, Lackney & Sullivan (2007), J. Constr. Eng. Manage. 133(1), 22-28",
    doi: "10.1061/(ASCE)0733-9364(2007)133:1(22)",
  },
  {
    ours: { en: "Night shift x1.10", ja: "夜間 1.10倍" },
    found: { en: "-11% to +17% depending on the amount of shift work", ja: "交替勤務の量により−11%〜＋17%" },
    cite: "Hanna, Chang, Sullivan & Lackney (2008), J. Constr. Eng. Manage. 134(3), 197-204",
    doi: "10.1061/(ASCE)0733-9364(2008)134:3(197)",
  },
  {
    ours: { en: "Expected rework 0.8-6% of a line", ja: "手戻りの期待値：作業の0.8〜6%" },
    found: { en: "2.40% and 3.15% of contract value (case studies); 6.4% direct (survey)", ja: "契約額の2.40%・3.15%（事例）、直接費6.4%（調査）" },
    cite: "Love & Li (2000), Constr. Manage. Econ. 18(4), 479-490; Love & Edwards (2005), Civ. Eng. Environ. Syst. 22(1), 11-27",
    doi: "10.1080/01446190050024897",
  },
  {
    ours: { en: "Lognormal noise per line", ja: "作業ごとのばらつきは対数正規" },
    found: { en: "Lognormal core; about half of activities reported exactly on time (Parkinson effect)", ja: "対数正規を中核とするモデル。約半数の作業がちょうど予定どおりと報告（パーキンソン効果）" },
    cite: "Vanhoucke & Batselier (2019), Entropy 21(10), 952",
    doi: "10.3390/e21100952",
  },
  {
    ours: { en: "Overtime: 50 h x1.10, 60 h x1.20", ja: "残業：週50時間で1.10倍、60時間で1.20倍" },
    found: { en: "No published figure we could verify: our assumption", ja: "確認できた公表値なし（当社の想定）" },
    cite: "Hanna, Taylor & Sullivan (2005), J. Constr. Eng. Manage. 131(6), 734-739 exists; its figures were not readable to us",
    doi: "10.1061/(ASCE)0733-9364(2005)131:6(734)",
  },
];

/**
 * The front door on every page: title, header, menu and footer line. Since 8 Dec 2026 (Samuel, founder-approved, see
 * CLAUDE.md) the research and invention company's (content/research-site.ts); before, the kernel's and the model
 * company's (SITE_MODEL above, still read by the task-model pages). Applied to both dictionaries (content/index.ts);
 * the Japanese partner platform's pages put their own menu on top (components/Shell.tsx). The services stay live,
 * reached from /services and the footer only (8 Dec 2026: out of the header).
 */
export function withModelSite<D extends { meta: { title: string; description: string }; header: object; nav: readonly { label: string; href: string }[]; footer: object }>(t: D, lang: Locale): D {
  const R = RESEARCH[lang];
  return {
    ...t,
    meta: { ...t.meta, title: R.meta.title, description: R.meta.description },
    header: { ...t.header, positioning: R.positioning, links: R.headerLinks, cta: R.cta, ctaHref: R.ctaHref },
    nav: R.nav,
    footer: { ...t.footer, tagline: R.footerTagline },
  };
}
