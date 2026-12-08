/**
 * Ittsui Works as a research and invention company (the founder's directives of 8 Dec 2026; the internal framework is
 * in the global and private CLAUDE.md files, never on public pages). Public wording: the mission in his words, the
 * work, the tests and the results. No level labels, no religious references. Every page keeps ambition and verified
 * results apart. Results are outcomes only (this repository is public).
 */
import r1 from "@/lib/hdph/r1.json";
import l1 from "@/lib/lab/l1.json";
import { DAY0 } from "./hdph-site";
import type { Locale } from "@/lib/site";

type Crit = { en: string; ja: string; value: number; op: string; mark: number; pass: boolean };
type Summary = Record<string, Record<string, unknown>>;
type Test = { protocol: string; report_sha256: string; started_tokyo: string; criteria: Crit[]; summary: Summary; csv: { path: string; sha256: string } };

const t0 = r1.tests.t0 as unknown as Test & { validity: { value: number; mark: number; met: boolean } };
const t0b = r1.tests.t0b as unknown as Test;
const n = (s: Summary, c: string, k: string) => s[c][k] as number;

/** R1 (8 Dec 2026): HDPH-SE3 v0.3 under its own lock, the same T0 and T0b protocols as Day 0. */
export const R1 = {
  lockSha: r1.lock_sha256,
  lockCommit: r1.lock_commit,
  kernel: r1.kernel,
  t0,
  t0b,
  runs: { t0: n(t0.summary, "hdph_v03", "episodes"), t0b: n(t0b.summary, "hdph_v03", "episodes") },
  passed: [...t0.criteria, ...t0b.criteria].filter((c) => c.pass).length,
  total: t0.criteria.length + t0b.criteria.length,
  atLimit: t0.validity.value,
  atLimitMark: t0.validity.mark,
  v02ContNonzero: n(t0.summary, "hdph_v02", "E_viol_cont_episodes_nonzero"),
  v02ContMax: n(t0.summary, "hdph_v02", "E_viol_cont_max_J"),
  p99: (t0.summary.hdph_v03.latency_kernel_ms as { p99: number }).p99,
  errV03: n(t0b.summary, "hdph_v03", "final_error_mm_median"),
  errV01: n(t0b.summary, "hdph_v01", "final_error_mm_median"),
  latV03: n(t0b.summary, "hdph_v03", "final_lateral_error_mm_median"),
  latV01: n(t0b.summary, "hdph_v01", "final_lateral_error_mm_median"),
};

/** L1 (8 Dec 2026): a simulated protective lattice that changes itself from the impacts it receives. Outcomes only. */
const M1 = l1.marks;
export const L1 = {
  lockSha: l1.lock_sha256,
  passed: l1.passed,
  total: l1.total,
  peak: M1.T3.l1,
  bestUniform: M1.T3.best_uniform,
  atBudget: l1.uniform_at_budget,
  cut: Math.round((1 - M1.T3.ratio) * 100),
  cutBudget: Math.round((1 - M1.T3.l1 / l1.uniform_at_budget) * 100),
  oracleRatio: M1.T5.ratio,
  deep: l1.deep,
  impacts: l1.heldout_impacts,
  materials: l1.materials_per_method,
  csv: l1.csv,
  marks: [
    { key: "T1", pass: M1.T1.pass, value: `${M1.T1.l1_cos_k.toFixed(4)} / ${M1.T1.l1_cos_c.toFixed(4)}`,
      en: "Small impacts: agreement with the exact gradient, stiffness ≥ 0.98, damping ≥ 0.95",
      ja: "小さな衝撃：正確な勾配との一致度（剛性 0.98以上、減衰 0.95以上）" },
    { key: "T2", pass: M1.T2.pass, value: `${M1.T2.l1_cos_k.toFixed(2)} (Li & Mao ${M1.T2.lm_cos_k.toFixed(2)})`,
      en: "Moderate impacts: stiffness agreement ≥ 0.85, and ≥ 0.30 above Li & Mao's method",
      ja: "中程度の衝撃：剛性の一致度 0.85以上、かつ Li & Mao の方法より 0.30以上高い" },
    { key: "T3", pass: M1.T3.pass, value: `−${Math.round((1 - M1.T3.ratio) * 100)}%`,
      en: "Peak force on 32 unseen impacts: at most 90% of the best uniform material",
      ja: "未経験の32回の衝撃でのピーク力：最良の均一な材料の90%以下" },
    { key: "T4", pass: M1.T4.pass, value: `${M1.T4.l1.toFixed(2)} < ${M1.T4.lm.toFixed(2)}, ${M1.T4.spsa.toFixed(2)}`,
      en: "Lower peak force than Li & Mao's method and than SPSA, with the same number of impacts",
      ja: "同じ衝撃回数で、Li & Mao の方法と SPSA よりピーク力が低い" },
    { key: "T5", pass: M1.T5.pass, value: `${M1.T5.ratio.toFixed(2)}×`,
      en: "At most 1.10 × the peak force of a reference that uses the exact gradient",
      ja: "正確な勾配を使う参照のピーク力の1.10倍以下" },
    { key: "T6", pass: M1.T6.pass, value: `${M1.T6.inverted_impacts}`,
      en: "Cells crushed through, in any unseen impact: none",
      ja: "未経験のどの衝撃でも、セルが潰れて裏返らない" },
  ],
};

/** One criterion's result in plain units: J, runs, m/s or the change against v0.1. */
export function shown(c: Crit, runs: number, lang: Locale): string {
  if (c.op === "==" && c.mark === 0) return `${c.value} J`;
  if (c.op === "==" && c.mark === 1) return lang === "ja" ? `${Math.round(c.value * runs)} / ${runs} 回` : `${Math.round(c.value * runs)} / ${runs} runs`;
  if (c.op === "<") return `${c.value.toFixed(2)} m/s`;
  return `−${Math.round((1 - c.value) * 100)}%`;
}

const mm = (x: number) => x.toFixed(2);
const day = (iso: string) => iso.slice(0, 16).replace("T", " ");

const en = {
  meta: {
    title: "Ittsui Works | Research and invention for humanity's physical capabilities",
    description:
      "Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention. Ambition and verified results, shown apart.",
  },
  positioning: "Research and invention: physical intelligence, robotics, computation, engineering.",
  nav: [
    { label: "Mission", href: "/" },
    { label: "Research", href: "/research" },
    { label: "Lab", href: "/lab" },
    { label: "Results", href: "/results" },
    { label: "Data room", href: "/diligence" },
  ],
  headerLinks: [
    { label: "Services", href: "/services" },
    { label: "Company", href: "/faq#company" },
  ],
  cta: "Data room",
  ctaHref: "/diligence",
  secondary: { label: "Verified results", href: "/results" },
  footerTagline: "Research and invention for humanity's physical capabilities. Ambition and verified results, shown apart.",
  footerLinks: [
    { label: "Services", href: "/services" },
    { label: "HDPH-SE3 kernel", href: "/kernel" },
    { label: "Playground", href: "/playground" },
    { label: "Technical Note 00", href: "/notes/00-day0-audit" },
    { label: "EU 2027", href: "/eu-2027" },
    { label: "Task model", href: "/model" },
    { label: "Task model tests", href: "/tests" },
    { label: "FAQ and company", href: "/faq" },
  ],
  home: {
    kicker: "Ittsui Works · Research and invention",
    mission: "Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention.",
    pursue: "We investigate what does not yet exist, rather than exclusively improving what already exists. It is our ambition, not a claim of achieved technological superiority.",
    primary: "Verified results",
    secondary: "Research",
    ambitionLabel: "Ambition",
    ambitionTag: "not achieved",
    ambitionTitle: "What does not yet exist.",
    ambitionText: "Our ambition. No result of ours reaches it yet.",
    levelsLink: "What we investigate",
    verifiedLabel: "Verified so far",
    verifiedTag: "simulation and public data",
    all: "All results",
    noHardware: "No hardware test has been performed.",
    fieldsLabel: "Research",
    fieldsLine: "We investigate new forms of physical intelligence, robotics, computation and engineering without predetermined technological boundaries.",
  },
  verified: [
    { date: "8 Dec 2026", what: "L1, a material that learns from impacts", result: `${L1.passed} / ${L1.total} frozen pass marks met, 1 failed`, where: "simulation", href: "/results#l1" },
    { date: "8 Dec 2026", what: `${R1.kernel}, robot control`, result: `${R1.passed} / ${R1.total} frozen pass marks met`, where: "simulation", href: "/results#r1" },
    { date: "7 Dec 2026", what: "HDPH-SE3 v0.2, robot control", result: `${DAY0.passed} / ${DAY0.total} met, 2 failed`, where: "simulation", href: "/notes/00-day0-audit" },
    { date: "6-7 Dec 2026", what: "Task model of trade work", result: "0 / 5 on 151 real projects", where: "a standard method won", href: "/tests" },
  ],
  status: { open: "open", simulation: "simulation only", failed: "failed on real data" } as Record<string, string>,
  fields: [
    {
      name: "Physical intelligence",
      status: "simulation",
      now: `L1, a simulated protective material that changes itself from the impacts it receives: ${L1.passed} of ${L1.total} frozen marks met; peak force −${L1.cut}% against the best uniform material.`,
      links: [{ label: "Impact lab", href: "/lab" }, { label: "Results", href: "/results#l1" }] as { label: string; href: string }[],
    },
    {
      name: "Robotics",
      status: "simulation",
      now: `HDPH-SE3, a control kernel that bounds a robot's energy: ${R1.passed} of ${R1.total} frozen marks met (R1). Not tested on hardware.`,
      links: [
        { label: "Kernel", href: "/kernel" },
        { label: "Playground", href: "/playground" },
        { label: "EU 2027", href: "/eu-2027" },
      ],
    },
    {
      name: "Computation",
      status: "failed",
      now: "A model of trade-work duration and risk: 6 of 17 pre-registered tests passed; on 151 real projects a standard method beat it.",
      links: [
        { label: "Task model", href: "/model" },
        { label: "Tests", href: "/tests" },
        { label: "Recording protocol", href: "/protocol" },
      ],
    },
    { name: "Engineering", status: "open", now: "No result yet.", links: [] as { label: string; href: string }[] },
  ],
  research: {
    metaTitle: "Research | Ittsui Works",
    metaDescription: "Physical intelligence, robotics, computation and engineering: what we pursue, and where each field stands today.",
    label: "Research",
    title: "Where each field stands.",
    intro:
      "Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention. We investigate new forms of physical intelligence, robotics, computation and engineering without predetermined technological boundaries. We have moved beyond recruitment. Neither labour shortages nor the existing robotic kernel defines our future.",
    fieldsTitle: "Where each field stands",
    demosTitle: "Demonstrations",
    demos: [
      { label: "Impact lab", text: "Strike a pad that learned from its own impacts; compare it yourself. Simulation, in your browser.", href: "/lab" },
      { label: "Playground", text: "Recorded robot runs, replayed. Simulation.", href: "/playground" },
      { label: "Task model", text: "Runs in your browser. Failed on real projects; shown anyway.", href: "/model" },
    ],
    rulesTitle: "How results are kept",
    rules: [
      "Pass marks are frozen and hashed before a run. Each test runs once.",
      "Failures stay public.",
      "Simulation is called simulation. Ambition is called ambition.",
    ],
  },
  results: {
    metaTitle: "Verified results | Ittsui Works",
    metaDescription: `Every pre-registered result, failures included. L1, 8 Dec 2026: a simulated material that learns from its own impacts met ${L1.passed} of ${L1.total} frozen marks. R1: ${R1.kernel} met ${R1.passed} of ${R1.total} frozen pass marks in simulation. No hardware test. No fundamental invention claimed yet.`,
    label: "Results",
    title: "Verified results.",
    intro: "Pass marks frozen and hashed before each run. Each test ran once. Failures stay.",
    notTitle: "Not achieved",
    not: ["A fundamental invention.", "Any hardware test.", "Any result outside simulation and public project data."],
    l1Label: "L1 · 8 Dec 2026",
    l1Title: `A simulated material that learns from its own impacts: ${L1.passed} of ${L1.total} frozen pass marks met.`,
    l1Intro: "A protective lattice of springs and dampers, in simulation. After each impact, every bond changes its own stiffness and damping from what it recorded itself, plus one force signal from the floor and one shared scale. The goal: a lower peak force on impacts it has never seen.",
    l1Notes: [
      `Peak force on ${L1.impacts} unseen impacts, median of ${L1.materials} materials: ${L1.peak.toFixed(2)}, against ${L1.bestUniform.toFixed(2)} for the best uniform material (−${L1.cut}%) and ${L1.atBudget.toFixed(2)} for the uniform material with the same budget (−${L1.cutBudget}%).`,
      `Failed: on moderate impacts, agreement with the exact gradient was ${M1.T2.l1_cos_k.toFixed(2)} for stiffness; the frozen mark was 0.85.`,
      `On the hardest impacts (about half the pad crushed) agreement fell to ${L1.deep.l1_k.toFixed(2)} and ${L1.deep.l1_c.toFixed(2)}, below Li & Mao's method (${L1.deep.lm_k.toFixed(2)}, ${L1.deep.lm_c.toFixed(2)}). Information only, no mark.`,
      `Unexplained: the material learned a lower peak force than the exact-gradient reference (${L1.oracleRatio.toFixed(2)}×), with the same impacts. Our next test asks why.`,
    ],
    l1Credit: "Closest published work: Li & Mao (arXiv 2609.05977, 2026), exact for linear networks, compared here outside that setting; Bösch et al. (arXiv 2608.11585, 2026); López-Pastor & Marquardt (Phys. Rev. X 13, 031020, 2023). We claim no novelty over them. Simulation only; no hardware.",
    l1Data: { heldout: "Unseen impacts, every material (CSV)", agreement: "Gradient agreement, every material (CSV)" },
    r1Label: "R1 · 8 Dec 2026",
    r1Title: `${R1.kernel}: ${R1.passed} of ${R1.total} frozen pass marks met.`,
    r1Intro: "Same tests as Day 0, new seeds, its own lock. Recorded MuJoCo FR3 simulation.",
    tests: { t0: "T0 · Push, then the wall vanishes", t0b: "T0b · Unknown load and sensor bias" },
    criterion: "Frozen criterion",
    result: "Result",
    met: "Met",
    notes: [
      `Same seeds, v0.2: continuous check above 0 J in ${R1.v02ContNonzero} of ${R1.runs.t0} runs (worst ${R1.v02ContMax.toFixed(5)} J). v0.3: 0 J in all ${R1.runs.t0}.`,
      `A joint torque limit was reached in ${R1.atLimit} of ${R1.runs.t0} v0.3 runs; the lock required at least ${R1.atLimitMark}, so the case that failed at Day 0 was tested.`,
      `Final error with an unknown load: ${mm(R1.errV03)} mm against ${mm(R1.errV01)} mm for v0.1 (lateral ${mm(R1.latV03)} against ${mm(R1.latV01)}).`,
      `Step time was not a pass mark in R1: ${R1.p99.toFixed(2)} ms at the 99th percentile on a shared machine. The 0.30 ms mark failed at Day 0 and has not been retested.`,
    ],
    hashes: "Hashes",
    lock: "Lock (SHA-256)",
    report: (p: string, when: string) => `${p} report, run ${day(when)} Tokyo (SHA-256)`,
    data: (p: string) => `${p} per-run data (CSV)`,
    earlierTitle: "Earlier results",
    earlier: [
      { label: "Day 0 · 7 Dec 2026", text: `HDPH-SE3 v0.2: ${DAY0.passed} of ${DAY0.total} met. Failed: the continuous energy check (4 of 50 runs) and step time.`, href: "/notes/00-day0-audit", link: "Technical Note 00" },
      { label: "Task model · 6-7 Dec 2026", text: "6 of 17 pre-registered tests passed. On 151 real projects 0 of 5: a standard method won.", href: "/tests", link: "Tests" },
    ],
    notRunTitle: "Not run",
    notRun: ["T1, 0.15 mm insertion under a 150 ms AI delay: our bench failed its own check first.", "T2, hidden angle and recovery from a stall.", "The same kernel on another arm (UR5e).", "Hardware."],
  },
  services: {
    metaTitle: "Services | Ittsui Works",
    metaDescription: "Technician recruiting in the US, licensed subcontractor sourcing and contractors in Japan. Still open, run apart from the research.",
    label: "Services",
    title: "Services.",
    intro: "We have moved beyond recruitment. These services stay open, apart from the research.",
    list: [
      { label: "Request technicians", text: "US hires.", href: "/request" },
      { label: "Technician jobs", text: "Open roles.", href: "/jobs" },
      { label: "Post a project", text: "Licensed subcontractors, US.", href: "/post-project" },
      { label: "Join the network", text: "For technicians and trade companies.", href: "/join" },
      { label: "Contractors in Japan", text: "For companies outside Japan.", href: "/japan" },
      { label: "The human response", text: "People for physical AI work.", href: "/physical-ai" },
      { label: "Human capability check", text: "Which tasks stay human.", href: "/human" },
    ],
  },
};

const ja: typeof en = {
  meta: {
    title: "一対ワークス｜人類の物理的な能力を高める、研究と発明",
    description: "私たちの使命は、科学と技術の根本的な発明によって、人類の物理的な能力を高めることです。目標と、検証済みの結果を分けて示します。",
  },
  positioning: "研究と発明：フィジカル・インテリジェンス、ロボティクス、計算、エンジニアリング",
  nav: [
    { label: "ミッション", href: "/" },
    { label: "研究", href: "/research" },
    { label: "ラボ", href: "/lab" },
    { label: "結果", href: "/results" },
    { label: "技術ノート", href: "/notes/00-day0-audit" },
  ],
  headerLinks: [
    { label: "サービス", href: "/services" },
    { label: "会社概要", href: "/faq#company" },
  ],
  cta: "データルーム",
  ctaHref: "/diligence",
  secondary: { label: "検証済みの結果", href: "/results" },
  footerTagline: "人類の物理的な能力を高める、研究と発明。目標と検証済みの結果を分けて示します。",
  footerLinks: [
    { label: "サービス（協力会社のご紹介ほか）", href: "/services" },
    { label: "技術ノート00", href: "/notes/00-day0-audit" },
    { label: "作業モデル", href: "/model" },
    { label: "作業モデルの検証", href: "/tests" },
    { label: "記録プロトコル", href: "/protocol" },
    { label: "よくあるご質問・会社概要", href: "/faq" },
  ],
  home: {
    kicker: "一対ワークス・研究と発明",
    mission: "私たちの使命は、科学と技術の根本的な発明によって、人類の物理的な能力を高めることです。",
    pursue: "既にあるものの改良だけにとどまらず、まだ存在しないものを探究します。これは私たちの目標であり、技術的な優位を達成したという主張ではありません。",
    primary: "検証済みの結果",
    secondary: "研究",
    ambitionLabel: "目標",
    ambitionTag: "未達成",
    ambitionTitle: "まだ存在しないもの。",
    ambitionText: "私たちの目標です。まだ達成した結果はありません。",
    levelsLink: "研究の内容",
    verifiedLabel: "これまでに検証したこと",
    verifiedTag: "シミュレーションと公開データのみ",
    all: "すべての結果",
    noHardware: "実機での試験は行っていません。",
    fieldsLabel: "研究",
    fieldsLine: "フィジカル・インテリジェンス、ロボティクス、計算、エンジニアリングの新しいかたちを、技術の境界をあらかじめ定めずに探究します。",
  },
  verified: [
    { date: "2026年12月8日", what: "L1：衝撃から学ぶ材料", result: `事前に固定した${L1.total}項目の基準のうち${L1.passed}項目を達成、1項目は不合格`, where: "シミュレーション", href: "/results#l1" },
    { date: "2026年12月8日", what: `${R1.kernel}（ロボット制御）`, result: `事前に固定した${R1.total}項目の基準のうち${R1.passed}項目を達成`, where: "シミュレーション", href: "/results#r1" },
    { date: "2026年12月7日", what: "HDPH-SE3 v0.2（ロボット制御）", result: `${DAY0.total}項目中${DAY0.passed}項目、2項目は不合格`, where: "シミュレーション", href: "/notes/00-day0-audit" },
    { date: "2026年12月6〜7日", what: "現場作業の作業モデル", result: "実際の151件で5試験中0", where: "標準手法が上回りました", href: "/tests" },
  ],
  status: { open: "これから", simulation: "シミュレーションのみ", failed: "実データで不合格" },
  fields: [
    {
      name: "フィジカル・インテリジェンス",
      status: "simulation",
      now: `L1：受けた衝撃から自らを変える、保護材料のシミュレーション。事前に固定した${L1.total}項目の基準のうち${L1.passed}項目を達成。最良の均一な材料よりピーク力が${L1.cut}%低下。`,
      links: [{ label: "インパクト・ラボ", href: "/lab" }, { label: "結果", href: "/results#l1" }],
    },
    {
      name: "ロボティクス",
      status: "simulation",
      now: `ロボットのエネルギーを制限する制御カーネルHDPH-SE3：事前に固定した${R1.total}項目の基準のうち${R1.passed}項目を達成（R1）。実機では未試験です。`,
      links: [{ label: "技術ノート00", href: "/notes/00-day0-audit" }],
    },
    {
      name: "計算",
      status: "failed",
      now: "現場作業の工期とリスクのモデル：事前登録した17試験のうち6試験に合格。実際の151件のプロジェクトでは標準手法が上回りました。",
      links: [
        { label: "作業モデル", href: "/model" },
        { label: "検証", href: "/tests" },
        { label: "記録プロトコル", href: "/protocol" },
      ],
    },
    { name: "エンジニアリング", status: "open", now: "結果はまだありません。", links: [] },
  ],
  research: {
    metaTitle: "研究｜一対ワークス",
    metaDescription: "フィジカル・インテリジェンス、ロボティクス、計算、エンジニアリング。目指すことと、各領域の現在地。",
    label: "研究",
    title: "各領域の現在地。",
    intro:
      "私たちの使命は、科学と技術の根本的な発明によって、人類の物理的な能力を高めることです。フィジカル・インテリジェンス、ロボティクス、計算、エンジニアリングの新しいかたちを、技術の境界をあらかじめ定めずに探究します。私たちは人材紹介の段階を越えました。人手不足も、既存のロボット制御カーネルも、私たちの未来を決めるものではありません。",
    fieldsTitle: "各領域の現在地",
    demosTitle: "デモンストレーション",
    demos: [
      { label: "インパクト・ラボ", text: "自らの衝撃から学んだパッドを打ち、自分で比べられます。ブラウザで動くシミュレーションです。", href: "/lab" },
      { label: "作業モデル", text: "ブラウザ内で動きます。実際のプロジェクトでは不合格でしたが、公開しています。", href: "/model" },
      { label: "プレイグラウンド（英語）", text: "ロボットの記録済みの試行を再生します。シミュレーションです。", href: "/playground" },
    ],
    rulesTitle: "結果の扱い",
    rules: ["合格基準は実行前に固定し、ハッシュ値を記録します。各試験は一度だけ実行します。", "不合格の結果も公開したままにします。", "シミュレーションはシミュレーション、目標は目標と明記します。"],
  },
  results: {
    metaTitle: "検証済みの結果｜一対ワークス",
    metaDescription: `事前登録したすべての結果を、不合格も含めて掲載します。L1（2026年12月8日）：自らの衝撃から学ぶ材料のシミュレーションが、${L1.total}項目中${L1.passed}項目を達成。R1：${R1.kernel}は事前に固定した${R1.total}項目の基準のうち${R1.passed}項目を達成（シミュレーション）。実機での試験はなく、根本的な発明の達成も主張していません。`,
    label: "結果",
    title: "検証済みの結果。",
    intro: "合格基準は実行前に固定し、ハッシュ値を記録しました。各試験は一度だけ実行し、不合格もそのまま掲載しています。",
    notTitle: "未達成",
    not: ["根本的な発明。", "実機での試験。", "シミュレーションと公開プロジェクトデータ以外での結果。"],
    l1Label: "L1・2026年12月8日",
    l1Title: `自らの衝撃から学ぶ材料（シミュレーション）：事前に固定した${L1.total}項目の基準のうち${L1.passed}項目を達成。`,
    l1Intro: "ばねとダンパーでできた保護用の格子を、シミュレーションで試験しました。衝撃を受けるたびに、各結合は自ら記録したものと、床からの一つの力の信号、共通の一つの尺度だけを使って、自分の剛性と減衰を変えます。目標は、経験していない衝撃でのピーク力を下げることです。",
    l1Notes: [
      `経験していない${L1.impacts}回の衝撃でのピーク力（${L1.materials}個の材料の中央値）：${L1.peak.toFixed(2)}。最良の均一な材料は${L1.bestUniform.toFixed(2)}（−${L1.cut}%）、同じ予算の均一な材料は${L1.atBudget.toFixed(2)}（−${L1.cutBudget}%）。`,
      `不合格：中程度の衝撃で、剛性の勾配の一致度は${M1.T2.l1_cos_k.toFixed(2)}でした。固定した基準は0.85です。`,
      `最も強い衝撃（パッドの約半分がつぶれる）では一致度が${L1.deep.l1_k.toFixed(2)}と${L1.deep.l1_c.toFixed(2)}に下がり、Li & Mao の方法（${L1.deep.lm_k.toFixed(2)}、${L1.deep.lm_c.toFixed(2)}）を下回りました。参考値で、基準はありません。`,
      `未解明：同じ衝撃で、正確な勾配を使う参照よりも低いピーク力を学習しました（${L1.oracleRatio.toFixed(2)}倍）。次の試験でその理由を調べます。`,
    ],
    l1Credit: "最も近い既存研究：Li & Mao（arXiv 2609.05977、2026年。線形のネットワークで正確。ここではその範囲外で比較）、Bösch ほか（arXiv 2608.11585、2026年）、López-Pastor & Marquardt（Phys. Rev. X 13, 031020、2023年）。これらに対する新規性は主張しません。シミュレーションのみで、実機の試験はありません。",
    l1Data: { heldout: "未経験の衝撃、全材料（CSV）", agreement: "勾配の一致度、全材料（CSV）" },
    r1Label: "R1・2026年12月8日",
    r1Title: `${R1.kernel}：事前に固定した${R1.total}項目の基準のうち${R1.passed}項目を達成。`,
    r1Intro: "Day 0と同じ試験を、新しいシード値と独立したロックのもとで実行しました。記録済みのMuJoCo FR3シミュレーションです。",
    tests: { t0: "T0・押し付け中に壁が消える試験", t0b: "T0b・未知の負荷とセンサーのバイアス" },
    criterion: "固定した基準",
    result: "結果",
    met: "達成",
    notes: [
      `同じシード値でのv0.2：連続時間の検査で0 Jを超えたのは${R1.runs.t0}回中${R1.v02ContNonzero}回（最大${R1.v02ContMax.toFixed(5)} J）。v0.3は${R1.runs.t0}回すべてで0 J。`,
      `v0.3の${R1.runs.t0}回中${R1.atLimit}回で関節トルクの上限に達しました。ロックでは${R1.atLimitMark}回以上を条件としており、Day 0で不合格となった状況を試験できています。`,
      `未知の負荷のもとでの最終誤差：${mm(R1.errV03)} mm（v0.1は${mm(R1.errV01)} mm）。横方向は${mm(R1.latV03)} mm（v0.1は${mm(R1.latV01)} mm）。`,
      `制御周期の処理時間はR1の合格基準ではありません：共用のPCで99パーセンタイル${R1.p99.toFixed(2)} ms。0.30 msの基準はDay 0で不合格のまま、再試験していません。`,
    ],
    hashes: "ハッシュ値",
    lock: "ロック（SHA-256）",
    report: (p: string, when: string) => `${p}の報告書（実行 ${day(when)} 東京時間、SHA-256）`,
    data: (p: string) => `${p}の試行ごとのデータ（CSV）`,
    earlierTitle: "これまでの結果",
    earlier: [
      { label: "Day 0・2026年12月7日", text: `HDPH-SE3 v0.2：${DAY0.total}項目中${DAY0.passed}項目。不合格は連続時間のエネルギー検査（50回中4回）と処理時間。`, href: "/notes/00-day0-audit", link: "技術ノート00" },
      { label: "作業モデル・2026年12月6〜7日", text: "事前登録した17試験のうち6試験に合格。実際の151件のプロジェクトでは5試験中0、標準手法が上回りました。", href: "/tests", link: "検証" },
    ],
    notRunTitle: "未実施",
    notRun: ["T1：AIの遅延150 msのもとでの0.15 mmの挿入（試験環境が自らの確認に通らなかったため）。", "T2：見えない角度と、停滞からの回復。", "別のアーム（UR5e）での同じカーネル。", "実機。"],
  },
  services: {
    metaTitle: "サービス｜一対ワークス",
    metaDescription: "米国での技術者の人材紹介、海外企業向けの日本の協力会社のご紹介。研究とは別に、引き続きご利用いただけます。",
    label: "サービス",
    title: "サービス。",
    intro: "私たちは人材紹介の段階を越えました。これらのサービスは、研究とは別に引き続きご利用いただけます。",
    list: [
      { label: "米国での技術者採用", text: "米国での採用に限ります。", href: "/request" },
      { label: "求人一覧", text: "公開中の求人。", href: "/jobs" },
      { label: "人の力チェック", text: "人に残る作業を、出典つきで。", href: "/human" },
    ],
  },
};

export const RESEARCH: Record<Locale, typeof en> = { en, ja } as Record<Locale, typeof en>;

/** Pages that carry the research menu in Japanese too; every other Japanese page keeps the partner platform's menu. */
export const RESEARCH_PATHS = ["/", "/research", "/lab", "/results", "/kernel", "/notes/00-day0-audit", "/playground", "/eu-2027", "/diligence", "/model", "/model/report", "/tests", "/protocol", "/human"];
