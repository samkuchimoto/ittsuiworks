/**
 * The verification suite of task model v0.1: the worlds, jobs and metrics described in preregistered.json (frozen and
 * pushed in commit 8c68e77 before this code ran). A world holds the "true" trade work, which the model never sees:
 * only line records from past jobs reach it, through calibrate().
 */
import { TASKS, type TaskSpec, type TradeId } from "./catalogue.ts";
import { calibrate, type JobRecord, type WorkRecord } from "./calibrate.ts";
import { FACTORS, PRIORS, TRADE_IDS, learningFactor, simulate, teamsFor, type Access, type Conditions, type Congestion, type Experience, type Job } from "./model.ts";
import { BROKEN, EXAMPLES, validateRecording } from "./protocol.ts";
import { gammaDraw, median, normalDraw, rng } from "./stats.ts";

export type WorldId = "W1" | "W2" | "W3" | "W4";
type TrueTask = { hours: number; sigma: number; lr: number; reworkP: number; reworkShare: number };
type Truth = {
  id: WorldId;
  tasks: Record<string, TrueTask>;
  factors: typeof FACTORS;
  spill: number;
  plateau: number;
  rho: number;
  gamma: boolean;
  disruption: number;
};

const uniform = (random: () => number, a: number, b: number) => a + (b - a) * random();
const pick = <T,>(random: () => number, items: readonly T[], weights?: number[]) => {
  if (!weights) return items[Math.floor(random() * items.length)];
  const total = weights.reduce((s, w) => s + w, 0);
  let u = random() * total;
  for (let i = 0; i < items.length; i++) if ((u -= weights[i]) < 0) return items[i];
  return items[items.length - 1];
};

export function makeTruth(id: WorldId, seed: number): Truth {
  const random = rng(seed);
  const global = uniform(random, -0.3, 0.3);
  const trade = Object.fromEntries(TRADE_IDS.map((t) => [t, uniform(random, -0.25, 0.25)])) as Record<TradeId, number>;
  const tasks: Record<string, TrueTask> = {};
  for (const t of TASKS) {
    tasks[t.id] = {
      hours: t.hours * Math.exp(global + trade[t.trade] + uniform(random, -0.4, 0.4)),
      sigma: t.sigma * uniform(random, 0.7, 1.4),
      lr: Math.min(0.99, t.lr + uniform(random, -0.03, 0.03)),
      reworkP: t.rework.p * uniform(random, 0.5, 1.5),
      reworkShare: t.rework.share * uniform(random, 0.7, 1.3),
    };
  }
  const wobble = () => Math.exp(0.08 * normalDraw(random));
  const factors = {
    access: { ground: 1, ladder: FACTORS.access.ladder * wobble(), lift: FACTORS.access.lift * wobble(), confined: FACTORS.access.confined * wobble() },
    live: FACTORS.live * wobble(),
    congestion: { none: 1, some: FACTORS.congestion.some * wobble(), heavy: FACTORS.congestion.heavy * wobble() },
    night: FACTORS.night * wobble(),
    week: { 40: 1, 50: FACTORS.week[50] * wobble(), 60: FACTORS.week[60] * wobble() },
    outdoor: FACTORS.outdoor * wobble(),
  } as typeof FACTORS;
  return { id, tasks, factors, spill: uniform(random, 0.2, 0.4), plateau: uniform(random, 30, 50), rho: id === "W4" ? 0.6 : 0.3, gamma: id === "W2", disruption: id === "W3" ? 0.05 : 0 };
}

const BY_TRADE = Object.fromEntries(TRADE_IDS.map((t) => [t, TASKS.filter((k) => k.trade === t)])) as Record<TradeId, TaskSpec[]>;

/** A random job: 1-2 trades, 3-10 distinct task lines (fewer if the trades have fewer tasks), random crew and site. */
export function randomJob(random: () => number): Job {
  const first = pick(random, TRADE_IDS);
  const trades = random() < 0.4 ? [first, pick(random, TRADE_IDS.filter((t) => t !== first))] : [first];
  const pool = trades.flatMap((t) => BY_TRADE[t]);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const count = Math.min(pool.length, 3 + Math.floor(random() * 8));
  const lines = pool.slice(0, count).map((t) => ({ task: t.id, qty: Math.max(t.qty.min, Math.round(Math.exp(uniform(random, Math.log(t.qty.min), Math.log(t.qty.max))))) }));
  const outdoorish = trades.includes("hvac") || trades.includes("marine");
  const conditions: Conditions = {
    access: pick(random, ["ground", "ladder", "lift", "confined"] as Access[], [0.45, 0.25, 0.2, 0.1]),
    live: random() < 0.3,
    congestion: pick(random, ["none", "some", "heavy"] as Congestion[], [0.5, 0.35, 0.15]),
    night: random() < 0.15,
    week: pick(random, [40, 50, 60] as const, [0.6, 0.25, 0.15]),
    outdoor: random() < (outdoorish ? 0.5 : 0.1),
    inspection: random() < 0.5,
  };
  return { lines, crew: 1 + Math.floor(random() * 8), experience: pick(random, ["new", "some", "expert"] as Experience[], [0.25, 0.45, 0.3]), conditions };
}

/** What the job really takes in a world: days, one record per line, and the job's inspection record. */
export function trueOutcome(world: Truth, job: Job, random: () => number, jobId?: string): { days: number; records: WorkRecord[]; inspection: JobRecord } {
  const c = job.conditions;
  const f = world.factors;
  const cond = f.access[c.access] * (c.live ? f.live : 1) * f.congestion[c.congestion] * (c.night ? f.night : 1) * f.week[c.week] * (c.outdoor ? f.outdoor : 1);
  const weather = c.outdoor ? Math.exp(0.1 * normalDraw(random)) : 1;
  const hpd = c.week / 5;
  const zc = normalDraw(random);
  let days = 0;
  let workTotal = 0;
  let productiveSum = 0;
  const records: WorkRecord[] = [];
  for (const line of job.lines) {
    const spec = TASKS.find((t) => t.id === line.task)!;
    const tt = world.tasks[line.task];
    const sigma = c.live ? Math.sqrt(tt.sigma ** 2 + 0.1 ** 2) : tt.sigma;
    const shared = Math.exp(sigma * Math.sqrt(world.rho) * zc);
    const ownSd = sigma * Math.sqrt(1 - world.rho);
    let own: number;
    if (world.gamma) {
      // Gamma with the same log-spread (trigamma(k) ~ 1/k + 1/(2k^2)), scaled to geometric mean 1.
      const k = (1 + Math.sqrt(1 + 2 * ownSd ** 2)) / (2 * ownSd ** 2);
      own = gammaDraw(random, k) / k / Math.exp(-1 / (2 * k));
    } else own = Math.exp(ownSd * normalDraw(random));
    let w = tt.hours * line.qty * learningFactor(line.qty, PRIORS.start[job.experience], tt.lr, world.plateau) * cond * weather * shared * own;
    if (random() < tt.reworkP) w *= 1 + tt.reworkShare * Math.exp(0.5 * normalDraw(random));
    if (world.disruption && random() < world.disruption) w *= uniform(random, 2, 4);
    const crew = teamsFor(spec, job.crew, line.qty, world.spill);
    const hours = w / crew.productive;
    days += hours / hpd;
    workTotal += w;
    productiveSum += crew.productive;
    records.push({ task: line.task, qty: line.qty, crew: job.crew, experience: job.experience, conditions: c, hours: hours * job.crew, ...(jobId ? { job: jobId } : {}) });
  }
  const inspection: JobRecord = { job: jobId ?? "", inspection: c.inspection, waits: [], failed: false };
  if (c.inspection) {
    const wait = Math.exp(Math.log(2.5) + 0.6 * normalDraw(random));
    inspection.waits.push(wait);
    days += wait;
    if (random() < 0.25) {
      const second = Math.exp(Math.log(2.5) + 0.6 * normalDraw(random));
      inspection.failed = true;
      inspection.waits.push(second);
      days += (0.1 * workTotal) / (productiveSum / job.lines.length) / hpd + second;
    }
  }
  return { days, records, inspection };
}

export type Metrics = { jobs: number; mdape: number; tableMdape: number; cov50: number; cov80: number; cov90: number; tableExceed: number; floor: number; rho: number };

/**
 * Calibrate on `history` past jobs of a world, then predict `heldOut` jobs. jobInfo: false = the frozen protocol
 * (line records only); true = records also carry their job id, and job records their inspection (added after the
 * freeze, reported separately). floor = MdAPE of the truth's own median (200 redraws per job): no model can beat it.
 */
export function evaluate(
  worldId: WorldId,
  history: number,
  opts: { heldOut?: number; runs?: number; jobInfo?: boolean; seeds: { world: number; history: number; heldOut: number; simulation: number } },
): Metrics {
  const world = makeTruth(worldId, opts.seeds.world);
  const hist = rng(opts.seeds.history);
  const records: WorkRecord[] = [];
  const jobRecords: JobRecord[] = [];
  for (let i = 0; i < history; i++) {
    const out = trueOutcome(world, randomJob(hist), hist, opts.jobInfo ? `h${i}` : undefined);
    records.push(...out.records);
    if (opts.jobInfo) jobRecords.push(out.inspection);
  }
  const calibration = calibrate(records, jobRecords);
  const floorRandom = rng(opts.seeds.heldOut + 7919);
  const floorApe: number[] = [];
  const held = rng(opts.seeds.heldOut);
  const n = opts.heldOut ?? 300;
  const ape: number[] = [];
  const tableApe: number[] = [];
  let c50 = 0, c80 = 0, c90 = 0, exceed = 0;
  for (let j = 0; j < n; j++) {
    const job = randomJob(held);
    const actual = trueOutcome(world, job, held).days;
    const redraws = Array.from({ length: 200 }, () => trueOutcome(world, job, floorRandom).days);
    floorApe.push(Math.abs(actual - median(redraws)) / actual);
    const res = simulate(job, { seed: opts.seeds.simulation + j, runs: opts.runs ?? 1000, calibration });
    ape.push(Math.abs(actual - res.days.p50) / actual);
    tableApe.push(Math.abs(actual - res.table.days) / actual);
    if (actual <= res.days.p50) c50++;
    if (actual <= res.days.p80) c80++;
    if (actual <= res.days.p90) c90++;
    if (actual > res.table.days) exceed++;
  }
  return { jobs: n, mdape: median(ape), tableMdape: median(tableApe), cov50: c50 / n, cov80: c80 / n, cov90: c90 / n, tableExceed: exceed / n, floor: median(floorApe), rho: calibration.rho };
}

/** V1: same seed, same fingerprint; another seed, another. */
export function checkReproducible(): { same: boolean; different: boolean } {
  const job = randomJob(rng(42));
  const a = simulate(job, { seed: 7, runs: 2000 });
  const b = simulate(job, { seed: 7, runs: 2000 });
  const c = simulate(job, { seed: 8, runs: 2000 });
  return { same: a.fingerprint === b.fingerprint, different: a.fingerprint !== c.fingerprint };
}

/** V2: at quantity 1, twice the team size costs at least 25% more paid hours and saves at most 40% of the days. */
export function checkOvermanning(): { task: string; paidRatio: number; daysRatio: number; pass: boolean }[] {
  const conditions: Conditions = { access: "ground", live: false, congestion: "none", night: false, week: 40, outdoor: false, inspection: false };
  return TASKS.map((t) => {
    const base = simulate({ lines: [{ task: t.id, qty: 1 }], crew: t.crew, experience: "some", conditions }, { seed: 5, runs: 2000 });
    const big = simulate({ lines: [{ task: t.id, qty: 1 }], crew: t.crew * 2, experience: "some", conditions }, { seed: 5, runs: 2000 });
    const paidRatio = big.hours.p50 / base.hours.p50;
    const daysRatio = big.days.p50 / base.days.p50;
    return { task: t.id, paidRatio, daysRatio, pass: paidRatio >= 1.25 && daysRatio >= 0.6 };
  });
}

/** S1: the examples pass the protocol; each broken record fails for its field. */
export function checkProtocol(): { valid: boolean[]; rejected: { field: string; found: string[]; pass: boolean }[] } {
  return {
    valid: EXAMPLES.map((r) => validateRecording(r).length === 0),
    rejected: BROKEN.map(({ record, field }) => {
      const found = validateRecording(record).map((p) => p.field);
      return { field, found, pass: found.includes(field) };
    }),
  };
}
