/**
 * Ittsui Works, HDPH-SE3 (7 Dec 2026, Samuel: implement the blueprint).
 * The 7 Dec 2026 blueprint's site: Kernel | Playground | Notes | EU 2027 | Diligence, a paper page with a graphite console,
 * only numbers the Day-0 runs produced, labelled as simulation, failures included. Changed from the blueprint, for
 * truth: "energy-bounded", never "certified" or "certifiable" (nothing has been certified); the playground replays the
 * recorded official runs instead of a live in-browser kernel (no kernel code before a patent filing).
 * Samuel's kicker, his mission and his Tokyo photos stay. English only; the Japanese site is unchanged.
 */
import day0 from "@/lib/hdph/day0.json";

type Crit = { name: string; value: number; op: string; mark: number; pass: boolean };
type Summary = Record<string, Record<string, unknown>>;

const t0 = day0.tests.t0 as unknown as { criteria: Crit[]; summary: Summary; report_sha256: string; started_tokyo: string; csv: { path: string; sha256: string } };
const t0b = day0.tests.t0b as unknown as { criteria: Crit[]; summary: Summary; report_sha256: string; started_tokyo: string; csv: { path: string; sha256: string } };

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

export const SIM = "Simulation: Franka Research 3 model (7 axes) in MuJoCo. Hardware validation on a real FR3 is planned, not done.";

export const KERNEL = {
  meta: {
    title: "Ittsui Works | Energy-bounded control for contact-rich physical work",
    description:
      "HDPH-SE3: a control kernel that keeps a robot's energy within what it has stored, through contact, contact loss and unknown loads. Day-0 results in simulation, failures included. Hardware validation planned.",
  },
  title: ["Energy-bounded control", "for contact-rich physical work."],
  lead: "HDPH-SE3 sits between a robot's AI and its motors. Its job: whatever the AI asks, the robot never releases energy it has not stored.",
  primary: "Open the playground",
  secondary: "Technical Note 00",
  consoleLabel: "Recorded official run, T0 episode 1",
  figuresLabel: "Day 0, 7 Dec 2026",
  figures: [
    { value: `${DAY0.passed} / ${DAY0.total}`, label: "frozen pass marks met", note: "2 failed, both shown" },
    { value: "50 / 50", label: "runs where the energy balance held", note: "push, then the wall vanishes" },
    { value: `${DAY0.v02.speedAfterLoss.toFixed(2)} m/s`, label: "top speed after contact loss", note: "mark: under 0.5 m/s" },
    { value: `−${pct(DAY0.v02.errV02, DAY0.v02.errV01)}%`, label: "final error with an unknown load", note: `${mm(DAY0.v02.errV02)} mm against ${mm(DAY0.v02.errV01)} mm (v0.1)` },
  ],
  challengesLabel: "Four open challenges",
  challenges: [
    { title: "Energy balance at every sample", status: "tested", text: "Held in 50/50 runs. A stricter continuous check failed in 4/50, each time at a torque limit." },
    { title: "Unknown loads and sensor bias", status: "passed", text: `Final error ${mm(DAY0.v02.errV02)} mm against ${mm(DAY0.v02.errV01)} mm, with no energy created.` },
    { title: "0.15 mm insertion, 150 ms AI delay", status: "not run", text: "Our test bench failed its own check first. Fixed before any comparison." },
    { title: "Same kernel on another arm (UR5e)", status: "not built", text: "Next, after the insertion bench." },
  ],
  doors: [
    { title: "Playground", text: "Remove the wall yourself. Recorded runs, not a cartoon.", href: "/playground" },
    { title: "Technical Note 00", text: "Every number, the lock hash, the data.", href: "/notes/00-day0-audit" },
    { title: "EU 2027", text: "Machine learning in safety functions: a third party from 20 Jan 2027.", href: "/eu-2027" },
    { title: "Diligence", text: "Data room under NDA.", href: "/diligence" },
  ],
  earlier: "Earlier work: the task model of trade work, failures included",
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
  notRunText: "T1 (0.15 mm insertion) and T2 (hidden angle, empty tank): our insertion bench failed its own check with every nuisance off (fixed-gain 1 of 4, v0.2 0 of 4). A bench that fails in easy conditions measures itself, not the controllers. They get their own lock once it passes.",
  data: "Data",
  dataNote: "Per-run outcomes as CSV (outcome columns only).",
  limits: "Limits",
  limitList: [
    SIM,
    "Robot model: MuJoCo Menagerie FR3 (Google DeepMind, Apache-2.0), pinned. Our sensor, tool and nuisance models.",
    "The single-mode baseline is our reimplementation in the style of GUFIC (Seo et al., arXiv:2504.17080), not the authors' code.",
    "One laptop, shared with other jobs during the runs (noted in the lock before running).",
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
  metaDescription: "The Ittsui Works data room, under NDA: Technical Note 00, the frozen lock and full reports, the kernel specification, evidence register, IP record and the 21-day plan.",
  label: "Diligence",
  title: "Data room, under NDA.",
  intro: "For investors and technical reviewers. Write to the founder; access follows a signed NDA.",
  contents: [
    "Three-page preview",
    "Technical Note 00, full reports, lock and code hashes",
    "Kernel specification v0.2 (confidential)",
    "Evidence register: every claim, its source, its status",
    "IP: human conception record, prior art",
    "EU 2023/1230 note",
    "Company, capital and grant facts",
    "21-day plan and hardware validation",
  ],
  write: "Request access",
  email: "samuel@kuchimoto.com",
  subject: "Ittsui Works data room",
  note: "Ittsui Works is a service of Kuchimoto LLC, a Wyoming limited liability company. Patent applications are not yet filed.",
};
