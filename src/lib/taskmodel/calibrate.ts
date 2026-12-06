/**
 * Learning from records (task model v0.1). A record is one finished line: task, quantity, crew, experience,
 * conditions and the paid labour hours it took. Its residual is r = ln(actual / predicted median).
 *
 * The update rule is exact Gaussian conditioning. The biases (all tasks, each trade, each task) have independent normal
 * priors; each residual is their sum plus noise, r = b_all + b_trade + b_task + e, e ~ N(0, v). So the posterior
 * precision is P = P0 + sum(a a^T / v) and the mean solves P m = sum(a r / v), where a marks the record's three levels.
 * A task with few records leans on its trade and on all tasks; one with many follows its own records. Then each
 * task's line spread is re-estimated (a prior worth NU0 records, plus the squared residuals beyond the known noise),
 * and the biases are solved again with it.
 *
 * Records of the same job (same `job` id) share part of their noise: the share rho of each line's spread, plus the
 * doubt about the job's conditions and weather. They enter the update as one block with that covariance (generalised
 * least squares), so twenty lines of one job do not count as twenty independent jobs. rho itself is learned from how
 * residuals of the same job move together, starting from the prior and shrunk toward it while pairs are few. Records
 * without a job id are treated as independent.
 *
 * Inspections: job records (wait days, pass or fail) update the median wait (normal-normal on log days), its spread
 * (prior worth NU0 waits) and the chance of failing (Beta(2, 8) prior, mean 0.2).
 */
import { TASK, TASKS } from "./catalogue.ts";
import {
  FACTORS,
  PARAMS,
  PRIORS,
  conditionFactor,
  lineWork,
  priorPrecisionDiag,
  reworkGeo,
  taskIndex,
  teamsFor,
  tradeIndex,
  type Calibration,
  type Conditions,
  type Experience,
} from "./model.ts";

export type WorkRecord = { task: string; qty: number; crew: number; experience: Experience; conditions: Conditions; hours: number; job?: string };
export type JobRecord = { job: string; inspection: boolean; waits: number[]; failed: boolean };

export const NU0 = 6;
const SIGMA_FLOOR = 0.05;

/** Predicted median paid hours of a record before any bias: the residual's reference. */
export function predictedMedian(rec: WorkRecord): number {
  const task = TASK[rec.task];
  const crew = teamsFor(task, rec.crew, rec.qty);
  return (lineWork(task, rec.qty, rec.experience, rec.conditions) * reworkGeo(task) * rec.crew) / crew.productive;
}

/** Noise shared by every line of a job besides rho: the doubt about its conditions and its weather. */
function sharedExtra(c: Conditions): number {
  return conditionFactor(c, FACTORS).active * PRIORS.tauFactor ** 2 + (c.outdoor ? PRIORS.weatherSigma ** 2 : 0);
}

/** Noise a residual carries besides the task's own spread: shared extras, live-site spread, rework. */
function extraVariance(rec: WorkRecord): number {
  const task = TASK[rec.task];
  const lr = Math.log(1 + task.rework.share);
  return sharedExtra(rec.conditions) + (rec.conditions.live ? PRIORS.liveSigma ** 2 : 0) + task.rework.p * (1 - task.rework.p) * lr * lr;
}

/** Records grouped by job; a record without a job id is a group of its own. */
function groupsOf(records: WorkRecord[]): number[][] {
  const byJob = new Map<string, number[]>();
  const out: number[][] = [];
  records.forEach((rec, j) => {
    if (!rec.job) return void out.push([j]);
    const g = byJob.get(rec.job);
    if (g) g.push(j);
    else byJob.set(rec.job, [j]);
  });
  return [...out, ...byJob.values()];
}

export function validRecord(rec: WorkRecord): boolean {
  return Boolean(TASK[rec?.task]) && rec.qty > 0 && rec.hours > 0 && Number.isInteger(rec.crew) && rec.crew >= 1 && rec.experience in PRIORS.start && Boolean(rec.conditions);
}

/** Cholesky factor (lower) of a symmetric positive-definite matrix. */
export function cholesky(A: number[][]): number[][] {
  const n = A.length;
  const L = A.map(() => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = A[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j];
    }
  }
  return L;
}

/** Solves (L L^T) x = b. */
export function cholSolve(L: number[][], b: number[]): number[] {
  const n = L.length;
  const y = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let s = b[i];
    for (let k = 0; k < i; k++) s -= L[i][k] * y[k];
    y[i] = s / L[i][i];
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = y[i];
    for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k];
    x[i] = s / L[i][i];
  }
  return x;
}

/** The covariance of one job's residuals: own variance on the diagonal, shared spread off it. */
function blockCov(records: WorkRecord[], g: number[], sigma: Record<string, number>, rho: number): number[][] {
  return g.map((a) =>
    g.map((b) => {
      const ra = records[a];
      const rb = records[b];
      if (a === b) return sigma[ra.task] ** 2 + extraVariance(ra);
      return rho * sigma[ra.task] * sigma[rb.task] + sharedExtra(ra.conditions);
    }),
  );
}

function solveBiases(records: WorkRecord[], residuals: number[], sigma: Record<string, number>, rho: number, groups: number[][]) {
  const P = priorPrecisionDiag().map((v, i, d) => d.map((_, j) => (i === j ? v : 0)));
  const b = new Array(PARAMS).fill(0);
  for (const g of groups) {
    const Lv = cholesky(blockCov(records, g, sigma, rho));
    const idx = g.map((j) => [0, tradeIndex(TASK[records[j].task].trade), taskIndex(records[j].task)]);
    // V^-1 r and V^-1 a_p for each parameter p this block touches.
    const vr = cholSolve(Lv, g.map((j) => residuals[j]));
    const touched = [...new Set(idx.flat())];
    const cols = touched.map((p) => cholSolve(Lv, idx.map((ix) => (ix.includes(p) ? 1 : 0))));
    touched.forEach((p, pi) => {
      idx.forEach((ix, k) => {
        if (ix.includes(p)) b[p] += vr[k];
      });
      // a_q^T V^-1 a_p
      for (const q of touched) P[q][p] += idx.reduce((sum, ix, k) => sum + (ix.includes(q) ? cols[pi][k] : 0), 0);
    });
  }
  const L = cholesky(P);
  return { L, mean: cholSolve(L, b) };
}

/** rho from residual pairs of the same job, shrunk toward the prior while pairs are few. */
function estimateRho(records: WorkRecord[], resid: number[], sigma: Record<string, number>, groups: number[][]): number {
  let num = 0;
  let den = 0;
  let pairs = 0;
  for (const g of groups) {
    for (let a = 0; a < g.length; a++)
      for (let b = a + 1; b < g.length; b++) {
        const ra = records[g[a]];
        num += resid[g[a]] * resid[g[b]] - sharedExtra(ra.conditions);
        den += sigma[ra.task] * sigma[records[g[b]].task];
        pairs++;
      }
  }
  if (pairs === 0 || den <= 0) return PRIORS.rho;
  const hat = Math.min(0.9, Math.max(0, num / den));
  const w = pairs / (pairs + RHO_PRIOR_PAIRS);
  return (1 - w) * PRIORS.rho + w * hat;
}

export const RHO_PRIOR_PAIRS = 30;

/** Inspection wait and failure, learned from job records. */
export function learnInspection(jobs: JobRecord[]) {
  const I = PRIORS.inspection;
  const done = jobs.filter((j) => j.inspection && j.waits.length > 0 && j.waits.every((w) => w > 0));
  const logs = done.flatMap((j) => j.waits.map(Math.log));
  const tau0 = 0.4;
  let sigmaW = I.waitSigma;
  let mu = Math.log(I.waitDays);
  for (let round = 0; round < 2; round++) {
    const precision = 1 / tau0 ** 2 + logs.length / sigmaW ** 2;
    mu = (Math.log(I.waitDays) / tau0 ** 2 + logs.reduce((s, v) => s + v, 0) / sigmaW ** 2) / precision;
    if (logs.length >= 3) sigmaW = Math.sqrt((NU0 * I.waitSigma ** 2 + logs.reduce((s, v) => s + (v - mu) ** 2, 0)) / (NU0 + logs.length));
  }
  const fails = done.filter((j) => j.failed).length;
  return { waitDays: Math.exp(mu), waitSigma: sigmaW, fail: (2 + fails) / (10 + done.length), jobs: done.length };
}

/** The calibration learned from records (empty lists give the priors back). */
export function calibrate(input: WorkRecord[], jobRecords: JobRecord[] = []): Calibration {
  const records = input.filter(validRecord);
  const residuals = records.map((rec) => Math.log(rec.hours / predictedMedian(rec)));
  const sigma: Record<string, number> = Object.fromEntries(TASKS.map((t) => [t.id, t.sigma]));
  const jobs: Record<string, number> = Object.fromEntries(TASKS.map((t) => [t.id, 0]));
  for (const rec of records) jobs[rec.task]++;
  const groups = groupsOf(records);
  let rho = PRIORS.rho;
  let solved = solveBiases(records, residuals, sigma, rho, groups);
  for (let round = 0; round < 3; round++) {
    for (const t of TASKS) {
      const mine = records.map((rec, j) => ({ rec, j })).filter(({ rec }) => rec.task === t.id);
      if (mine.length < 3) continue;
      const fitted = (j: number) => {
        const rec = records[j];
        return solved.mean[0] + solved.mean[tradeIndex(TASK[rec.task].trade)] + solved.mean[taskIndex(rec.task)];
      };
      const excess = mine.reduce((s, { rec, j }) => s + (residuals[j] - fitted(j)) ** 2 - extraVariance(rec), 0);
      sigma[t.id] = Math.max(SIGMA_FLOOR, Math.sqrt(Math.max(0, (NU0 * t.sigma ** 2 + excess) / (NU0 + mine.length))));
    }
    const fittedAll = records.map((rec, j) => residuals[j] - (solved.mean[0] + solved.mean[tradeIndex(TASK[rec.task].trade)] + solved.mean[taskIndex(rec.task)]));
    rho = estimateRho(records, fittedAll, sigma, groups);
    solved = solveBiases(records, residuals, sigma, rho, groups);
  }
  return { version: 1, records: records.length, mean: solved.mean, precisionChol: solved.L, sigma, jobs, rho, inspection: learnInspection(jobRecords) };
}

/** Each task's learned correction (x catalogue hours) and its standard deviation in log terms, for display. */
export function corrections(cal: Calibration) {
  return TASKS.map((t) => {
    const c = new Array(PARAMS).fill(0);
    c[0] = 1;
    c[tradeIndex(t.trade)] = 1;
    c[taskIndex(t.id)] = 1;
    const x = cholSolve(cal.precisionChol, c);
    const variance = c.reduce((s, v, i) => s + v * x[i], 0);
    const bias = cal.mean[0] + cal.mean[tradeIndex(t.trade)] + cal.mean[taskIndex(t.id)];
    return { task: t.id, factor: Math.exp(bias), sd: Math.sqrt(variance), sigma: cal.sigma[t.id], records: cal.jobs[t.id] };
  });
}
