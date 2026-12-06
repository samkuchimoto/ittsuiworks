/**
 * Benchmark R (7 Dec 2026): the task model's principle on real projects, against the strongest standard methods.
 * Plan in benchmark-prereg.json, frozen and pushed before any run on real data.
 *
 * Question: at a checkpoint c (the first c of a project's activities, in baseline order, are done), forecast the
 * remaining work y = sum of the remaining activities' actual durations / sum of their planned durations.
 * Each method gives the 10th, 50th and 90th percentiles of y. Leave one project out: every method is fitted on the
 * other projects only.
 *
 *   B0 plan            y = 1.
 *   B1 reference class the other projects' remaining-work ratios at the same checkpoint (Flyvbjerg's reference class
 *                      forecasting, applied at each checkpoint).
 *   B2 calibrated index  the project's own ratio so far, s = actual / planned of the done activities, times the
 *                      other projects' errors e = y / s at the same checkpoint (earned-schedule-style index
 *                      extrapolation with an empirical error distribution; at c = 0 it is B1).
 *   B3 independent MC  classic Monte Carlo schedule risk: each remaining activity's log ratio drawn independently
 *                      from one lognormal fitted to all other projects' activities.
 *   M  shared effect   the task model's principle: log ratio = mu + b_project + e_activity; mu, tau (between
 *                      projects) and sigma (within) estimated on the other projects; the project's own effect b is
 *                      learned from its done activities (normal-normal posterior), then the remaining activities
 *                      are simulated with b uncertain and e independent.
 *   Me as M, but e is drawn from the other projects' within-project residuals (secondary, no pass mark).
 */
import { normalDraw, quantileSorted, rng } from "./stats.ts";

export type Activity = { planned: number; actual: number; start: string | null; id: number };
export type Project = { id: string; sector: string; activities: Activity[] };
export const QS = [0.1, 0.5, 0.9] as const;
export type Quantiles = [number, number, number];
export type MethodId = "B0" | "B1" | "B2" | "B3" | "M" | "Me";
export const METHODS: MethodId[] = ["B0", "B1", "B2", "B3", "M", "Me"];

/** The frozen data rules: no milestones, no flagged placeholder values, planned and actual > 0, at least 10 activities; baseline start order. */
export function prepare(raw: { id: string; sector: string; activities?: { id: number; plannedDuration: number | null; actualDuration: number | null; baselineStart?: string | null; isMilestone?: boolean; flags?: string[] | string }[] }[]): Project[] {
  const out: Project[] = [];
  for (const p of raw) {
    const acts = (p.activities ?? [])
      .filter((a) => !a.isMilestone && !(a.flags && a.flags.length) && Number(a.plannedDuration) > 0 && Number(a.actualDuration) > 0)
      .map((a) => ({ planned: Number(a.plannedDuration), actual: Number(a.actualDuration), start: a.baselineStart ?? null, id: Number(a.id) }))
      .sort((a, b) => (a.start ?? "").localeCompare(b.start ?? "") || a.id - b.id);
    if (acts.length >= 10) out.push({ id: p.id, sector: p.sector, activities: acts });
  }
  return out;
}

/** Split at checkpoint c: the first floor(c * n) activities are done. */
export function split(p: Project, c: number) {
  const k = Math.floor(c * p.activities.length);
  const done = p.activities.slice(0, k);
  const rest = p.activities.slice(k);
  const sum = (xs: Activity[], f: (a: Activity) => number) => xs.reduce((s, a) => s + f(a), 0);
  const plannedRest = sum(rest, (a) => a.planned);
  const y = sum(rest, (a) => a.actual) / plannedRest;
  const s = done.length ? sum(done, (a) => a.actual) / sum(done, (a) => a.planned) : NaN;
  return { done, rest, plannedRest, y, s };
}

const lr = (a: Activity) => Math.log(a.actual / a.planned);
const sortedQ = (xs: number[]): Quantiles => {
  const s = [...xs].sort((a, b) => a - b);
  return [quantileSorted(s, QS[0]), quantileSorted(s, QS[1]), quantileSorted(s, QS[2])];
};

/** mu, tau, sigma by the method of moments on the training projects' activity log ratios; plus pooled residuals. */
export function fitShared(train: Project[]) {
  let within = 0;
  let dof = 0;
  const means: { m: number; n: number }[] = [];
  const residuals: number[] = [];
  for (const p of train) {
    const l = p.activities.map(lr);
    const m = l.reduce((s, x) => s + x, 0) / l.length;
    means.push({ m, n: l.length });
    for (const x of l) {
      within += (x - m) ** 2;
      residuals.push(x - m);
    }
    dof += l.length - 1;
  }
  const sigma2 = within / dof;
  const grand = means.reduce((s, x) => s + x.m, 0) / means.length;
  const between = means.reduce((s, x) => s + (x.m - grand) ** 2, 0) / (means.length - 1);
  const tau2 = Math.max(1e-6, between - means.reduce((s, x) => s + sigma2 / x.n, 0) / means.length);
  const w = means.map((x) => 1 / (tau2 + sigma2 / x.n));
  const mu = means.reduce((s, x, i) => s + w[i] * x.m, 0) / w.reduce((s, x) => s + x, 0);
  // Residuals around a project mean shrink the spread by (n-1)/n; rescale so their variance is sigma2.
  const rv = residuals.reduce((s, x) => s + x * x, 0) / residuals.length;
  const scale = Math.sqrt(sigma2 / rv);
  return { mu, tau: Math.sqrt(tau2), sigma: Math.sqrt(sigma2), residuals: residuals.map((x) => x * scale) };
}

/** Pooled lognormal over all training activities (B3). */
export function fitPooled(train: Project[]) {
  const l = train.flatMap((p) => p.activities.map(lr));
  const mu = l.reduce((s, x) => s + x, 0) / l.length;
  const sd = Math.sqrt(l.reduce((s, x) => s + (x - mu) ** 2, 0) / (l.length - 1));
  return { mu, sd };
}

export type Fits = { shared: ReturnType<typeof fitShared>; pooled: ReturnType<typeof fitPooled>; ratios: number[]; errors: number[] };

/** Everything learned from the training projects at checkpoint c. */
export function fitAll(train: Project[], c: number): Fits {
  const ratios: number[] = [];
  const errors: number[] = [];
  for (const p of train) {
    const sp = split(p, c);
    ratios.push(sp.y);
    if (c > 0 && sp.done.length) errors.push(sp.y / sp.s);
  }
  return { shared: fitShared(train), pooled: fitPooled(train), ratios, errors };
}

/** One method's quantiles of y for a project at checkpoint c. */
export function forecast(method: MethodId, p: Project, c: number, f: Fits, seed: number, runs: number): Quantiles {
  const sp = split(p, c);
  if (method === "B0") return [1, 1, 1];
  if (method === "B1" || (method === "B2" && sp.done.length === 0)) return sortedQ(f.ratios);
  if (method === "B2") return sortedQ(f.errors.map((e) => e * sp.s));
  const random = rng(seed);
  const sims: number[] = [];
  if (method === "B3") {
    for (let r = 0; r < runs; r++) {
      let total = 0;
      for (const a of sp.rest) total += a.planned * Math.exp(f.pooled.mu + f.pooled.sd * normalDraw(random));
      sims.push(total / sp.plannedRest);
    }
    return sortedQ(sims);
  }
  const { mu, tau, sigma, residuals } = f.shared;
  const prec = 1 / (tau * tau) + sp.done.length / (sigma * sigma);
  const v = 1 / prec;
  const m = (v * sp.done.reduce((s, a) => s + (lr(a) - mu), 0)) / (sigma * sigma);
  for (let r = 0; r < runs; r++) {
    const b = m + Math.sqrt(v) * normalDraw(random);
    let total = 0;
    for (const a of sp.rest) {
      const e = method === "M" ? sigma * normalDraw(random) : residuals[Math.floor(random() * residuals.length)];
      total += a.planned * Math.exp(mu + b + e);
    }
    sims.push(total / sp.plannedRest);
  }
  return sortedQ(sims);
}

/** Mean pinball loss over the three quantiles, on y (scale-free). */
export function pinball(q: Quantiles, y: number): number {
  return QS.reduce((s, p, i) => s + (y < q[i] ? (1 - p) * (q[i] - y) : p * (y - q[i])), 0) / QS.length;
}

export type Row = { project: string; c: number; y: number; q: Record<MethodId, Quantiles> };

/** Leave one project out over all projects and checkpoints. */
export function runAll(projects: Project[], checkpoints: number[], seed: number, runs: number): Row[] {
  const rows: Row[] = [];
  projects.forEach((p, i) => {
    const train = projects.filter((_, k) => k !== i);
    for (const c of checkpoints) {
      const f = fitAll(train, c);
      const q = {} as Record<MethodId, Quantiles>;
      METHODS.forEach((mth, k) => (q[mth] = forecast(mth, p, c, f, seed + i * 100 + k * 10 + Math.round(c * 4), runs)));
      rows.push({ project: p.id, c, y: split(p, c).y, q });
    }
  });
  return rows;
}

export type Summary = { n: number; pinball: number; mdape: number; coverage80: number };

export function summarize(rows: Row[], method: MethodId, c: number): Summary {
  const r = rows.filter((x) => x.c === c);
  const ape = r.map((x) => Math.abs(x.y - x.q[method][1]) / x.y).sort((a, b) => a - b);
  return {
    n: r.length,
    pinball: r.reduce((s, x) => s + pinball(x.q[method], x.y), 0) / r.length,
    mdape: quantileSorted(ape, 0.5),
    coverage80: r.filter((x) => x.y >= x.q[method][0] && x.y <= x.q[method][2]).length / r.length,
  };
}

/** Paired bootstrap of the mean pinball difference a - b over projects: [2.5%, 97.5%]. */
export function bootstrapDiff(rows: Row[], a: MethodId, b: MethodId, c: number, seed: number, reps = 2000): [number, number] {
  const r = rows.filter((x) => x.c === c);
  const d = r.map((x) => pinball(x.q[a], x.y) - pinball(x.q[b], x.y));
  const random = rng(seed);
  const means: number[] = [];
  for (let k = 0; k < reps; k++) {
    let s = 0;
    for (let i = 0; i < d.length; i++) s += d[Math.floor(random() * d.length)];
    means.push(s / d.length);
  }
  means.sort((x, y) => x - y);
  return [quantileSorted(means, 0.025), quantileSorted(means, 0.975)];
}

/** Synthetic projects in the same form, for development runs only (never the real data before the freeze). */
export function synthetic(seed: number, n = 150): Project[] {
  const random = rng(seed);
  const out: Project[] = [];
  for (let j = 0; j < n; j++) {
    const b = 0.3 * normalDraw(random);
    const k = 10 + Math.floor(random() * 110);
    const acts: Activity[] = [];
    for (let i = 0; i < k; i++) {
      const planned = Math.max(1, Math.round(Math.exp(1.5 + 1.1 * normalDraw(random))));
      const actual = Math.max(0.5, planned * Math.exp(0.08 + b + 0.45 * normalDraw(random)));
      acts.push({ planned, actual, start: null, id: i });
    }
    out.push({ id: `S${j}`, sector: "synthetic", activities: acts });
  }
  return out;
}
