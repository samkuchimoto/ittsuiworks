/**
 * Ittsui Works task model v0.1 (6 Dec 2026): a description of trade work in, distributions out.
 *
 * Structure (each piece is a stated assumption, tested in verify.ts, never a measurement):
 * - Work content of a line = catalogue hours x quantity x learning x site conditions x bias x noise x rework.
 * - Learning: Wright's curve per task (each doubling of repetitions takes lr of the time) until a plateau, starting
 *   from the crew's experience.
 * - Conditions: access, live facility, congestion, night shift, long weeks and outdoor work multiply the hours; the
 *   model doubts each factor (log-sd tauFactor), and that doubt is shared by the whole job.
 * - Bias: the catalogue may be wrong for all tasks, a trade or one task. These three levels are jointly Gaussian;
 *   records update them exactly (calibrate.ts), and the simulation draws them jointly.
 * - Noise: lognormal per line; a share rho of it is common to the whole job (site, management, weather), which is
 *   why errors add up instead of cancelling.
 * - Rework: with a task's chance, a line grows by a lognormal share.
 * - Crew: people split into teams when the quantity allows; people beyond the teams work at `spill` productivity and
 *   are still paid. Lines run one after another with the whole crew; an inspection adds a wait and may fail.
 * Output: working days, paid hours and cost as distributions; the chance a static table is beaten; where the risk
 * sits; and the hours that stay human, are assisted, or are candidates for machines.
 */
import { TASK, TASKS, type Reason, type SubStatus, type TaskSpec, type TradeId } from "./catalogue.ts";
import { fingerprint, normalDraw, quantileSorted, rng } from "./stats.ts";

export type Access = "ground" | "ladder" | "lift" | "confined";
export type Congestion = "none" | "some" | "heavy";
export type Experience = "new" | "some" | "expert";
export type Conditions = {
  access: Access;
  live: boolean;
  congestion: Congestion;
  night: boolean;
  week: 40 | 50 | 60;
  outdoor: boolean;
  inspection: boolean;
};
export type Line = { task: string; qty: number };
export type Job = {
  lines: Line[];
  crew: number;
  experience: Experience;
  conditions: Conditions;
  /** Loaded labour rate per paid hour, any currency. */
  rate?: number;
  target?: { days?: number; cost?: number };
};

/** Condition factors on hours (priors, our assumptions). */
export const FACTORS = {
  access: { ground: 1, ladder: 1.1, lift: 1.2, confined: 1.45 } as Record<Access, number>,
  live: 1.25,
  congestion: { none: 1, some: 1.12, heavy: 1.3 } as Record<Congestion, number>,
  night: 1.1,
  week: { 40: 1, 50: 1.1, 60: 1.2 } as Record<40 | 50 | 60, number>,
  outdoor: 1.08,
};

export const PRIORS = {
  /** Doubt about each condition factor (log-sd), shared by the whole job. */
  tauFactor: 0.08,
  /** Doubt about the catalogue hours: all tasks together, one trade, one task (log-sd). */
  tauAll: 0.2,
  tauTrade: 0.15,
  tauTask: 0.25,
  /** Share of a line's noise variance common to the whole job. */
  rho: 0.3,
  /** Extra spread in a live facility and outdoors (log-sd, added in quadrature; outdoor is job-wide weather). */
  liveSigma: 0.1,
  weatherSigma: 0.1,
  /** Productivity of people beyond the teams the work can use. */
  spill: 0.3,
  /** Repetitions until a crew reaches the catalogue pace, and where each experience level starts. */
  plateau: 40,
  start: { new: 0, some: 10, expert: 40 } as Record<Experience, number>,
  /** Rework size spread (log-sd of the share). */
  reworkSigma: 0.5,
  inspection: { waitDays: 2, waitSigma: 0.5, fail: 0.2, reworkShare: 0.08 },
};

export const DEFAULT_CONDITIONS: Conditions = { access: "ground", live: false, congestion: "none", night: false, week: 40, outdoor: false, inspection: false };

/** Average time per unit, as a multiple of the catalogue pace, for q units starting after k0 done (Wright's curve). */
export function learningFactor(q: number, k0: number, lr: number, plateau = PRIORS.plateau): number {
  if (!(q > 0)) return 1;
  const b = Math.log2(lr);
  const end = k0 + q;
  const cut = Math.min(end, plateau - 1);
  let total = 0;
  if (cut > k0) {
    const F = (x: number) => (Math.pow(plateau, -b) * Math.pow(x + 1, b + 1)) / (b + 1);
    total += F(cut) - F(k0);
  }
  total += Math.max(0, end - Math.max(k0, plateau - 1));
  return total / q;
}

/** Teams that can work a line in parallel and the productive people they give. */
export function teamsFor(task: TaskSpec, crew: number, qty: number, spill = PRIORS.spill) {
  const teams = Math.max(1, Math.min(Math.floor(crew / task.crew), Math.max(1, Math.floor(qty))));
  const busy = Math.min(crew, teams * task.crew);
  return { teams, busy, productive: busy + spill * (crew - busy) };
}

/** The product of the condition factors and how many are away from reference. */
export function conditionFactor(c: Conditions, f = FACTORS) {
  const parts = [f.access[c.access], c.live ? f.live : 1, f.congestion[c.congestion], c.night ? f.night : 1, f.week[c.week], c.outdoor ? f.outdoor : 1];
  return { factor: parts.reduce((a, b) => a * b, 1), active: parts.filter((p) => p !== 1).length };
}

/** Work content (labour hours) of a line at the catalogue's median, before bias, noise and rework. */
export function lineWork(task: TaskSpec, qty: number, experience: Experience, c: Conditions): number {
  return task.hours * qty * learningFactor(qty, PRIORS.start[experience], task.lr) * conditionFactor(c).factor;
}

const GH = [
  [-3.190993201781528, 3.960697726326438e-5],
  [-2.266580584531843, 4.943624275536947e-3],
  [-1.468553289216668, 8.847452739437657e-2],
  [-0.723551018752838, 4.326515590025558e-1],
  [0, 7.202352156060510e-1],
  [0.723551018752838, 4.326515590025558e-1],
  [1.468553289216668, 8.847452739437657e-2],
  [2.266580584531843, 4.943624275536947e-3],
  [3.190993201781528, 3.960697726326438e-5],
];
/** E[ln(rework factor)] of a line: what a log residual sees from rework on average (Gauss-Hermite, 9 points). */
export function reworkLogMean(task: TaskSpec): number {
  const e = GH.reduce((s, [x, w]) => s + w * Math.log(1 + task.rework.share * Math.exp(PRIORS.reworkSigma * Math.SQRT2 * x)), 0) / Math.sqrt(Math.PI);
  return task.rework.p * e;
}
export const reworkGeo = (task: TaskSpec) => Math.exp(reworkLogMean(task));

// ---------------------------------------------------------------------------------------------------------------
// Bias parameters: index 0 = all tasks, then one per trade, then one per task.
export const TRADE_IDS: TradeId[] = ["electrical", "hvac", "datacenter", "marine", "robotics"];
export const PARAMS = 1 + TRADE_IDS.length + TASKS.length;
export const tradeIndex = (t: TradeId) => 1 + TRADE_IDS.indexOf(t);
export const taskIndex = (id: string) => 1 + TRADE_IDS.length + TASKS.findIndex((t) => t.id === id);

/**
 * What the model believes about the catalogue: a Gaussian over the bias parameters, stored as its mean and the
 * Cholesky factor of its precision, plus each task's line spread. `records` = how many line records shaped it.
 */
export type Inspection = { waitDays: number; waitSigma: number; fail: number; jobs: number };
export type Calibration = {
  version: 1;
  records: number;
  mean: number[];
  precisionChol: number[][];
  sigma: Record<string, number>;
  jobs: Record<string, number>;
  /** Share of a line's spread shared by the whole job, learned from records of the same job (else the prior). */
  rho: number;
  inspection: Inspection;
};

export function priorPrecisionDiag(): number[] {
  return Array.from({ length: PARAMS }, (_, i) => 1 / (i === 0 ? PRIORS.tauAll : i <= TRADE_IDS.length ? PRIORS.tauTrade : PRIORS.tauTask) ** 2);
}

export function priorCalibration(): Calibration {
  const d = priorPrecisionDiag();
  return {
    version: 1,
    records: 0,
    mean: new Array(PARAMS).fill(0),
    precisionChol: d.map((v, i) => d.map((_, j) => (i === j ? Math.sqrt(v) : 0))),
    sigma: Object.fromEntries(TASKS.map((t) => [t.id, t.sigma])),
    jobs: Object.fromEntries(TASKS.map((t) => [t.id, 0])),
    rho: PRIORS.rho,
    inspection: { waitDays: PRIORS.inspection.waitDays, waitSigma: PRIORS.inspection.waitSigma, fail: PRIORS.inspection.fail, jobs: 0 },
  };
}

/** One joint draw of the bias parameters: theta = mean + x, where L^T x = z (L = Cholesky factor of the precision). */
function drawBias(cal: Calibration, random: () => number, out: number[]) {
  const L = cal.precisionChol;
  const n = cal.mean.length;
  const z = new Array(n);
  for (let i = 0; i < n; i++) z[i] = normalDraw(random);
  for (let i = n - 1; i >= 0; i--) {
    let s = z[i];
    for (let k = i + 1; k < n; k++) s -= L[k][i] * out[k];
    out[i] = s / L[i][i];
  }
  for (let i = 0; i < n; i++) out[i] += cal.mean[i];
}

export type Quantiles = { p10: number; p50: number; p80: number; p90: number; mean: number };
export type LineResult = {
  task: string;
  qty: number;
  teams: number;
  productive: number;
  medianHours: number;
  p80Hours: number;
  /** Share of the job's day variance this line carries (covariance with the total over its variance). */
  riskShare: number;
  belowMin: boolean;
};
export type HumanSplit = { human: number; assisted: number; candidate: number; byReason: Record<Reason, number> };
export type Result = {
  model: "ittsui-task-model";
  version: "0.1";
  seed: number;
  runs: number;
  calibrated: number;
  fingerprint: string;
  days: Quantiles;
  hours: Quantiles;
  cost: Quantiles | null;
  table: { days: number; hours: number; exceed: number };
  target: { days: number | null; cost: number | null };
  lines: LineResult[];
  human: HumanSplit;
  automateFirst: { task: string; subtask: string; ja: string; hours: number; status: SubStatus }[];
  histogram: { from: number; to: number; counts: number[] };
  warnings: string[];
};

const quantiles = (values: Float64Array | number[]): Quantiles => {
  const sorted = Array.from(values).sort((a, b) => a - b);
  const mean = sorted.reduce((s, v) => s + v, 0) / sorted.length;
  return { p10: quantileSorted(sorted, 0.1), p50: quantileSorted(sorted, 0.5), p80: quantileSorted(sorted, 0.8), p90: quantileSorted(sorted, 0.9), mean };
};

export const MAX_LINES = 40;
export const MAX_RUNS = 20000;

/** Checks a job and returns the problems (empty when it can run). */
export function checkJob(job: Job): string[] {
  const problems: string[] = [];
  if (!Array.isArray(job.lines) || job.lines.length === 0) problems.push("lines: at least one task line");
  if (job.lines?.length > MAX_LINES) problems.push(`lines: at most ${MAX_LINES}`);
  for (const [i, l] of (job.lines ?? []).entries()) {
    if (!TASK[l?.task]) problems.push(`lines[${i}].task: unknown task`);
    if (!(Number.isFinite(l?.qty) && l.qty > 0 && l.qty <= 10000)) problems.push(`lines[${i}].qty: a number above 0 and at most 10000`);
  }
  if (!(Number.isInteger(job.crew) && job.crew >= 1 && job.crew <= 50)) problems.push("crew: a whole number from 1 to 50");
  if (!(job.experience in PRIORS.start)) problems.push("experience: new, some or expert");
  const c = job.conditions;
  if (!c || !(c.access in FACTORS.access) || !(c.congestion in FACTORS.congestion) || !(c.week in FACTORS.week)) problems.push("conditions: access, congestion and week (40, 50 or 60) are required");
  if (job.rate !== undefined && !(Number.isFinite(job.rate) && job.rate >= 0)) problems.push("rate: a number of 0 or more");
  return problems;
}

/**
 * Simulates a job `runs` times with a fixed seed. Without a calibration the model uses its priors (and says how unsure
 * they are); with one, the biases and spreads learned from records.
 */
export function simulate(job: Job, opts: { seed?: number; runs?: number; calibration?: Calibration; rho?: number } = {}): Result {
  const seed = opts.seed ?? 1;
  const runs = Math.min(Math.max(200, opts.runs ?? 4000), MAX_RUNS);
  const cal = opts.calibration ?? priorCalibration();
  const rho = opts.rho ?? cal.rho ?? PRIORS.rho;
  const insp = cal.inspection ?? priorCalibration().inspection;
  const random = rng(seed);
  const c = job.conditions;
  const cond = conditionFactor(c);
  const hpd = c.week / 5;
  const k0 = PRIORS.start[job.experience];
  const lines = job.lines.map((l) => {
    const task = TASK[l.task];
    const crew = teamsFor(task, job.crew, l.qty);
    const work = task.hours * l.qty * learningFactor(l.qty, k0, task.lr);
    const sigma0 = cal.sigma[task.id] ?? task.sigma;
    const sigma = c.live ? Math.sqrt(sigma0 ** 2 + PRIORS.liveSigma ** 2) : sigma0;
    return { task, qty: l.qty, crew, work, sigma, ti: tradeIndex(task.trade), ki: taskIndex(task.id) };
  });
  const n = lines.length;
  const days = new Float64Array(runs);
  const paid = new Float64Array(runs);
  const lineDays = lines.map(() => new Float64Array(runs));
  const linePaid = lines.map(() => new Float64Array(runs));
  const theta = new Array(cal.mean.length).fill(0);
  const sqrtRho = Math.sqrt(rho);
  const sqrtInd = Math.sqrt(1 - rho);
  for (let r = 0; r < runs; r++) {
    drawBias(cal, random, theta);
    const zc = normalDraw(random);
    const condLog = Math.log(cond.factor) + PRIORS.tauFactor * Math.sqrt(cond.active) * normalDraw(random) + (c.outdoor ? PRIORS.weatherSigma * normalDraw(random) : 0);
    let d = 0;
    let p = 0;
    let workTotal = 0;
    for (let i = 0; i < n; i++) {
      const L = lines[i];
      const bias = theta[0] + theta[L.ti] + theta[L.ki];
      const eps = L.sigma * (sqrtRho * zc + sqrtInd * normalDraw(random));
      let w = L.work * Math.exp(condLog + bias + eps);
      if (random() < L.task.rework.p) w *= 1 + L.task.rework.share * Math.exp(PRIORS.reworkSigma * normalDraw(random));
      const hours = w / L.crew.productive;
      lineDays[i][r] = hours / hpd;
      linePaid[i][r] = hours * job.crew;
      d += hours / hpd;
      p += hours * job.crew;
      workTotal += w;
    }
    if (c.inspection) {
      d += Math.exp(Math.log(insp.waitDays) + insp.waitSigma * normalDraw(random));
      if (random() < insp.fail) {
        const avgProductive = lines.reduce((s, L) => s + L.crew.productive, 0) / n;
        const fix = (PRIORS.inspection.reworkShare * workTotal) / avgProductive;
        d += fix / hpd + Math.exp(Math.log(insp.waitDays) + insp.waitSigma * normalDraw(random));
        p += fix * job.crew;
      }
    }
    days[r] = d;
    paid[r] = p;
  }

  // Where the risk sits: covariance of each line's days with the total, over the total's variance.
  const meanD = days.reduce((s, v) => s + v, 0) / runs;
  const varD = days.reduce((s, v) => s + (v - meanD) ** 2, 0) / runs || 1;
  const lineResults: LineResult[] = lines.map((L, i) => {
    const ld = lineDays[i];
    const m = ld.reduce((s, v) => s + v, 0) / runs;
    let cov = 0;
    for (let r = 0; r < runs; r++) cov += (ld[r] - m) * (days[r] - meanD);
    const q = quantiles(linePaid[i]);
    return { task: L.task.id, qty: L.qty, teams: L.crew.teams, productive: L.crew.productive, medianHours: q.p50, p80Hours: q.p80, riskShare: cov / runs / varD, belowMin: job.crew < L.task.min };
  });

  // The static table: catalogue hours x quantity x conditions, everyone fully productive, no learning, spread or rework.
  const tableHours = lines.reduce((s, L) => s + L.task.hours * L.qty * cond.factor, 0);
  const tableDays = tableHours / job.crew / hpd;

  // Hours that stay human, are assisted, or are candidates for machines (median paid hours x subtask shares).
  const byReason = { judgment: 0, licence: 0, repair: 0, teaching: 0, routine: 0, instrument: 0 } as Record<Reason, number>;
  const split = { human: 0, assisted: 0, candidate: 0 };
  const subs: Result["automateFirst"] = [];
  lineResults.forEach((lr, i) => {
    for (const st of lines[i].task.subtasks) {
      const h = lr.medianHours * st.share;
      split[st.status] += h;
      byReason[st.reason] += h;
      if (st.status !== "human") subs.push({ task: lines[i].task.id, subtask: st.en, ja: st.ja, hours: h, status: st.status });
    }
  });
  const totalSplit = split.human + split.assisted + split.candidate || 1;

  const sortedDays = Array.from(days).sort((a, b) => a - b);
  const from = quantileSorted(sortedDays, 0.01);
  const to = quantileSorted(sortedDays, 0.99);
  const counts = new Array(24).fill(0);
  for (const v of sortedDays) if (v >= from && v <= to) counts[Math.min(23, Math.floor(((v - from) / (to - from || 1)) * 24))]++;

  const dq = quantiles(days);
  const hq = quantiles(paid);
  const rate = job.rate && job.rate > 0 ? job.rate : null;
  const costQ = rate ? quantiles(Array.from(paid, (v) => v * rate)) : null;
  const warnings: string[] = [];
  if (lineResults.some((l) => l.belowMin)) warnings.push("crew_below_safety_minimum");
  if (lines.some((L) => L.crew.busy < job.crew)) warnings.push("people_beyond_teams");
  if (cal.records === 0) warnings.push("uncalibrated_priors");

  const result: Omit<Result, "fingerprint"> = {
    model: "ittsui-task-model",
    version: "0.1",
    seed,
    runs,
    calibrated: cal.records,
    days: dq,
    hours: hq,
    cost: costQ,
    table: { days: tableDays, hours: tableHours, exceed: sortedDays.filter((v) => v > tableDays).length / runs },
    target: {
      days: job.target?.days ? sortedDays.filter((v) => v > job.target!.days!).length / runs : null,
      cost: job.target?.cost && rate ? Array.from(paid).filter((v) => v * rate > job.target!.cost!).length / runs : null,
    },
    lines: lineResults,
    human: { human: split.human / totalSplit, assisted: split.assisted / totalSplit, candidate: split.candidate / totalSplit, byReason },
    automateFirst: subs.sort((a, b) => b.hours - a.hours).slice(0, 5),
    histogram: { from, to, counts },
    warnings,
  };
  return { ...result, fingerprint: fingerprint(JSON.stringify(result)) };
}
