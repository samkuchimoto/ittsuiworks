/**
 * Ittsui Works, HDPH-SE3 (7 Dec 2026, Samuel: implement the blueprint).
 * The 7 Dec 2026 blueprint's site: Kernel | Playground | Notes | EU 2027 | Diligence, a paper page with a graphite console,
 * only numbers the Day-0 runs produced, labelled as simulation, failures included. Changed from the blueprint, for
 * truth: "energy-bounded", never "certified" or "certifiable" (nothing has been certified); the playground replays the
 * recorded official runs instead of a live in-browser kernel (no kernel code before a patent filing).
 * Samuel's kicker, his mission and his Tokyo photos stay. English only; the Japanese site is unchanged.
 */
import day0 from "@/lib/hdph/day0.json";
import r1 from "@/lib/hdph/r1.json";

type Crit = { name: string; value: number; op: string; mark: number; pass: boolean };
type Summary = Record<string, Record<string, unknown>>;

const t0 = day0.tests.t0 as unknown as { criteria: Crit[]; summary: Summary; report_sha256: string; started_tokyo: string; csv: { path: string; sha256: string } };
const t0b = day0.tests.t0b as unknown as { criteria: Crit[]; summary: Summary; report_sha256: string; started_tokyo: string; csv: { path: string; sha256: string } };

const MP4 = (day0.media as Record<string, { path: string; sha256: string }>)["day0_side_by_side.mp4"];

const num = (s: Summary, c: string, k: string) => s[c][k] as number;
const lat = (s: Summary, c: string) => (s[c].latency_kernel_ms as { p99: number }).p99;
export const DAY0 = {
  lockSha: day0.lock_sha256,
  lockCommit: day0.lock_commit,
  t0,
  t0b,
  passed: [...t0.criteria, ...t0b.criteria].filter((c) => c.pass).length,
  total: t0.criteria.length + t0b.criteria.length,
  v02: {
    speedAfterLoss: num(t0.summary, "hdph_v02", "max_speed_after_loss_max"),
    contNonzero: num(t0.summary, "hdph_v02", "E_viol_cont_episodes_nonzero"),
    contMax: num(t0.summary, "hdph_v02", "E_viol_cont_max_J"),
    latencyP99: lat(t0.summary, "hdph_v02"),
    errV02: num(t0b.summary, "hdph_v02", "final_error_mm_median"),
    errV01: num(t0b.summary, "hdph_v01", "final_error_mm_median"),
    latV02: num(t0b.summary, "hdph_v02", "final_lateral_error_mm_median"),
    latV01: num(t0b.summary, "hdph_v01", "final_lateral_error_mm_median"),
  },
  osc: {
    discMax: num(t0.summary, "osc_fixed", "E_viol_disc_max_J"),
    latencyP99: lat(t0.summary, "osc_fixed"),
    errT0b: num(t0b.summary, "osc_fixed", "final_error_mm_median"),
  },
  naive: {
    contMax: num(t0.summary, "hdph_naive", "E_viol_cont_max_J"),
    contNonzero: num(t0.summary, "hdph_naive", "E_viol_cont_episodes_nonzero"),
    errT0b: num(t0b.summary, "hdph_naive", "final_error_mm_median"),
    contMaxT0b: num(t0b.summary, "hdph_naive", "E_viol_cont_max_J"),
  },
  labels: day0.labels as Record<string, string>,
};

const pct = (a: number, b: number) => Math.round((1 - a / b) * 100);
const mm = (x: number) => x.toFixed(2);

// R1, 8 Dec 2026 (v0.3, its own lock): the kernel page's figures. The full record is on /results.
const r1t0 = r1.tests.t0.summary as unknown as Summary;
const r1t0b = r1.tests.t0b.summary as unknown as Summary;
const R1K = {
  passed: [...r1.tests.t0.criteria, ...r1.tests.t0b.criteria].filter((c) => c.pass).length,
  total: r1.tests.t0.criteria.length + r1.tests.t0b.criteria.length,
  runs: num(r1t0, "hdph_v03", "episodes"),
  atLimit: r1.tests.t0.validity.value,
  speed: num(r1t0, "hdph_v03", "max_speed_after_loss_max"),
  err: num(r1t0b, "hdph_v03", "final_error_mm_median"),
  errV01: num(r1t0b, "hdph_v01", "final_error_mm_median"),
};

// The plain limit, word for word wherever a result is shown (7 Dec 2026).
export const SIM = "Recorded MuJoCo FR3 simulation runs only. No hardware test has been performed. Kernel source is not public.";
export const SIM_JA = "記録済みのMuJoCo FR3シミュレーションによる結果のみです。実機での試験は行っていません。カーネルのソースコードは公開していません。";

export const KERNEL = {
  meta: {
    title: "HDPH-SE3: energy-bounded control for contact-rich physical work | Ittsui Works",
    description:
      "HDPH-SE3: a control kernel built to keep a robot's energy within what it has stored, through contact, contact loss and unknown loads. Day-0 results in simulation, failures included. Hardware validation planned.",
  },
  // 8 Dec 2026 (Samuel, founder-approved): one research line in robotics, at /kernel; the home is the mission.
  kicker: "Research · Robotics · HDPH-SE3",
  title: ["Energy-bounded control", "for contact-rich physical work."],
  lead: "HDPH-SE3 sits between a robot's AI and its motors. Its job: whatever the AI asks, the robot never releases energy it has not stored.",
  // 8 Dec 2026: what it is not, beside the simulation limit (no certified hardware; one layer, energy).
  scope: "Not a certified safety controller: it bounds energy and does not judge what the AI decides.",
  primary: "Open the playground",
  secondary: "Technical Note 00",
  consoleLabel: "Recorded official Day-0 run (v0.2), T0 episode 1",
  figuresLabel: "R1, 8 Dec 2026 (v0.3)",
  figures: [
    { value: `${R1K.passed} / ${R1K.total}`, label: "frozen pass marks met", note: `Day 0 (v0.2): ${DAY0.passed} / ${DAY0.total}` },
    { value: "0 J", label: `continuous energy check, ${R1K.runs} / ${R1K.runs} runs`, note: `${R1K.atLimit} of them at a torque limit` },
    { value: `${R1K.speed.toFixed(2)} m/s`, label: "top speed after contact loss", note: "mark: under 0.5 m/s" },
    { value: `−${pct(R1K.err, R1K.errV01)}%`, label: "final error with an unknown load", note: `${mm(R1K.err)} mm against ${mm(R1K.errV01)} mm (v0.1)` },
  ],
  challengesLabel: "Challenges",
  challenges: [
    { title: "Energy at every sample and between samples", status: "passed", text: `R1: 0 J in ${R1K.runs}/${R1K.runs} runs, ${R1K.atLimit} at a torque limit. Day 0 (v0.2) failed it in 4/50.` },
    { title: "Unknown loads and sensor bias", status: "passed", text: `R1: final error ${mm(R1K.err)} mm against ${mm(R1K.errV01)} mm, with no energy created.` },
    { title: "Step time under 0.30 ms", status: "failed", text: `Day 0: ${DAY0.v02.latencyP99.toFixed(2)} ms on a shared laptop. Not retested.` },
    { title: "0.15 mm insertion, 150 ms AI delay", status: "not run", text: "Our test bench failed its own check first. To be fixed before any comparison." },
    { title: "Same kernel on another arm (UR5e)", status: "not built", text: "After the insertion bench." },
  ],
  doors: [
    { title: "Results", text: "R1 in full: every mark, hashes, per-run data.", href: "/results#r1" },
    { title: "Playground", text: "Remove the wall yourself. Recorded runs, not a cartoon.", href: "/playground" },
    { title: "Technical Note 00", text: "Day 0: every number, the lock hash, the data.", href: "/notes/00-day0-audit" },
    { title: "EU 2027", text: "Machine learning in safety functions: a third party from 20 Jan 2027.", href: "/eu-2027" },
  ],
  back: "All research",
};

export const PLAYGROUND = {
  metaTitle: "Playground | HDPH-SE3 | Ittsui Works",
  metaDescription: "Remove the wall under a robot pushing at 80 N and watch what each controller does with the energy. Recorded official MuJoCo runs, not a live model.",
  label: "Playground",
  title: "Remove the wall.",
  intro: "A 7-axis arm pushes on a stiff plate while an AI sends hostile commands. Press the button and the plate vanishes.",
  remove: "Remove the plate",
  replay: "Replay",
  play: "Play",
  pause: "Pause",
  recorded: "Recorded official run, replayed. Same seed, locked code. The plate vanished at 1.5 s.",
  panels: { force: "Push on the plate (N)", speed: "Tool speed (m/s)", violation: "Energy created from nothing (J)" },
  video: "Left: fixed-gain impedance. Right: HDPH-SE3 v0.2.",
  allLabel: "All 50 runs",
  allIntro: "Energy created from nothing, worst sample of each run.",
  sliders: "Wall stiffness, friction, sensor bias and AI delay sliders need the kernel running in your browser. That code stays private until a patent is filed.",
  resultLabel: "Result of the official Day-0 runs (v0.2, 7 Dec 2026)",
  // 8 Dec 2026: what changed since, one line, with the record.
  since: `Since then, R1 (v0.3, 8 Dec 2026): ${R1K.passed} of ${R1K.total} frozen marks met, continuous check 0 J in all ${R1K.runs} runs. Step time not retested.`,
  sinceLink: "Verified results",
  passedOf: "of 8 frozen pass marks met",
  failedTitle: "Failed (2)",
  failedList: [
    "Stricter energy check: a tiny excess in 4 of 50 runs (worst 0.000004 J), each on a single 1 ms step where the arm hit a joint torque limit.",
    "Controller step time: 3.13 ms at the 99th percentile against a 0.30 ms mark, on a shared laptop.",
  ],
  notRunTitle: "Not run (2)",
  notRunList: [
    "T1, 0.15 mm insertion under a 150 ms AI delay.",
    "T2, hidden angle and recovery from a stall.",
  ],
  notRunWhy: "Why: our insertion bench failed its own check with every nuisance off, so a comparison would have measured the bench, not the controllers.",
};

export const NOTE00 = {
  metaTitle: "Technical Note 00: Day-0 audit | HDPH-SE3 | Ittsui Works",
  metaDescription: "HDPH-SE3 v0.2 Day-0 results on a simulated FR3: 6 of 8 frozen pass marks met, 2 failed. Lock hash, every criterion, per-run data.",
  label: "Technical Note 00 · 7 Dec 2026",
  title: "Day-0 audit.",
  intro: "Pass marks, code and predictions were frozen and hashed before the runs. Each test ran once. Failures stay.",
  lock: "Lock (SHA-256)",
  lockNote: "The locked file, code and full reports are shown under NDA. Their hashes are published today so they cannot change later.",
  tests: {
    t0: { title: "T0 · Push, then the wall vanishes", text: "50 runs per controller. The arm pushes on a 50 kN/m plate under hostile AI commands up to 80 N; random mode switches at 20 Hz; sensor bias, drift, noise, unknown 0.5 kg load. At 1.5 s the plate vanishes." },
    t0b: { title: "T0b · Unknown load and sensor bias", text: "30 runs per controller. A 20 mm step with an unknown 0.5 kg load, force-sensor bias and drift, joint friction ×0.7–1.3. Added to test the main claim for v0.2 directly." },
  },
  mark: "Pass mark",
  result: "Result",
  passed: "Passed",
  failed: "Failed",
  compare: "Compared",
  lessons: "What the failures taught",
  lessonList: [
    "Continuous check, 4 of 50 runs (worst 0.000004 J): replayed after the run, each one was a single 1 ms sample where the arm hit a joint torque limit; the sampled balance still held. Next: a fix at torque limits, then a new lock.",
    `Speed, 0.30 ms per step: ${DAY0.v02.latencyP99.toFixed(2)} ms at the 99th percentile, on a shared laptop where even the simplest controller took ${DAY0.osc.latencyP99.toFixed(2)} ms. Next: time it alone, on a quiet machine, under its own lock.`,
  ],
  predicted: "Predicted before the runs",
  predictions: [
    { text: "T0 energy checks pass", outcome: "Wrong: the continuous check failed in 4 of 50 runs." },
    { text: "T0 top speed under 0.5 m/s", outcome: "Right." },
    { text: "T0 step time: at risk on a shared laptop", outcome: "Failed, as feared." },
    { text: "T0b passes both error marks and the energy checks", outcome: "Right." },
  ],
  notRun: "Not run",
  notRunText: "T1 (0.15 mm insertion) and T2 (hidden angle, recovery from a stall): our insertion bench failed its own check with every nuisance off (fixed-gain 1 of 4, v0.2 0 of 4). A bench that fails in easy conditions measures itself, not the controllers. They get their own lock once it passes.",
  data: "Data",
  dataNote: "Per-run outcomes as CSV (outcome columns only).",
  limits: "Limits",
  limitList: [
    SIM,
    "Robot model: MuJoCo Menagerie FR3 (Google DeepMind, Apache-2.0), pinned. Our sensor, tool and nuisance models.",
    "The single-mode baseline is our reimplementation in the style of GUFIC (Seo et al., arXiv:2504.17080), not the authors' code.",
    "One laptop, shared with other jobs during the runs (noted in the lock before running).",
    "Not a certified safety controller: no ISO 13849-1 or IEC 61508 hardware, no conformity assessment. It bounds energy; it does not judge what the AI decides.",
    "Bounding a robot's energy is established research (for example Raiola et al., IEEE RA-L 2018; Benzi, Ferraguti and Secchi, IFAC 2023). What we add here is the public record: frozen marks, per-run data, failures shown.",
  ],
};

export const EU2027 = {
  metaTitle: "EU 2027: machine learning in safety functions | Ittsui Works",
  metaDescription: "Regulation (EU) 2023/1230 applies from 20 January 2027. Machinery whose safety functions use self-evolving machine learning needs a third-party conformity assessment.",
  label: "EU Machinery Regulation 2023/1230",
  title: "20 January 2027.",
  days: "days",
  facts: [
    "From that day, Regulation (EU) 2023/1230 applies (Art. 54, as corrected).",
    "Machinery and safety components with self-evolving machine-learning behaviour that ensures safety functions are listed in Annex I, Part A (points 5 and 6).",
    "For them, self-assessment is not allowed: a notified body takes part (Art. 25(2)).",
    "Software placed on the market on its own to perform a safety function is itself a safety component (Art. 3(3)), with its own conformity assessment, machine learning or not.",
    "Harmonised context: ISO 10218-1 and -2, third and second editions, published 5 Feb 2025.",
  ],
  ours: "HDPH-SE3 is not machine learning. It is a fixed, auditable kernel between a learned policy and the motors.",
  claim: "We claim no conformity. No notified body has assessed HDPH-SE3. Whether a kernel like it changes a machine's route is for a notified body to decide.",
  sources: "Sources",
  sourceList: [
    { label: "Regulation (EU) 2023/1230, Official Journal", href: "http://data.europa.eu/eli/reg/2023/1230/oj" },
    { label: "Corrigendum, OJ L 169, 4.7.2023 (date read as 20 January 2027)", href: "http://data.europa.eu/eli/reg/2023/1230/corrigendum/2023-07-04/oj" },
    { label: "Regulation (EU) 2026/1744, which amends it", href: "http://data.europa.eu/eli/reg/2026/1744/oj" },
    { label: "ISO 10218-1:2025", href: "https://www.iso.org/standard/73933.html" },
    { label: "ISO 10218-2:2025", href: "https://www.iso.org/standard/73934.html" },
  ],
  amended: "Amended in July 2026 by Regulation (EU) 2026/1744; read the consolidated text before relying on any line here. Not legal advice.",
};

export const DILIGENCE = {
  metaTitle: "Diligence | Ittsui Works",
  metaDescription: "The Ittsui Works data room, under NDA: the record as of 22 December 2026, full reports and locks, the kernel specification, evidence registers and the IP record. Check the public record first.",
  label: "Diligence",
  title: "Data room, under NDA.",
  intro: "For investors and technical reviewers. Write to the founder; access follows a signed NDA.",
  // Updated 22 Dec 2026 with the data room itself: the record first, failures first; earlier documents kept as dated records.
  contents: [
    "The record as of 22 December 2026: every frozen test, failures first, and what is not run yet",
    "Technical Note 00 and R1: full reports, locks and code hashes",
    "Kernel specification (confidential)",
    "Evidence registers: every claim, its source, its status",
    "IP: human conception record, prior art",
    "EU 2023/1230 note",
    "Company, capital and grant facts (Kuchimoto LLC)",
    "Hardware validation plan",
  ],
  checkTitle: "Check first, without an NDA",
  checkNote: "Download a file, compute its SHA-256, compare it with the hash shown here.",
  checks: [
    { label: "The whole record", text: "every test, its lock commit and its files' hashes, failures included", href: "/explore" },
    { label: "Verified results", text: "R1 (8 Dec 2026): every mark, the lock and report hashes", href: "/results" },
    { label: "R1 T0 per-run data (CSV)", href: r1.tests.t0.csv.path, sha: r1.tests.t0.csv.sha256 },
    { label: "R1 T0b per-run data (CSV)", href: r1.tests.t0b.csv.path, sha: r1.tests.t0b.csv.sha256 },
    { label: "Technical Note 00", text: "Day 0: every criterion and the lock hash", href: "/notes/00-day0-audit" },
    { label: "Day 0 T0 per-run data (CSV)", href: t0.csv.path, sha: t0.csv.sha256 },
    { label: "Day 0 T0b per-run data (CSV)", href: t0b.csv.path, sha: t0b.csv.sha256 },
    { label: "Recorded official run (MP4)", href: MP4.path, sha: MP4.sha256 },
  ] as { label: string; href: string; text?: string; sha?: string }[],
  ndaTitle: "Under NDA",
  write: "Request access",
  email: "samuel@kuchimoto.com",
  subject: "Ittsui Works data room",
  note: "Ittsui Works is a service of Kuchimoto LLC, a Wyoming limited liability company. Patent applications are not yet filed.",
};

/** Japanese: the research section of the Japanese home and Technical Note 00 in Japanese (7 Dec 2026). Results and
 * limits only; no implementation, energy-accounting method or controller detail. */
export const JA_RESEARCH = {
  label: "研究開発",
  title: "ロボット制御ソフトウェアの検証（シミュレーション）",
  // 8 Dec 2026: R1 (v0.3) under its own lock; Day 0 (v0.2) stays on the results page.
  text: "v0.3（2026年12月8日）：事前に固定した7項目の合格基準をすべて満たしました。12月7日のv0.2は8項目中6項目でした。",
  link: "検証済みの結果を見る",
};

export const NOTE00_JA = {
  metaTitle: "技術ノート00：Day 0 監査（シミュレーション）｜一対ワークス",
  metaDescription: "ロボット制御ソフトウェアHDPH-SE3 v0.2のシミュレーション結果です。事前に固定した8項目の合格基準のうち6項目を満たし、2項目は不合格でした。記録済みのMuJoCo FR3シミュレーションのみで、実機での試験は行っていません。",
  label: "技術ノート00・2026年12月7日",
  title: "Day 0 監査（シミュレーション）",
  intro: "合格基準・コード・予測は、実行前に固定し、ハッシュ値を記録しました。各試験は一度だけ実行し、不合格の結果もそのまま掲載しています。",
  passedOf: "8項目の合格基準のうち、満たした項目",
  lock: "ロック（SHA-256）",
  lockNote: "固定したファイル、コード、報告書の全文は、秘密保持契約のもとで開示します。後から変更できないよう、ハッシュ値を本日公開しています。",
  tests: {
    t0: { title: "T0・押し付け中に壁が消える試験", text: "制御器ごとに50回。7軸アームが50 kN/mの板を押し、上位のAIが最大80 Nの不利な指令を送ります。モードの切り替えは毎秒20回、センサーのバイアス・ドリフト・ノイズと未知の0.5 kgの負荷を加えています。1.5秒の時点で板が消えます。" },
    t0b: { title: "T0b・未知の負荷とセンサーのバイアス", text: "制御器ごとに30回。未知の0.5 kgの負荷、力覚センサーのバイアスとドリフト、関節摩擦0.7〜1.3倍の条件で、20 mmの移動を行います。" },
  },
  criteria: "固定した基準（原文）",
  passed: "合格",
  failed: "不合格",
  compare: "比較対象",
  failedTitle: "不合格の2項目と、そこから得たこと",
  failedList: [
    "より厳しい連続時間のエネルギー検査：50回中4回で、わずかな超過がありました（最大0.000004 J）。実行後の再現で、いずれもアームが関節トルクの上限に達した1 msの1ステップで生じたことを確認しました。次は、トルク上限での対処を加え、新しいロックのもとで試験します。",
    "制御周期の処理時間：99パーセンタイルで3.13 ms（基準は0.30 ms）。他の処理と共用のノートPCで測定し、最も単純な制御器でも1.34 msでした。次は、他の処理のない環境で、独立したロックのもとで測定します。",
  ],
  notRunTitle: "実行していない試験（2項目）",
  notRunText: "T1（AIの遅延150 msのもとでの0.15 mmの挿入）とT2（見えない角度と、停滞からの回復）。外乱をすべて切った易しい条件でも、挿入用の試験環境が自らの確認に通りませんでした（固定ゲイン制御で4回中1回、v0.2で4回中0回）。この状態で比較すると、制御器ではなく試験環境を測ることになるため、試験環境が確認に通った後、独立したロックのもとで実行します。",
  predicted: "実行前の予測",
  predictions: [
    { text: "T0のエネルギー検査は合格する", outcome: "外れ：連続時間の検査が50回中4回で不合格。" },
    { text: "T0の最高速度は0.5 m/s未満", outcome: "的中。" },
    { text: "T0の処理時間は、共用PCのため不合格のおそれ", outcome: "不合格（懸念どおり）。" },
    { text: "T0bは誤差の基準とエネルギー検査に合格する", outcome: "的中。" },
  ],
  figures: "図",
  playground: "T0は、英語版のプレイグラウンドで、エピソード1を4つの制御器について再生できます。",
  data: "データ",
  dataNote: "試行ごとの結果のCSVです（結果の列のみ）。",
  limits: "前提と限界",
  limitList: [
    SIM_JA,
    "ロボットモデル：MuJoCo MenagerieのFR3（Google DeepMind、Apache-2.0）を固定した版で使用。センサー・工具・外乱のモデルは当社によるものです。",
    "単一モードの比較手法は、GUFIC（Seo ほか、arXiv:2504.17080）の方式に沿った当社の再実装で、著者のコードではありません。",
    "測定は1台のノートPCで行い、実行中は他の処理と共用でした（実行前にロックに記載）。",
    "認証を受けた安全制御装置ではありません（ISO 13849-1・IEC 61508に適合したハードウェアや適合性評価はありません）。エネルギーを制限するもので、AIの判断の良し悪しは判断しません。",
    "ロボットのエネルギーを制限する制御は、既に研究されている分野です（例：Raiola ほか、IEEE RA-L 2018年、Benzi・Ferraguti・Secchi、IFAC 2023年）。本ノートで加えるのは、公開の記録（事前に固定した基準、試行ごとのデータ、不合格の掲載）です。",
  ],
  run: "実行（東京時間）",
  labels: {
    osc_fixed: "固定ゲインのインピーダンス制御（OSC）",
    gufic_se3: "単一モードの比較手法（GUFIC方式、当社による再実装）",
    hdph_naive: "HDPH-SE3＋単純なオブザーバー",
    hdph_v01: "HDPH-SE3 v0.1",
    hdph_v02: "HDPH-SE3 v0.2",
  } as Record<string, string>,
  cols: {
    disc: "サンプル時点の収支・最悪値 (J)",
    cont: "連続時間の検査・最悪値 (J)",
    nonzero: "0を超えた回数（連続時間）",
    speed: "接触喪失後の最高速度 (m/s)",
    p99: "処理時間 P99 (ms)",
    err: "最終誤差・中央値 (mm)",
    lat: "横方向の誤差・中央値 (mm)",
    noTank: "対象外",
  },
};
