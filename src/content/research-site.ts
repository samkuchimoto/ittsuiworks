/**
 * Ittsui Works as a research and invention company (the founder's directives of 8 Dec 2026; the internal framework is
 * in the global and private CLAUDE.md files, never on public pages). Public wording: the mission in his words, the
 * work, the tests and the results. No level labels, no religious references. Every page keeps ambition and verified
 * results apart. Results are outcomes only (this repository is public).
 */
import r1 from "@/lib/hdph/r1.json";
import r2 from "@/lib/hdph/r2.json";
import l1 from "@/lib/lab/l1.json";
import l2 from "@/lib/lab/l2.json";
import l3 from "@/lib/lab/l3.json";
import l4 from "@/lib/lab/l4.json";
import v1 from "@/lib/lab/v1.json";
import dk1 from "@/lib/lab/dk1.json";
import dk2 from "@/lib/lab/dk2.json";
import dk3 from "@/lib/lab/dk3.json";
import dk4 from "@/lib/lab/dk4.json";
import { DAY0 } from "./hdph-site";
import type { Locale } from "@/lib/site";

type Crit = { en: string; ja: string; value: number; op: string; mark: number; pass: boolean };
type Summary = Record<string, Record<string, unknown>>;
type Test = { protocol: string; report_sha256: string; started_tokyo: string; criteria: Crit[]; summary: Summary; csv: { path: string; sha256: string } };

const t0 = r1.tests.t0 as unknown as Test & { validity: { value: number; mark: number; met: boolean } };
const t0b = r1.tests.t0b as unknown as Test;
const n = (s: Summary, c: string, k: string) => s[c][k] as number;

/** The main menu in groups (15 Dec 2026). */
export type NavGroup = { label: string; href: string; items: { label: string; href: string; note: string }[] };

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

/**
 * R2 (22 Dec 2026): R1's push-then-vanish test with the robot simulated every 0.1 ms under a command held for 1 ms, at
 * R1's wall and one 20 times stiffer; the energy balance is also checked between commands. Outcomes only.
 */
type R2Crit = { wall: string; en: string; ja: string; value: number; op: string; mark: number; pass: boolean };
const r2s = r2.summary as unknown as Summary;
const r2c = r2.criteria as R2Crit[];
const r2runs = n(r2s, "hdph_v03@5e+04", "episodes");
const r2val = (c: R2Crit, i: number, ja: boolean) =>
  i % 5 === 2 ? `${c.value.toFixed(2)} m/s` : i % 5 === 3 ? `${c.value} J` : i % 5 === 1 ? (ja ? `${r2runs}回中${c.value}回が0 J超` : `${c.value} of ${r2runs} above 0 J`) : ja ? `${r2runs}回中${c.value}回が超過` : `${c.value} of ${r2runs} over`;
export const R2 = {
  lockSha: r2.lock_sha256,
  kernel: r2.kernel,
  runs: r2runs,
  passed: r2c.filter((c) => c.pass).length,
  total: r2c.length,
  csv: r2.csv,
  rows: (ja: boolean) =>
    r2c.map((c, i) => ({
      key: `${c.wall === "5e+04" ? "A" : "B"}${(i % 5) + 1}`,
      text: `${c.wall === "5e+04" ? (ja ? "壁 5万 N/m：" : "Wall 50,000 N/m: ") : ja ? "壁 100万 N/m：" : "Wall 1,000,000 N/m: "}${ja ? c.ja : c.en}`,
      value: r2val(c, i, ja),
      pass: c.pass,
    })),
  overStiff: n(r2s, "hdph_v03@1e+06", "E_viol_inter_episodes_over_1e-3"),
  betweenMax: [n(r2s, "hdph_v03@5e+04", "E_viol_inter_max_J"), n(r2s, "hdph_v03@1e+06", "E_viol_inter_max_J")],
  betweenMedianStiff: n(r2s, "hdph_v03@1e+06", "E_viol_inter_median_J"),
  sampleMax: Math.max(n(r2s, "hdph_v03@5e+04", "E_viol_disc_max_J"), n(r2s, "hdph_v03@1e+06", "E_viol_disc_max_J")),
  v02Cont: [n(r2s, "hdph_v02@5e+04", "E_viol_cont_episodes_nonzero"), n(r2s, "hdph_v02@1e+06", "E_viol_cont_episodes_nonzero")],
  forceMax: [n(r2s, "hdph_v03@5e+04", "max_contact_force_max_N"), n(r2s, "hdph_v03@1e+06", "max_contact_force_max_N")],
};
const mJ = (x: number) => (x * 1000).toFixed(2);
const kN = (x: number) => Math.round(x).toLocaleString("en-US");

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

/** L2 (8 Dec 2026): why L1's learned pad beat the exact-gradient reference. Frozen decision rules, outcomes only. */
const G2 = l2.rules;
const x2 = (v: number) => `${v.toFixed(2)}×`;
export const L2 = {
  lockSha: l2.lock_sha256,
  learned: l2.learned,
  exact: l2.exact,
  bestUniform: l2.best_uniform,
  atBudget: l2.uniform_at_budget,
  cut: Math.round((1 - l2.learned / l2.best_uniform) * 100),
  cutBudget: Math.round((1 - l2.learned / l2.uniform_at_budget) * 100),
  ratio: G2.R0.ratio,
  truePeakExact: Math.round((G2.H1.ratio - 1) * 100),
  truePeakLearned: Math.round((l2.median_mean_peak["learned from its own impacts, true peak"] / l2.learned - 1) * 100),
  noise: Math.round((G2.H2.ratio - 1) * 100),
  impacts: l2.heldout_impacts,
  materials: l2.materials_per_condition,
  csv: l2.csv,
  held: Object.values(G2).filter((r) => r.holds).length,
  total: Object.keys(G2).length,
  rules: [
    { key: "R0", pass: G2.R0.holds, value: x2(G2.R0.ratio),
      en: "Replication: learned pad at most 0.97 × the exact-gradient reference",
      ja: "再現：学んだパッドが、正確な勾配を使う参照の0.97倍以下" },
    { key: "R1", pass: G2.R1.holds, value: x2(G2.R1.ratio),
      en: "The same, both trained on the true peak instead of its smooth version",
      ja: "同じ比較を、両方とも滑らかなピークではなく本当のピークで学習して" },
    { key: "H1", pass: G2.H1.holds, value: x2(G2.H1.ratio),
      en: "Explanation 1, the objective: the reference trained on the true peak reaches 0.97 × or less",
      ja: "説明1・目的関数：本当のピークで学習した参照が0.97倍以下になる" },
    { key: "H2", pass: G2.H2.holds, value: x2(G2.H2.ratio),
      en: "Explanation 2, noise: the exact gradient with random error of the same size reaches 0.97 × or less",
      ja: "説明2・ノイズ：同じ大きさのランダムな誤差を加えた正確な勾配が0.97倍以下になる" },
    { key: "H3", pass: G2.H3.holds, value: `${G2.H3.learned_k.toFixed(2)} / ${G2.H3.exact_k.toFixed(2)}`,
      en: "Explanation 3, less variance: closer to the average over many impacts, by 0.03 or more",
      ja: "説明3・分散：多くの衝撃の平均に、0.03以上近い" },
    { key: "H4", pass: G2.H4.holds, value: `${G2.H4.learned_rise.toFixed(4)} / ${G2.H4.exact_rise.toFixed(4)}`,
      en: "Explanation 4, a flatter optimum: peak force rises 0.01 less when the pad is perturbed by 5%",
      ja: "説明4・平らな最適解：5%の乱れを加えたとき、ピーク力の上昇が0.01以上小さい" },
    { key: "V", pass: G2.V.holds, value: `${G2.V.inverted_impacts}`,
      en: "Cells crushed through, in any unseen impact: none",
      ja: "未経験のどの衝撃でも、セルが潰れて裏返らない" },
  ],
};

/** L3 (8 Dec 2026): a deployed pad keeps learning in new jobs; the structure of its own learning signal. Outcomes only. */
const JOBS = ["edge", "spot", "heavier"] as const;
const MARKS3 = ["D1_adapts", "D2_no_harm", "D3_near_model_based", "D4_beats_best_uniform", "D5_memory"] as const;
const J3 = l3.jobs;
const S3 = l3.learning;
export const L3 = {
  lockSha: l3.lock_sha256,
  jobs: JOBS,
  job: J3,
  met: JOBS.reduce((n, j) => n + MARKS3.filter((k) => J3[j].rules[k].holds).length, 0),
  total: JOBS.length * MARKS3.length,
  cut: Object.fromEntries(JOBS.map((j) => [j, Math.round((1 - J3[j].adapted / J3[j].frozen) * 100)])) as Record<(typeof JOBS)[number], number>,
  csv: l3.csv,
  matrix: [
    { key: "D1_adapts", en: "Adapts: at most 0.95 × its peak force before the new job", ja: "適応：新しい仕事の前のピーク力の0.95倍以下" },
    { key: "D2_no_harm", en: "No harm: at most 1.01 × before", ja: "悪化しない：前の1.01倍以下" },
    { key: "D3_near_model_based", en: "Near the exact gradient, which needs a model: at most 1.10 ×", ja: "正確な勾配（モデルが必要）に近い：1.10倍以下" },
    { key: "D4_beats_best_uniform", en: "Beats the best uniform pad for that job: at most 0.95 ×", ja: "その仕事で最良の均一なパッドに勝つ：0.95倍以下" },
    { key: "D5_memory", en: "Keeps its first job: on the original impacts, at most 1.10 × before", ja: "元の仕事を保つ：元の範囲の衝撃で、前の1.10倍以下" },
  ].map((m) => ({ ...m, cells: JOBS.map((j) => J3[j].rules[m.key as (typeof MARKS3)[number]]) })),
  rules: [
    { key: "S1", pass: l3.structure.holds, value: `${l3.structure.excess_stiffness.toFixed(3)} / ${l3.structure.excess_damping.toFixed(3)}`,
      en: "Its own learning signal errs toward the average over many impacts: excess at least 0.03, stiffness and damping",
      ja: "自らの学習信号の誤差が、多くの衝撃の平均の方向に偏る：超過分が剛性・減衰とも0.03以上" },
    { key: "S2", pass: S3.S2.holds, value: `${S3.S2.ratio.toFixed(2)}×`,
      en: "Learns better than random error at the same angle: at most 0.97 ×",
      ja: "同じ角度のランダムな誤差より良く学ぶ：0.97倍以下" },
    { key: "S3", pass: S3.S3.holds, value: `${S3.S3.ratio.toFixed(2)}×`,
      en: "Not worse than the exact gradient: at most 1.03 ×",
      ja: "正確な勾配より悪くない：1.03倍以下" },
    { key: "V", pass: l3.validity.holds, value: `${l3.validity.inverted_impacts}`,
      en: "Cells crushed through, in any unseen impact of any pad: none",
      ja: "どのパッドの、未経験のどの衝撃でも、セルが潰れて裏返らない" },
  ],
  structure: l3.structure,
  /** signed change in percent, one decimal: (a / b - 1) * 100, as "−20.6" or "+6.3" */
  d: (a: number, b: number) => {
    const v = Math.round((a / b - 1) * 1000) / 10;
    return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}`;
  },
  memoryMax: Math.max(...JOBS.map((j) => J3[j].original_range_adapted / J3[j].original_range_frozen - 1)) * 100,
  s2: S3.S2.ratio,
  s3: S3.S3.ratio,
};

/** L4 (9 Dec 2026): does L3's finding hold in another physical system, with a published learning rule? Outcomes only. */
const A4 = l4.arms;
const NETS = ["grid", "disordered"] as const;
const MARKS4 = ["S1", "S2", "S3"] as const;
export const L4 = {
  lockSha: l4.lock_sha256,
  nets: NETS,
  arm: A4,
  csv: l4.csv,
  held: NETS.reduce((n, a) => n + MARKS4.filter((k) => A4[a].rules[k].holds).length, 0),
  total: NETS.length * MARKS4.length,
  matrix: [
    { key: "S1", en: "The error leans toward the many-example average: excess at least 0.03", ja: "誤差が多くの例の平均の方向に偏る：超過分0.03以上",
      cells: NETS.map((a) => ({ value: A4[a].rules.S1.excess.toFixed(3).replace("-", "−"), holds: A4[a].rules.S1.holds })) },
    { key: "S2", en: "Learns better than random error at the same angle: at most 0.97 ×", ja: "同じ角度のランダムな誤差より良く学ぶ：0.97倍以下",
      cells: NETS.map((a) => ({ value: `${A4[a].rules.S2.ratio.toFixed(2)}×`, holds: A4[a].rules.S2.holds })) },
    { key: "S3", en: "Not worse than the exact gradient: at most 1.03 ×", ja: "正確な勾配より悪くない：1.03倍以下",
      cells: NETS.map((a) => ({ value: `${A4[a].rules.S3.ratio.toFixed(2)}×`, holds: A4[a].rules.S3.holds })) },
  ],
  rules: [
    { key: "C", pass: NETS.every((a) => A4[a].rules.C.holds), value: NETS.map((a) => A4[a].rules.C.excess.toFixed(3).replace("-", "−")).join(" / "),
      en: "On a control whose error is random by construction, the measure reads zero: within ±0.03, both networks",
      ja: "誤差がもともとランダムな対照では、測定値がゼロになる：両方の回路網で±0.03以内" },
    { key: "V", pass: l4.validity.holds, value: `${l4.validity.invalid_tasks}`,
      en: "Failed or non-finite results, any network, any condition: none",
      ja: "どの回路網・どの条件でも、失敗した結果や有限でない結果：なし" },
  ],
  pct: (x: number) => Math.round(Math.abs(x) * 100),
  ex: (x: number) => x.toFixed(3).replace("-", "−"),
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
    { label: "Test", href: "/test" },
    { label: "DK", href: "/dk" },
    { label: "Results", href: "/results" },
    { label: "Explore", href: "/explore" },
    { label: "Developers", href: "/developers" },
  ],
  // The menu in four groups, each with its own pages (15 Dec 2026): a short top row, the current group's pages under it,
  // and on wide screens a panel on hover. The flat nav above stays for the footer.
  groups: [
    {
      label: "Research",
      href: "/research",
      items: [
        { label: "Mission", href: "/", note: "What we aim at" },
        { label: "Research", href: "/research", note: "Our main question, live" },
        { label: "Technical Note 00", href: "/notes/00-day0-audit", note: "The Day 0 audit" },
      ],
    },
    {
      label: "Results",
      href: "/results",
      items: [
        { label: "All results", href: "/results", note: "Every frozen test, failures kept" },
        { label: "Explore", href: "/explore", note: "The record, connected" },
        { label: "Updates", href: "/docs/updates", note: "Dated, failures included" },
        { label: "Data room", href: "/diligence", note: "Under NDA, after the public record" },
      ],
    },
    {
      label: "Lab",
      href: "/lab",
      items: [
        { label: "Impact lab", href: "/lab", note: "Strike a pad that learned" },
        { label: "Test", href: "/test", note: "How hard could a robot press?" },
        { label: "DK", href: "/dk", note: "Where is a model wrong?" },
        { label: "Kernel", href: "/kernel", note: "A robot's energy, bounded" },
        { label: "Playground", href: "/playground", note: "Recorded robot runs" },
      ],
    },
    {
      label: "Developers",
      href: "/developers",
      items: [
        { label: "SDK and API", href: "/developers", note: "First call, no key" },
        { label: "Docs", href: "/docs", note: "Start in three steps" },
        { label: "API reference", href: "/docs/api", note: "Every endpoint, its limit" },
        { label: "Agents (MCP)", href: "/docs/mcp", note: "The record as tools" },
      ],
    },
  ] as NavGroup[],
  // The header's one button runs a test (22 Dec 2026): the case is that anyone can check the work themselves. The data
  // room (under NDA) sits in the Results menu and the footer. Services sit in the footer only (8 Dec 2026).
  headerLinks: [{ label: "Company", href: "/faq#company" }],
  cta: "Run a test",
  ctaHref: "/test",
  secondary: { label: "Verified results", href: "/results" },
  footerTagline: "Research and invention for humanity's physical capabilities. Ambition and verified results, shown apart.",
  // Research pages (15 Dec 2026): the sourcing service's note stays on the service pages, where the service is offered.
  footerService: "Ittsui Works does research and invention in physical intelligence, robotics, computation and engineering.",
  // Footer columns (16 Dec 2026): research, building with it, the company, and the services apart.
  footerLinks: [
    { label: "HDPH-SE3 kernel", href: "/kernel", group: "research" },
    { label: "Playground", href: "/playground", group: "research" },
    { label: "Technical Note 00", href: "/notes/00-day0-audit", group: "research" },
    { label: "EU 2027", href: "/eu-2027", group: "research" },
    { label: "Task model", href: "/model", group: "research" },
    { label: "Task model tests", href: "/tests", group: "research" },
    { label: "Docs", href: "/docs", group: "build" },
    { label: "API reference", href: "/docs/api", group: "build" },
    { label: "Starter packs", href: "/docs/starter", group: "build" },
    { label: "Updates", href: "/docs/updates", group: "build" },
    { label: "Data room", href: "/diligence", group: "company" },
    { label: "FAQ and company", href: "/faq", group: "company" },
    { label: "Image credits", href: "/credits", group: "company" },
    { label: "Archive", href: "/archive", group: "company" },
    { label: "Recruiting and sourcing", href: "/services", group: "services" },
  ],
  home: {
    kicker: "Ittsui Works · Research and invention",
    mission: "Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention.",
    // The founder, 15 Dec 2026: surpassing ourselves, never a claim to be above others.
    pursue: "We investigate what does not yet exist, rather than exclusively improving what already exists. Our ambition is to surpass our own last result, not to claim we are ahead of anyone.",
    primary: "Verified results",
    secondary: "Research",
    ambitionLabel: "Ambition",
    ambitionTitle: "What does not yet exist.",
    ambitionText: "Our ambition. No result of ours reaches it yet.",
    levelsLink: "What we investigate",
    verifiedLabel: "Verified so far",
    verifiedTag: "simulation and public data",
    lineageAll: "All",
    lineageNone: "No result yet.",
    lineage: {
      learn: "L2 re-ran L1 on fresh seeds; L3 moved the pads to new jobs; L4 asked L3's question in electrical networks. L5 starts from L4.",
      robot: "R1 tested the next version after Day 0's two failed marks; R2 checked it between control steps and at a stiffer wall. Not run yet: T1, T2, another arm, any hardware.",
      contact: "The contact engine against 2,020 measured collisions: a straight line did better, so its calibration changed.",
      dk: "DK1's failed mark changed the engine; DK2 tested the fix. A flaw found in the held-out check changed it again; DK3 tested that. An outside review's findings, each checked on data first, changed it a third time; DK4 tested 1.3.0.",
      task: "On 151 real projects, a standard method won.",
    },
    openIn: "Open in Explore",
    all: "All results",
    noHardware: "No hardware test has been performed.",
    fieldsLabel: "Research",
    fieldsLine: "We investigate new forms of physical intelligence, robotics, computation and engineering without predetermined technological boundaries.",
  },
  verified: [
    { date: "22 Dec 2026", what: `${R2.kernel}, robot control between control steps`, result: `${R2.passed} / ${R2.total} frozen marks met; at a stiff wall the balance between steps went above 0.001 J once`, where: "simulation", href: "/results#r2" },
    { date: "22 Dec 2026", what: "DK4, DK 1.3.0 after an outside review", result: `${dk4.met} / ${dk4.of} frozen marks met; every confirmed flaw fixed; real patterns confirmed somewhat less often`, where: "simulation", href: "/dk#validation" },
    { date: "10 Dec 2026", what: "DK1 to DK3, does DK know when it is wrong?", result: `DK1 ${dk1.met} / ${dk1.of} frozen marks met (its honesty test flagged ${(dk1.marks.find((m) => !m.met)!.actual * 100).toFixed(2)} % of honest forecasters, mark 7 %); the fix, DK2: ${dk2.met} / ${dk2.of}; a flaw in the held-out check, fixed, DK3: ${dk3.met} / ${dk3.of}`, where: "simulation", href: "/dk#validation" },
    { date: "10 Dec 2026", what: "V1, Ittsui Test against measured robot collisions", result: `${Object.values(v1.marks).filter((m) => m.holds).length} / ${Object.keys(v1.marks).length} frozen marks met; without a cover the model held (${(v1.held_out.no_cover.engine_factor * 100).toFixed(1)} %), soft-cover credit did not`, where: "public measurements", href: "/test#v1" },
    { date: "9 Dec 2026", what: "L4, does L3's finding hold in electrical networks?", result: `no: ${L4.held} / ${L4.total} frozen marks met; the error's lean did not transfer`, where: "simulation", href: "/results#l4" },
    { date: "8 Dec 2026", what: "L3, a pad that keeps learning in a new job", result: `${L3.met} / ${L3.total} frozen marks met; heavier hits failed`, where: "simulation", href: "/results#l3" },
    { date: "8 Dec 2026", what: "L2, did L1 beat the exact gradient?", result: `no: ${L2.ratio.toFixed(2)}× on fresh seeds (mark 0.97×); none of 4 explanations held`, where: "simulation", href: "/results#l2" },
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
      now: `A simulated protective pad that changes itself from the impacts it receives (L1). Moved to a new job, it kept learning with no model: peak force ${L3.d(L3.job.edge.adapted, L3.job.edge.frozen)}% at the edge after 50 impacts (L3, ${L3.met} of ${L3.total} frozen marks).`,
      links: [{ label: "Impact lab", href: "/lab" }, { label: "Results", href: "/results#l1" }] as { label: string; href: string }[],
    },
    {
      name: "Robotics",
      status: "simulation",
      now: `HDPH-SE3, a control kernel that bounds a robot's energy: ${R1.passed} of ${R1.total} frozen marks met (R1); checked between control steps, ${R2.passed} of ${R2.total} (R2). Not tested on hardware.`,
      links: [
        { label: "Kernel", href: "/kernel" },
        { label: "Playground", href: "/playground" },
        { label: "EU 2027", href: "/eu-2027" },
      ],
    },
    {
      name: "Computation",
      status: "failed",
      now: `DK, which shows where a model is wrong: DK4 (version 1.3.0) met ${dk4.met} of ${dk4.of} frozen marks in simulation. Before it, a model of trade-work duration and risk: on 151 real projects a standard method beat it.`,
      links: [
        { label: "DK", href: "/dk" },
        { label: "Task model", href: "/model" },
        { label: "Tests", href: "/tests" },
        { label: "Recording protocol", href: "/protocol" },
      ],
    },
    { name: "Engineering", status: "open", now: "No result yet.", links: [] as { label: string; href: string }[] },
  ],
  research: {
    metaTitle: "Research | Ittsui Works",
    metaDescription: "Our main question now: can a material learn from what hits it? Watch it live, then every test so far, pass marks frozen before each run, failures kept. Also robotics, computation and engineering.",
    label: "Research",
    // Focus and demonstration (the founder, 15 Dec 2026): the question we work on now, running live, then the path.
    title: "Can a material learn from what hits it?",
    intro: "Our main question now. Below, it runs live in your browser.",
    pathTitle: "How the answer moved",
    next: { name: "L5", date: "next", question: "In L4's disordered network, two errors pulled in different directions. Where does each come from?", answer: "Not run yet. Prior work read; the pass marks are frozen before the run." },
    otherTitle: "Other lines",
    missionTitle: "Mission",
    mission:
      "Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention. We investigate new forms of physical intelligence, robotics, computation and engineering without predetermined technological boundaries. We have moved beyond recruitment. Neither labour shortages nor the existing robotic kernel defines our future.",
    fieldsTitle: "Where each field stands",
    demosTitle: "Tools built from this work",
    demos: [
      { label: "DK", text: "Discover something new, know when it is wrong: put any model's predictions next to what happened; see how wrong it is, whether its confidence is honest, and which patterns in its errors hold up. In your browser and by API.", href: "/dk" },
      { label: "Ittsui Test · Contact", text: "Robot-to-body contact forces with the robot's own reaction in the loop, the highest speed inside your limits, and reproducible evidence. Simulation, in your browser and by API.", href: "/test" },
      { label: "Impact lab", text: "Strike a pad that learned from its own impacts, then move it to a new job and see it adapt. Simulation, in your browser.", href: "/lab" },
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
    metaDescription: `Every pre-registered result, failures included. L1, 8 Dec 2026: a simulated material that learns from its own impacts met ${L1.passed} of ${L1.total} frozen marks. R1: ${R1.kernel} met ${R1.passed} of ${R1.total} frozen pass marks in simulation. L2: that lead did not replicate on fresh seeds (${L2.ratio.toFixed(2)}×). L3: moved to new jobs, the pad kept learning with no model (${L3.met} of ${L3.total} marks). L4: its error's lean did not transfer to electrical networks (${L4.held} of ${L4.total} marks). No hardware test. No fundamental invention claimed yet.`,
    label: "Results",
    title: "Verified results.",
    intro: "Pass marks frozen and hashed before each run. Each test ran once. Failures stay.",
    boardNote: "Each dot is one pass mark, frozen and hashed before the run. Filled: met. Ring: failed. Each test ran once; failures stay.",
    asked: "What was tested",
    notTitle: "Not achieved",
    not: ["A fundamental invention.", "Any hardware test.", "Any result outside simulation and public project data."],
    l4Label: "L4 · 9 Dec 2026",
    l4Title: "Does L3's finding hold in another physical system? Not by the frozen marks.",
    l4Intro: "L3 found that the error in the pad's own learning signal leans toward the average over many impacts. L4 asked the same question, with the same marks, in a different system: networks of nonlinear resistors that learn a task from examples by a published rule (coupled learning, Stern et al. 2021). Two layouts, 16 networks per condition, fresh seeds.",
    l4MatrixHead: "Frozen mark, for each network",
    l4Nets: { grid: "Grid, 25 nodes", disordered: "Disordered, 30 nodes" } as Record<string, string>,
    l4Notes: [
      `Not transferred. The lean toward the many-example average was weak in the grid (excess ${L4.ex(L4.arm.grid.rules.S1.excess)}, positive in ${L4.pct(L4.arm.grid.rules.S1.share_positive)}% of 192 examples; mark 0.03) and absent in the disordered network (${L4.ex(L4.arm.disordered.rules.S1.excess)}).`,
      `Grid: the network's own signal still learned ${L4.pct(1 - L4.arm.grid.rules.S2.ratio)}% better than random error at the same angle and matched the exact gradient (${L4.arm.grid.rules.S3.ratio.toFixed(2)}×). Learning cut the error by ${L4.pct(1 - L4.arm.grid.median_error.own / L4.arm.grid.median_error.before)}%.`,
      `Disordered: its own signal learned ${L4.pct(L4.arm.disordered.rules.S2.ratio - 1)}% worse than random error at the same angle and ${L4.pct(L4.arm.disordered.rules.S3.ratio - 1)}% worse than the exact gradient.`,
      `Observed, not a frozen claim: with the outputs moved only 1% of the way to their targets, the lean was ${L4.ex(L4.arm.grid.outputs_moved_1pct_excess)} (grid) and ${L4.ex(L4.arm.disordered.outputs_moved_1pct_excess)} (disordered). Moving them all the way shifted it toward the average in both; a second error, present even at small steps, pointed away from it in the disordered network.`,
      "L3's result stands for the impact lattice; it is not a general property of physical learning signals. Next: separate the two errors in the disordered network.",
    ],
    l4Credit: "Closest published work: Stern, Hexner, Rocks & Liu (PRX 2021), the learning rule tested here; Dillavou et al. (PR Applied 2022; PNAS 2024), the rule in hardware; Laborieux et al. (2021); Litman (arXiv 2511.22024), a reported advantage of finite contrasts. No novelty claimed. Simulation only; no hardware.",
    l4Data: { learning: "Learning test, every network (CSV)", error_structure: "Error structure, every example (CSV)" },
    l3Label: "L3 · 8 Dec 2026",
    l3Title: `Moved to a new job, the pad keeps learning from its impacts: ${L3.met} of ${L3.total} frozen marks met.`,
    l3Intro: "The eight L1 pads, moved to three jobs they never trained for. Each kept learning from 50 impacts there, with no model of itself or of the new impacts. Compared on 32 unseen impacts per job with the pad left as it was, with adaptation by the exact gradient (which needs a model) and with the best uniform pad for that job. Then: is the error in its own learning signal random?",
    l3MatrixHead: "Frozen mark, for each job",
    l3Jobs: { edge: "Edge hits", spot: "One spot", heavier: "Heavier hits" } as Record<string, string>,
    l3Notes: [
      `Edge hits: peak force ${L3.d(L3.job.edge.adapted, L3.job.edge.frozen)}% after 50 impacts. The pad started ${L3.d(L3.job.edge.frozen, L3.job.edge.best_uniform)}% against the best uniform pad and ended ${L3.d(L3.job.edge.adapted, L3.job.edge.best_uniform)}%. Exact-gradient adaptation: ${L3.d(L3.job.edge.exact_adapted, L3.job.edge.frozen)}%.`,
      `One spot: ${L3.d(L3.job.spot.adapted, L3.job.spot.frozen)}%; exact-gradient adaptation ${L3.d(L3.job.spot.exact_adapted, L3.job.spot.frozen)}%.`,
      `Failed: heavier hits, ${L3.d(L3.job.heavier.adapted, L3.job.heavier.frozen)}% (mark −5%). The pad bottoms out; exact-gradient adaptation did no better (${L3.d(L3.job.heavier.exact_adapted, L3.job.heavier.frozen)}%).`,
      `Per pad: ${L3.job.edge.pads_worse} of 8 got worse at the edge, ${L3.job.spot.pads_worse} at one spot, ${L3.job.heavier.pads_worse} on heavier hits.`,
      `It kept its first job: on the original impacts, at most +${L3.memoryMax.toFixed(1)}% after any new job. No cell crushed.`,
      `The error in its own learning signal is not random: it leans toward the average over many impacts (excess ${L3.structure.excess_stiffness.toFixed(3)} stiffness, ${L3.structure.excess_damping.toFixed(3)} damping). Random error at the same angle learned ${Math.round((1 / L3.s2 - 1) * 100)}% worse; its own signal matched the exact gradient (${L3.s3.toFixed(2)}×).`,
      "Not a new principle: an error that leans toward the expected gradient is known to help. Measured here: a material's own signal has it.",
    ],
    l3Credit: "Closest published work: Chen et al. (arXiv 2510.06442, 2025), model-free adaptation of a metamaterial to unknown loads; Li & Mao (arXiv 2404.15471, 2024), retraining after the task changes; Lee, Mulder & Hopkins (Science Robotics, 2022); adaptive impact absorption (Holnicki-Szulc and colleagues); Suh et al. (ICML 2022). No novelty claimed. Simulation only; no hardware.",
    l3Data: { new_job: "Unseen impacts of each new job, every pad and stage (CSV)", original_range: "Original impacts, after each new job (CSV)", error_structure: "Error structure, every impact (CSV)", learning: "Learning test, every material (CSV)" },
    l2Label: "L2 · 8 Dec 2026",
    l2Title: "Did the learned pad really beat the exact gradient? Not on fresh seeds.",
    l2Intro: `In L1 the pad that learned from its own impacts reached ${L1.oracleRatio.toFixed(2)}× the peak force of a pad designed with the exact gradient. L2 asked why: fresh seeds, matched objectives, the same impacts and step sizes for every pad, four explanations, each with a rule frozen before the run.`,
    l2Notes: [
      `Not replicated: ${L2.ratio.toFixed(2)}× (frozen mark 0.97×). L1's lead was most likely chance: one training sequence, ${L2.materials} materials.`,
      `What holds: with no model of the pad, learning from its own impacts matched the exact gradient and cut peak force on ${L2.impacts} harder unseen impacts by ${L2.cut}% against the best uniform pad and ${L2.cutBudget}% against the uniform pad with the same budget.`,
      `Training on the true peak, the measure itself, was worse than training on its smooth version: +${L2.truePeakExact}% with the exact gradient, +${L2.truePeakLearned}% learned. Known from the smoothing literature.`,
      `None of the four explanations held. Random error of the same size cost the exact gradient ${L2.noise}%; the learned pad's own error cost nothing measurable. Why is not yet tested.`,
    ],
    l2Credit: "Closest published work: Suh, Simchowitz, Zhang & Tedrake (ICML 2022, arXiv 2202.00817); Suh et al. (arXiv 2109.05143); Metz et al. (2021). No novelty claimed. Simulation only; no hardware.",
    l2Data: { heldout: "Unseen impacts, every material (CSV)", agreement: "Agreement with the many-impact average (CSV)", perturbation: "Perturbation test, every material (CSV)" },
    rule: "Frozen rule",
    holds: "Held",
    l1Label: "L1 · 8 Dec 2026",
    l1Title: `A simulated material that learns from its own impacts: ${L1.passed} of ${L1.total} frozen pass marks met.`,
    l1Intro: "A protective lattice of springs and dampers, in simulation. After each impact, every bond changes its own stiffness and damping from what it recorded itself, plus one force signal from the floor and one shared scale. The goal: a lower peak force on impacts it has never seen.",
    l1Notes: [
      `Peak force on ${L1.impacts} unseen impacts, median of ${L1.materials} materials: ${L1.peak.toFixed(2)}, against ${L1.bestUniform.toFixed(2)} for the best uniform material (−${L1.cut}%) and ${L1.atBudget.toFixed(2)} for the uniform material with the same budget (−${L1.cutBudget}%).`,
      `Failed: on moderate impacts, agreement with the exact gradient was ${M1.T2.l1_cos_k.toFixed(2)} for stiffness; the frozen mark was 0.85.`,
      `On the hardest impacts (about half the pad crushed) agreement fell to ${L1.deep.l1_k.toFixed(2)} and ${L1.deep.l1_c.toFixed(2)}, below Li & Mao's method (${L1.deep.lm_k.toFixed(2)}, ${L1.deep.lm_c.toFixed(2)}). Information only, no mark.`,
      `Not replicated: here the material learned a lower peak force than the exact-gradient reference (${L1.oracleRatio.toFixed(2)}×). On fresh seeds in L2 it was ${L2.ratio.toFixed(2)}× (frozen mark 0.97×): equal, not better.`,
    ],
    l1Credit: "Closest published work: Li & Mao (arXiv 2609.05977, 2026), exact for linear networks, compared here outside that setting; Bösch et al. (arXiv 2608.11585, 2026); López-Pastor & Marquardt (Phys. Rev. X 13, 031020, 2023). We claim no novelty over them. Simulation only; no hardware.",
    l1Data: { heldout: "Unseen impacts, every material (CSV)", agreement: "Gradient agreement, every material (CSV)" },
    r2Label: "R2 · 22 Dec 2026",
    r2Title: `Between control steps: ${R2.passed} of ${R2.total} frozen marks met. One failed, at the stiffer wall.`,
    r2Intro: "R1's test (push, then the wall vanishes) with its own lock and new seeds. The simulated robot now moves in 0.1 ms steps while each command is held for 1 ms, and the energy balance is also checked between commands, every 0.1 ms. Two walls: R1's and one 20 times stiffer. HDPH-SE3 v0.3, 50 runs per wall; v0.2 on the same runs for comparison.",
    r2Notes: [
      `Failed: at the stiffer wall the balance between control steps went above 0.001 J in ${R2.overStiff} of ${R2.runs} runs (worst ${mJ(R2.betweenMax[1])} mJ; median ${(R2.betweenMedianStiff * 1000).toFixed(4)} mJ). At R1's wall the worst was ${mJ(R2.betweenMax[0])} mJ.`,
      `At every control step the balance held (worst ${R2.sampleMax.toExponential(1)} J) and the continuous check was 0 J in all ${2 * R2.runs} runs: the excess between steps is paid back at the next step.`,
      `v0.2 on the same runs: the same figures between steps, so the excess comes from holding each command for 1 ms, not from v0.3's change. Its continuous check was above 0 J in ${R2.v02Cont[0]} and ${R2.v02Cont[1]} of ${R2.runs} runs; v0.3 in none.`,
      `Contact force, reported, not judged: up to ${kN(R2.forceMax[1])} N at the stiffer wall, ${kN(R2.forceMax[0])} N at R1's.`,
      "Next: close the gap between control steps, under a new lock.",
    ],
    r2Credit: "Why a command held between samples can add energy, and published remedies: Colgate & Schenkel (J. Robotic Systems 1997); Stramigioli, Secchi, van der Schaft & Fantuzzi (IEEE T-RO 2005); Kim & Ryu (IJRR 2010). No novelty claimed. Simulation only; no hardware.",
    r2Data: "R2 per-run data, both walls, v0.3 and v0.2 (CSV)",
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
    { label: "探索", href: "/explore" },
    { label: "開発者", href: "/developers" },
    { label: "技術ノート", href: "/notes/00-day0-audit" },
  ],
  groups: [
    {
      label: "研究",
      href: "/research",
      items: [
        { label: "ミッション", href: "/", note: "目指すもの" },
        { label: "研究", href: "/research", note: "いまの中心の問い" },
        { label: "技術ノート00", href: "/notes/00-day0-audit", note: "Day 0 の監査" },
      ],
    },
    {
      label: "結果",
      href: "/results",
      items: [
        { label: "すべての結果", href: "/results", note: "固定した試験すべて。不合格も" },
        { label: "探索", href: "/explore", note: "記録を、つながりで" },
        { label: "更新", href: "/docs/updates", note: "日付つき。不合格も" },
        { label: "データルーム（英語）", href: "/diligence", note: "NDAのもとで。まず公開記録を" },
      ],
    },
    {
      label: "ラボ",
      href: "/lab",
      items: [
        { label: "インパクト・ラボ", href: "/lab", note: "学んだパッドを打つ" },
        { label: "テスト", href: "/test", note: "ロボットはどれだけ強く押しうるか" },
        { label: "DK", href: "/dk", note: "モデルはどこで外れるか" },
        { label: "カーネル（英語）", href: "/kernel", note: "ロボットのエネルギーを制限する" },
        { label: "プレイグラウンド（英語）", href: "/playground", note: "記録したロボットの実行" },
      ],
    },
    {
      label: "開発者",
      href: "/developers",
      items: [
        { label: "SDKとAPI", href: "/developers", note: "最初の呼び出しはキー不要" },
        { label: "ドキュメント", href: "/docs", note: "3つの手順で始める" },
        { label: "APIリファレンス（英語）", href: "/docs/api", note: "すべてのエンドポイントと上限" },
        { label: "エージェント（MCP）", href: "/docs/mcp", note: "記録を道具として" },
      ],
    },
  ] as NavGroup[],
  headerLinks: [{ label: "会社概要", href: "/faq#company" }],
  cta: "テストを実行",
  ctaHref: "/test",
  secondary: { label: "検証済みの結果", href: "/results" },
  footerTagline: "人類の物理的な能力を高める、研究と発明。目標と検証済みの結果を分けて示します。",
  footerService: "一対ワークスは、フィジカル・インテリジェンス、ロボティクス、計算、エンジニアリングの研究と発明を行っています。",
  footerLinks: [
    { label: "技術ノート00", href: "/notes/00-day0-audit", group: "research" },
    { label: "作業モデル", href: "/model", group: "research" },
    { label: "作業モデルの検証", href: "/tests", group: "research" },
    { label: "記録プロトコル", href: "/protocol", group: "research" },
    { label: "ドキュメント", href: "/docs", group: "build" },
    { label: "APIリファレンス（英語）", href: "/docs/api", group: "build" },
    { label: "スターターパック", href: "/docs/starter", group: "build" },
    { label: "更新", href: "/docs/updates", group: "build" },
    { label: "データルーム", href: "/diligence", group: "company" },
    { label: "よくあるご質問・会社概要", href: "/faq", group: "company" },
    { label: "画像クレジット", href: "/credits", group: "company" },
    { label: "アーカイブ", href: "/archive", group: "company" },
    { label: "サービス（協力会社のご紹介ほか）", href: "/services", group: "services" },
  ],
  home: {
    kicker: "一対ワークス・研究と発明",
    mission: "私たちの使命は、科学と技術の根本的な発明によって、人類の物理的な能力を高めることです。",
    pursue: "既にあるものの改良だけにとどまらず、まだ存在しないものを探究します。目指すのは自らの前回の結果を超えることであり、誰かより先を行くと主張することではありません。",
    primary: "検証済みの結果",
    secondary: "研究",
    ambitionLabel: "目標",
    ambitionTitle: "まだ存在しないもの。",
    ambitionText: "私たちの目標です。まだ達成した結果はありません。",
    levelsLink: "研究の内容",
    verifiedLabel: "これまでに検証したこと",
    verifiedTag: "シミュレーションと公開データのみ",
    lineageAll: "すべて",
    lineageNone: "まだ結果はありません。",
    lineage: {
      learn: "L2は新しいシード値でL1をやり直し、L3はパッドを新しい仕事に移し、L4はL3の問いを電気回路網で問いました。L5はL4から始まります。",
      robot: "R1は、Day 0の二つの不合格のあと、次のバージョンを試験しました。R2は制御周期の間と、より硬い壁で確かめました。T1、T2、別のアーム、実機での試験は未実施です。",
      contact: "実測された2,020回の衝突と接触エンジンの比較：直線のほうが良かったため、校正を変えました。",
      dk: "DK1の不合格でエンジンを変え、DK2でその修正を試験しました。別のデータでの確認に欠陥が見つかり再び変え、DK3で試験しました。外部レビューの指摘をそれぞれデータで確かめて三度目の変更をし、DK4で1.3.0を試験しました。",
      task: "実際の151件では、標準手法が上回りました。",
    },
    openIn: "探索で開く",
    all: "すべての結果",
    noHardware: "実機での試験は行っていません。",
    fieldsLabel: "研究",
    fieldsLine: "フィジカル・インテリジェンス、ロボティクス、計算、エンジニアリングの新しいかたちを、技術の境界をあらかじめ定めずに探究します。",
  },
  verified: [
    { date: "2026年12月22日", what: `${R2.kernel}（制御周期の間のロボット制御）`, result: `事前に固定した${R2.total}項目の基準のうち${R2.passed}項目を達成。硬い壁で、周期の間の収支が一度0.001 Jを超えました`, where: "シミュレーション", href: "/results#r2" },
    { date: "2026年12月22日", what: "DK4：外部レビュー後のDK 1.3.0", result: `事前に固定した${dk4.of}項目の基準のうち${dk4.met}項目を達成。確かめた欠陥はすべて修正。本当のパターンの確認はやや減少`, where: "シミュレーション", href: "/dk#validation" },
    { date: "2026年12月10日", what: "DK1〜DK3：DKは自らの誤りを見分けられるか", result: `DK1は事前に固定した${dk1.of}項目のうち${dk1.met}項目を達成（正直な予報者の${(dk1.marks.find((m) => !m.met)!.actual * 100).toFixed(2)} %を誤って指摘、基準は7 %）。DK2で正確な検定を試験し${dk2.of}項目中${dk2.met}項目を達成。DK3で別のデータでの確認の欠陥を修正し${dk3.of}項目中${dk3.met}項目を達成`, where: "シミュレーション", href: "/dk#validation" },
    { date: "2026年12月10日", what: "V1：Ittsui Test と実測されたロボット衝突力の比較", result: `事前に固定した${Object.keys(v1.marks).length}項目の基準のうち${Object.values(v1.marks).filter((m) => m.holds).length}項目を達成。カバーなしではモデルが成立（誤差中央値 ${(v1.held_out.no_cover.engine_factor * 100).toFixed(1)} %）、柔らかいカバーの効果の見積もりは不成立`, where: "公開実測データ", href: "/test#v1" },
    { date: "2026年12月9日", what: "L4：L3の発見は電気回路網でも成り立つか", result: `いいえ：事前に固定した${L4.total}項目の基準のうち${L4.held}項目を達成。誤差の偏りは移らず`, where: "シミュレーション", href: "/results#l4" },
    { date: "2026年12月8日", what: "L3：新しい仕事でも学び続けるパッド", result: `事前に固定した${L3.total}項目の基準のうち${L3.met}項目を達成。より重い衝撃は不合格`, where: "シミュレーション", href: "/results#l3" },
    { date: "2026年12月8日", what: "L2：L1は正確な勾配を上回ったのか", result: `いいえ。新しいシード値で${L2.ratio.toFixed(2)}倍（基準0.97倍）。四つの説明はどれも不成立`, where: "シミュレーション", href: "/results#l2" },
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
      now: `受けた衝撃から自らを変える保護パッドのシミュレーション（L1）。新しい仕事に移しても、モデルなしに学び続けました。端への衝撃50回のあと、ピーク力は${L3.d(L3.job.edge.adapted, L3.job.edge.frozen)}%（L3、事前に固定した${L3.total}項目の基準のうち${L3.met}項目を達成）。`,
      links: [{ label: "インパクト・ラボ", href: "/lab" }, { label: "結果", href: "/results#l1" }],
    },
    {
      name: "ロボティクス",
      status: "simulation",
      now: `ロボットのエネルギーを制限する制御カーネルHDPH-SE3：事前に固定した${R1.total}項目の基準のうち${R1.passed}項目を達成（R1）。制御周期の間の確認では${R2.total}項目中${R2.passed}項目（R2）。実機では未試験です。`,
      links: [{ label: "技術ノート00", href: "/notes/00-day0-audit" }],
    },
    {
      name: "計算",
      status: "failed",
      now: `モデルの誤りを示すDK：DK4（1.3.0）はシミュレーションで、事前に固定した${dk4.of}項目の基準のうち${dk4.met}項目を達成。その前の、現場作業の工期とリスクのモデルは、実際の151件で標準手法に及びませんでした。`,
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
    metaDescription: "いま取り組む問い：材料は、ぶつかるものから学べるか。ライブで動くシミュレーションと、これまでのすべての試験（合格基準は実行前に固定、不合格も掲載）。ロボティクス、計算、エンジニアリングも。",
    label: "研究",
    title: "材料は、ぶつかるものから学べるか。",
    intro: "いま中心に取り組んでいる問いです。下で、ブラウザの中でライブに動いています。",
    pathTitle: "答えの歩み",
    next: { name: "L5", date: "次", question: "L4の不規則な回路網では、二つの誤差が別々の方向を向いていました。それぞれ何から生じるのか。", answer: "未実施です。先行研究は確認済み。合格基準は実行前に固定します。" },
    otherTitle: "そのほかの研究",
    missionTitle: "使命",
    mission:
      "私たちの使命は、科学と技術の根本的な発明によって、人類の物理的な能力を高めることです。フィジカル・インテリジェンス、ロボティクス、計算、エンジニアリングの新しいかたちを、技術の境界をあらかじめ定めずに探究します。私たちは人材紹介の段階を越えました。人手不足も、既存のロボット制御カーネルも、私たちの未来を決めるものではありません。",
    fieldsTitle: "各領域の現在地",
    demosTitle: "この研究から生まれた道具",
    demos: [
      { label: "DK", text: "モデルの予測と実際の結果を並べ、どれだけ外れたか、自信は正直か、誤差のどのパターンが別のデータでも成り立つかを示します。ブラウザ内とAPIで動きます。", href: "/dk" },
      { label: "Ittsui Test · 接触", text: "ロボットと人体の接触力を、ロボット自身の検知・遅れ・制動を含めて計算します。限度内の最高速度と、再現できる証拠つき。シミュレーションです。", href: "/test" },
      { label: "インパクト・ラボ", text: "自らの衝撃から学んだパッドを打ち、新しい仕事に移して適応を確かめられます。ブラウザで動くシミュレーションです。", href: "/lab" },
      { label: "作業モデル", text: "ブラウザ内で動きます。実際のプロジェクトでは不合格でしたが、公開しています。", href: "/model" },
      { label: "プレイグラウンド（英語）", text: "ロボットの記録済みの試行を再生します。シミュレーションです。", href: "/playground" },
    ],
    rulesTitle: "結果の扱い",
    rules: ["合格基準は実行前に固定し、ハッシュ値を記録します。各試験は一度だけ実行します。", "不合格の結果も公開したままにします。", "シミュレーションはシミュレーション、目標は目標と明記します。"],
  },
  results: {
    metaTitle: "検証済みの結果｜一対ワークス",
    metaDescription: `事前登録したすべての結果を、不合格も含めて掲載します。L1（2026年12月8日）：自らの衝撃から学ぶ材料のシミュレーションが、${L1.total}項目中${L1.passed}項目を達成。R1：${R1.kernel}は事前に固定した${R1.total}項目の基準のうち${R1.passed}項目を達成（シミュレーション）。L2：その差は新しいシード値では再現しませんでした（${L2.ratio.toFixed(2)}倍）。L3：新しい仕事に移しても、モデルなしに学び続けました（${L3.total}項目中${L3.met}項目）。L4：その誤差の偏りは電気回路網には移りませんでした（${L4.total}項目中${L4.held}項目）。実機での試験はなく、根本的な発明の達成も主張していません。`,
    label: "結果",
    title: "検証済みの結果。",
    intro: "合格基準は実行前に固定し、ハッシュ値を記録しました。各試験は一度だけ実行し、不合格もそのまま掲載しています。",
    boardNote: "点ひとつが、実行前に固定しハッシュ値を記録した合格基準ひとつです。塗りつぶしは達成、輪は不合格。各試験は一度だけ実行し、不合格もそのまま掲載しています。",
    asked: "試験の内容",
    notTitle: "未達成",
    not: ["根本的な発明。", "実機での試験。", "シミュレーションと公開プロジェクトデータ以外での結果。"],
    l4Label: "L4・2026年12月9日",
    l4Title: "L3の発見は、別の物理系でも成り立つか。固定した基準では、成り立ちませんでした。",
    l4Intro: "L3では、パッド自身の学習信号の誤差が、多くの衝撃の平均の方向に偏っていました。L4では同じ問いを同じ基準で、別の系で調べました。非線形の抵抗からなる回路網が、公表された規則（結合学習、Stern ほか 2021年）で例から課題を学びます。二つの配置、条件ごとに16個の回路網、新しいシード値。",
    l4MatrixHead: "固定した基準（回路網ごと）",
    l4Nets: { grid: "格子、25ノード", disordered: "不規則、30ノード" } as Record<string, string>,
    l4Notes: [
      `移りませんでした。多くの例の平均への偏りは、格子では弱く（超過分${L4.ex(L4.arm.grid.rules.S1.excess)}、192例中${L4.pct(L4.arm.grid.rules.S1.share_positive)}%が正。基準は0.03）、不規則な回路網ではありませんでした（${L4.ex(L4.arm.disordered.rules.S1.excess)}）。`,
      `格子：自らの信号は、同じ角度のランダムな誤差より${L4.pct(1 - L4.arm.grid.rules.S2.ratio)}%良く学び、正確な勾配と同等でした（${L4.arm.grid.rules.S3.ratio.toFixed(2)}倍）。学習で誤差は${L4.pct(1 - L4.arm.grid.median_error.own / L4.arm.grid.median_error.before)}%減りました。`,
      `不規則：自らの信号は、同じ角度のランダムな誤差より${L4.pct(L4.arm.disordered.rules.S2.ratio - 1)}%、正確な勾配より${L4.pct(L4.arm.disordered.rules.S3.ratio - 1)}%悪く学びました。`,
      `観察であり、固定した主張ではありません。出力を目標まで1%だけ動かした場合、偏りは格子で${L4.ex(L4.arm.grid.outputs_moved_1pct_excess)}、不規則で${L4.ex(L4.arm.disordered.outputs_moved_1pct_excess)}でした。目標まで動かすと、どちらでも平均の方向へずれました。小さく動かしても残る別の誤差は、不規則な回路網では平均と逆の方向を向いていました。`,
      "L3の結果は衝撃を受ける格子について成り立ちますが、物理的な学習信号に一般的な性質ではありません。次は、不規則な回路網で二つの誤差を切り分けます。",
    ],
    l4Credit: "最も近い既存研究：Stern, Hexner, Rocks & Liu（PRX 2021。ここで試した学習規則）、Dillavou ほか（PR Applied 2022、PNAS 2024。その規則の実機）、Laborieux ほか（2021年）、Litman（arXiv 2511.22024。有限の差分の利点の報告）。新規性は主張しません。シミュレーションのみで、実機の試験はありません。",
    l4Data: { learning: "学習試験、全回路網（CSV）", error_structure: "誤差の構造、全例（CSV）" },
    l3Label: "L3・2026年12月8日",
    l3Title: `新しい仕事に移しても、パッドは衝撃から学び続けました。事前に固定した${L3.total}項目の基準のうち${L3.met}項目を達成。`,
    l3Intro: "L1の8個のパッドを、学習していない三つの仕事に移しました。それぞれ、そこで受けた50回の衝撃から、自分のモデルも新しい衝撃のモデルもなしに学び続けます。各仕事の未経験の32回の衝撃で、そのままのパッド、正確な勾配による適応（モデルが必要）、その仕事で最良の均一なパッドと比べました。さらに、自らの学習信号の誤差はランダムなのかを調べました。",
    l3MatrixHead: "固定した基準（仕事ごと）",
    l3Jobs: { edge: "端への衝撃", spot: "一点への衝撃", heavier: "より重い衝撃" },
    l3Notes: [
      `端への衝撃：50回のあと、ピーク力は${L3.d(L3.job.edge.adapted, L3.job.edge.frozen)}%。最良の均一なパッドと比べて、始めは${L3.d(L3.job.edge.frozen, L3.job.edge.best_uniform)}%、終わりは${L3.d(L3.job.edge.adapted, L3.job.edge.best_uniform)}%。正確な勾配による適応は${L3.d(L3.job.edge.exact_adapted, L3.job.edge.frozen)}%。`,
      `一点への衝撃：${L3.d(L3.job.spot.adapted, L3.job.spot.frozen)}%。正確な勾配による適応は${L3.d(L3.job.spot.exact_adapted, L3.job.spot.frozen)}%。`,
      `不合格：より重い衝撃では${L3.d(L3.job.heavier.adapted, L3.job.heavier.frozen)}%（基準は−5%）。パッドが底まで潰れ、正確な勾配による適応も同程度でした（${L3.d(L3.job.heavier.exact_adapted, L3.job.heavier.frozen)}%）。`,
      `パッドごとに見ると、悪化したのは端への衝撃で8個中${L3.job.edge.pads_worse}個、一点への衝撃で${L3.job.spot.pads_worse}個、より重い衝撃で${L3.job.heavier.pads_worse}個です。`,
      `元の仕事も保ちました。どの新しい仕事のあとでも、元の範囲の衝撃で最大+${L3.memoryMax.toFixed(1)}%。潰れたセルはありません。`,
      `自らの学習信号の誤差はランダムではありません。多くの衝撃の平均の方向に偏っています（超過分：剛性${L3.structure.excess_stiffness.toFixed(3)}、減衰${L3.structure.excess_damping.toFixed(3)}）。同じ角度のランダムな誤差では学習が${Math.round((1 / L3.s2 - 1) * 100)}%悪くなり、自らの信号は正確な勾配と同等でした（${L3.s3.toFixed(2)}倍）。`,
      "新しい原理ではありません。期待される勾配の方向に偏った誤差が役立つことは知られています。ここで測ったのは、材料自身の信号がその性質を持つことです。",
    ],
    l3Credit: "最も近い既存研究：Chen ほか（arXiv 2510.06442、2025年。未知の荷重へのモデルなしの適応）、Li & Mao（arXiv 2404.15471、2024年。課題が変わったあとの再学習）、Lee, Mulder & Hopkins（Science Robotics、2022年）、適応型衝撃吸収（Holnicki-Szulc ほか）、Suh ほか（ICML 2022）。新規性は主張しません。シミュレーションのみで、実機の試験はありません。",
    l3Data: { new_job: "新しい仕事ごとの未経験の衝撃、全パッド・全段階（CSV）", original_range: "新しい仕事のあとの元の範囲の衝撃（CSV）", error_structure: "誤差の構造、全衝撃（CSV）", learning: "学習の試験、全材料（CSV）" },
    l2Label: "L2・2026年12月8日",
    l2Title: "学んだパッドは、本当に正確な勾配を上回ったのか。新しいシード値では、上回りませんでした。",
    l2Intro: `L1では、自らの衝撃から学んだパッドのピーク力が、正確な勾配で設計したパッドの${L1.oracleRatio.toFixed(2)}倍でした。L2ではその理由を調べました。新しいシード値、同じ目的関数、すべてのパッドで同じ衝撃と同じ更新幅を使い、四つの説明それぞれに、実行前に固定した基準を設けました。`,
    l2Notes: [
      `再現せず：${L2.ratio.toFixed(2)}倍（固定した基準は0.97倍）。L1での差は、おそらく偶然です（学習の系列は一つ、材料は${L2.materials}個）。`,
      `確かなこと：パッドのモデルなしに自らの衝撃から学ぶ方法は、正確な勾配と同等でした。より強い未経験の${L2.impacts}回の衝撃で、ピーク力は最良の均一なパッドより${L2.cut}%、同じ予算の均一なパッドより${L2.cutBudget}%低くなりました。`,
      `評価の指標そのものである本当のピークで学習すると、滑らかなピークで学習するより悪くなりました（正確な勾配で+${L2.truePeakExact}%、自ら学ぶ方法で+${L2.truePeakLearned}%）。平滑化の研究で知られていることです。`,
      `四つの説明はどれも成り立ちませんでした。同じ大きさのランダムな誤差は正確な勾配の結果を${L2.noise}%悪くしましたが、学んだパッド自身の誤差では測れるほどの損失はありませんでした。その理由はまだ試験していません。`,
    ],
    l2Credit: "最も近い既存研究：Suh, Simchowitz, Zhang & Tedrake（ICML 2022、arXiv 2202.00817）、Suh ほか（arXiv 2109.05143）、Metz ほか（2021年）。新規性は主張しません。シミュレーションのみで、実機の試験はありません。",
    l2Data: { heldout: "未経験の衝撃、全材料（CSV）", agreement: "多くの衝撃の平均との一致度（CSV）", perturbation: "乱れを加えた試験、全材料（CSV）" },
    rule: "固定した基準",
    holds: "成立",
    l1Label: "L1・2026年12月8日",
    l1Title: `自らの衝撃から学ぶ材料（シミュレーション）：事前に固定した${L1.total}項目の基準のうち${L1.passed}項目を達成。`,
    l1Intro: "ばねとダンパーでできた保護用の格子を、シミュレーションで試験しました。衝撃を受けるたびに、各結合は自ら記録したものと、床からの一つの力の信号、共通の一つの尺度だけを使って、自分の剛性と減衰を変えます。目標は、経験していない衝撃でのピーク力を下げることです。",
    l1Notes: [
      `経験していない${L1.impacts}回の衝撃でのピーク力（${L1.materials}個の材料の中央値）：${L1.peak.toFixed(2)}。最良の均一な材料は${L1.bestUniform.toFixed(2)}（−${L1.cut}%）、同じ予算の均一な材料は${L1.atBudget.toFixed(2)}（−${L1.cutBudget}%）。`,
      `不合格：中程度の衝撃で、剛性の勾配の一致度は${M1.T2.l1_cos_k.toFixed(2)}でした。固定した基準は0.85です。`,
      `最も強い衝撃（パッドの約半分がつぶれる）では一致度が${L1.deep.l1_k.toFixed(2)}と${L1.deep.l1_c.toFixed(2)}に下がり、Li & Mao の方法（${L1.deep.lm_k.toFixed(2)}、${L1.deep.lm_c.toFixed(2)}）を下回りました。参考値で、基準はありません。`,
      `再現せず：ここでは、正確な勾配を使う参照よりも低いピーク力を学習しました（${L1.oracleRatio.toFixed(2)}倍）。L2で新しいシード値を使うと${L2.ratio.toFixed(2)}倍（固定した基準は0.97倍）。同等であり、上回ってはいません。`,
    ],
    l1Credit: "最も近い既存研究：Li & Mao（arXiv 2609.05977、2026年。線形のネットワークで正確。ここではその範囲外で比較）、Bösch ほか（arXiv 2608.11585、2026年）、López-Pastor & Marquardt（Phys. Rev. X 13, 031020、2023年）。これらに対する新規性は主張しません。シミュレーションのみで、実機の試験はありません。",
    l1Data: { heldout: "未経験の衝撃、全材料（CSV）", agreement: "勾配の一致度、全材料（CSV）" },
    r2Label: "R2・2026年12月22日",
    r2Title: `制御周期の間：事前に固定した${R2.total}項目の基準のうち${R2.passed}項目を達成。1項目は、より硬い壁で不合格。`,
    r2Intro: "R1の試験（押したあと、壁が消える）を、独自のロックと新しいシード値で。シミュレーションのロボットは0.1 msごとに動き、各指令は1 ms保持されます。エネルギー収支は指令の間でも0.1 msごとに確かめます。壁は二つ：R1の壁と、その20倍硬い壁。HDPH-SE3 v0.3、壁ごとに50回。比較のため同じ試行でv0.2も。",
    r2Notes: [
      `不合格：より硬い壁で、制御周期の間の収支が${R2.runs}回中${R2.overStiff}回、0.001 Jを超えました（最大${mJ(R2.betweenMax[1])} mJ、中央値${(R2.betweenMedianStiff * 1000).toFixed(4)} mJ）。R1の壁では最大${mJ(R2.betweenMax[0])} mJ。`,
      `各制御周期の時点では収支が成立し（最大${R2.sampleMax.toExponential(1)} J）、連続時間の検査は${2 * R2.runs}回すべてで0 J。周期の間の超過は、次の周期で埋め合わされます。`,
      `同じ試行でのv0.2：周期の間の数値は同じでした。超過は各指令を1 ms保持することから生じ、v0.3の変更によるものではありません。v0.2の連続時間の検査は${R2.runs}回中${R2.v02Cont[0]}回と${R2.v02Cont[1]}回で0 Jを超え、v0.3は0回。`,
      `接触力（記録のみ、判定なし）：より硬い壁で最大${kN(R2.forceMax[1])} N、R1の壁で${kN(R2.forceMax[0])} N。`,
      "次：制御周期の間のずれを、新しいロックのもとで埋めます。",
    ],
    r2Credit: "サンプルの間に保持した指令がエネルギーを加えうる理由と、公表された対策：Colgate & Schenkel（J. Robotic Systems 1997）、Stramigioli, Secchi, van der Schaft & Fantuzzi（IEEE T-RO 2005）、Kim & Ryu（IJRR 2010）。新規性は主張しません。シミュレーションのみで、実機の試験はありません。",
    r2Data: "R2の試行ごとのデータ、両方の壁、v0.3とv0.2（CSV）",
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
export const RESEARCH_PATHS = ["/", "/research", "/lab", "/test", "/dk", "/results", "/explore", "/developers", "/docs", "/docs/api", "/docs/mcp", "/docs/sdk", "/docs/updates", "/docs/data", "/docs/starter", "/kernel", "/notes/00-day0-audit", "/playground", "/eu-2027", "/diligence", "/model", "/model/report", "/tests", "/protocol", "/human", "/credits", "/archive"];
