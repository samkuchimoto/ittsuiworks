/**
 * DK (10 Dec 2026): Discovering something new, Knowing when it is wrong. Given predictions and what really happened,
 * DK answers four questions with methods that are published and checkable:
 *  1. How wrong is the model? (errors, and whether it beats a straight line or the mean, fitted inside each set-up,
 *     leaving the row out: test V1 found a physics model losing to a straight line).
 *  2. Is its confidence honest? (coverage of the intervals it states; the band it would need to be right 50, 90 or
 *     95 % of the time, conformal quantiles, for new rows and, with set-ups, for a new set-up (hierarchical conformal,
 *     Lee, Barber and Willett); stated probabilities: average level, spread and the whole curve (isotonic CORP curve,
 *     Dimitriadis, Gneiting and Jordan 2021), all three read against outcomes redrawn from the probabilities).
 *  3. Where is it systematically wrong? (every candidate column tried, studentized permutation statistics (Chung and
 *     Romano 2013), on ranks for values, p-values adjusted for every pattern tried, Westfall and Young min-P; set-ups
 *     are kept together when the rows are not independent).
 *  4. Does a pattern hold up in data it was not found in? (found in one half of the set-ups, tested in the other, over
 *     25 random splits, p-values aggregated as Meinshausen, Meier and Buehlmann 2009).
 * A frozen prediction (a lock) is hashed before the test and scored after it.
 *
 * 1.3.0 (10 Dec 2026) answers an outside review, after checking each point on simulated data (validation DK4): the
 * unstudentized statistic called unequal noise a bias (12-30 % false findings); in probability mode a global shift
 * looked like a pattern in groups and Spiegelhalter's sign called a model "too sure" that was only too low; one random
 * split made confirmation a lottery; the band for new rows was presented without the band for a new set-up.
 *
 * Shared by the page, the API and check:directive: no imports, deterministic (seeded), the same numbers everywhere.
 */

export const DK = { name: "ittsui-dk", version: "1.3.0" } as const;
/** Outcome sets redrawn from the stated probabilities for the honesty tests (1.1.0; 1.0.0 read z against the normal curve). */
export const HONESTY_REDRAWS = 999;
/**
 * splits: random half splits for the held-out check; split_permutations: permutations used to choose the pattern in
 * each first half (the test in the second half uses the full count); derived_rho: rank correlation with the measured
 * value above which a column is flagged as possibly computed from it.
 */
export const LIMITS = { rows: 5000, columns: 40, levels: 20, cell: 200, permutations: 999, min_split: 40, splits: 25, split_permutations: 99, derived_rho: 0.95 } as const;
export const SEED = 20261210;

export type Mode = "value" | "probability";
export interface Table {
  columns: string[];
  rows: string[][];
}

// ---------- CSV ----------

/** RFC 4180 CSV (quotes, CRLF, BOM); the delimiter (comma, semicolon or tab) is read from the header line. */
export function parseCSV(text: string): { ok: true; table: Table } | { ok: false; error: string } {
  const t = text.replace(/^﻿/, "");
  const nl = t.indexOf("\n");
  const head = nl >= 0 ? t.slice(0, nl) : t;
  const delim = [",", ";", "\t"].map((d) => [d, head.split(d).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  const end = () => {
    row.push(cell.trim().slice(0, LIMITS.cell));
    cell = "";
  };
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"') {
        if (t[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) end();
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && t[i + 1] === "\n") i++;
      end();
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      if (rows.length > LIMITS.rows + 1) return { ok: false, error: `at most ${LIMITS.rows} data rows` };
    } else cell += ch;
  }
  end();
  if (row.some((c) => c !== "")) rows.push(row);
  if (rows.length < 2) return { ok: false, error: "a header line and at least one data row" };
  const header = rows[0];
  if (header.length > LIMITS.columns) return { ok: false, error: `at most ${LIMITS.columns} columns` };
  const seen = new Map<string, number>();
  const columns = header.map((h, n) => {
    const base = h || `column ${n + 1}`;
    const k = seen.get(base) ?? 0;
    seen.set(base, k + 1);
    return k ? `${base} (${k + 1})` : base;
  });
  const body = rows.slice(1).map((r) => columns.map((_, n) => r[n] ?? ""));
  return { ok: true, table: { columns, rows: body } };
}

export const num = (s: string): number => {
  const v = s.trim();
  if (v === "") return NaN;
  const x = Number(v);
  if (Number.isFinite(x)) return x;
  return /^-?\d+,\d+$/.test(v) ? Number(v.replace(",", ".")) : NaN;
};

// ---------- configuration ----------

export interface Config {
  mode: Mode;
  /** Measured value, or the outcome 0/1 in probability mode. */
  measured: string;
  /** Prediction, or the stated probability (0-1) of outcome 1. */
  predicted: string;
  /** Numeric input for the straight-line baseline (value mode). */
  x: string | null;
  /** Columns that together identify one set-up. Rows of a set-up are not independent: baselines are fitted inside a set-up and permutations keep set-ups together. */
  unit: string[];
  /** The model's own stated interval (value mode), and its level (for example 0.9). */
  lower: string | null;
  upper: string | null;
  level: number | null;
  /** relative: predicted / measured - 1 (needs measured > 0); absolute: predicted - measured; auto: relative when every measured value is positive. */
  error: "auto" | "relative" | "absolute";
  /** Columns left out of the pattern search. */
  ignore: string[];
  permutations: number;
  seed: number;
}

export const CONFIG_FIELDS = {
  mode: "value | probability",
  measured: "column name",
  predicted: "column name",
  x: "column name or null (value mode: input for the straight-line baseline)",
  unit: "array of column names that identify one set-up (may be empty)",
  lower: "column name or null (stated interval, value mode)",
  upper: "column name or null",
  level: "0.5-0.999 (level of the stated interval)",
  error: "auto | relative | absolute",
  ignore: "array of column names to leave out of the pattern search",
  permutations: `199-${LIMITS.permutations} (default ${LIMITS.permutations})`,
  seed: `integer (default ${SEED})`,
} as const;

export function parseConfig(raw: unknown, table: Table): { ok: true; config: Config } | { ok: false; errors: string[] } {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: string[] = [];
  const has = (c: unknown): c is string => typeof c === "string" && table.columns.includes(c);
  const colOrNull = (k: string) => {
    const v = o[k];
    if (v === undefined || v === null || v === "") return null;
    if (!has(v)) errors.push(`${k}: a column of the data`);
    return has(v) ? v : null;
  };
  const cols = (k: string) => {
    const v = o[k];
    if (v === undefined || v === null) return [];
    const a = Array.isArray(v) ? v : [v];
    const bad = a.filter((c) => !has(c));
    if (bad.length) errors.push(`${k}: columns of the data`);
    return a.filter(has);
  };
  const mode: Mode = o.mode === "probability" ? "probability" : "value";
  if (o.mode !== undefined && o.mode !== "value" && o.mode !== "probability") errors.push("mode: value | probability");
  if (!has(o.measured)) errors.push("measured: a column of the data");
  if (!has(o.predicted)) errors.push("predicted: a column of the data");
  const level = o.level === undefined || o.level === null ? null : Number(o.level);
  if (level !== null && !(level >= 0.5 && level <= 0.999)) errors.push("level: from 0.5 to 0.999");
  const error = o.error === "relative" || o.error === "absolute" ? o.error : "auto";
  if (o.error !== undefined && o.error !== "auto" && error === "auto") errors.push("error: auto | relative | absolute");
  const perms = o.permutations === undefined ? LIMITS.permutations : Math.round(Number(o.permutations));
  if (!(perms >= 199 && perms <= LIMITS.permutations)) errors.push(`permutations: 199 to ${LIMITS.permutations}`);
  const seed = o.seed === undefined ? SEED : Math.round(Number(o.seed));
  if (!Number.isFinite(seed)) errors.push("seed: an integer");
  const config: Config = {
    mode,
    measured: has(o.measured) ? o.measured : "",
    predicted: has(o.predicted) ? o.predicted : "",
    x: colOrNull("x"),
    unit: cols("unit"),
    lower: colOrNull("lower"),
    upper: colOrNull("upper"),
    level: level ?? ((o.lower ?? o.upper) ? 0.9 : null),
    error,
    ignore: cols("ignore"),
    permutations: perms,
    seed,
  };
  if ((config.lower === null) !== (config.upper === null)) errors.push("lower and upper: both or neither");
  return errors.length ? { ok: false, errors } : { ok: true, config };
}

// ---------- small numerics ----------

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const sorted = (a: ArrayLike<number>) => Float64Array.from(a).sort();
const median = (a: ArrayLike<number>) => {
  if (!a.length) return NaN;
  const s = sorted(a);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const mean = (a: ArrayLike<number>) => {
  let t = 0;
  for (let i = 0; i < a.length; i++) t += a[i];
  return a.length ? t / a.length : NaN;
};
/** Value at the conformal rank ceil((n + 1) q) of the sorted sample (the last value when the rank passes n). */
const conformal = (a: ArrayLike<number>, q: number) => {
  if (!a.length) return NaN;
  const s = sorted(a);
  return s[Math.min(s.length, Math.ceil((s.length + 1) * q)) - 1];
};
/** Quantile with linear interpolation, for bin edges. */
const quantile = (s: Float64Array, q: number) => {
  const h = (s.length - 1) * q;
  const lo = Math.floor(h);
  return s[lo] + (h - lo) * ((s[Math.min(lo + 1, s.length - 1)] ?? s[lo]) - s[lo]);
};
/** Average ranks (1..n), ties shared. */
function ranks(a: ArrayLike<number>): Float64Array {
  const idx = Array.from({ length: a.length }, (_, i) => i).sort((x, y) => a[x] - a[y]);
  const r = new Float64Array(a.length);
  for (let i = 0; i < idx.length; ) {
    let j = i;
    while (j + 1 < idx.length && a[idx[j + 1]] === a[idx[i]]) j++;
    for (let k = i; k <= j; k++) r[idx[k]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}
function lgamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x;
  const tmp = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  let ser = 1.000000000190015;
  for (const ci of c) ser += ci / ++y;
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}
/** Exact two-sided binomial test: probability of an outcome no likelier than k successes in n trials at rate p. */
export function binomTwoSided(k: number, n: number, p: number): number {
  if (n === 0) return 1;
  const lp = (i: number) => lgamma(n + 1) - lgamma(i + 1) - lgamma(n - i + 1) + (p > 0 ? i * Math.log(p) : i ? -Infinity : 0) + (p < 1 ? (n - i) * Math.log(1 - p) : n - i ? -Infinity : 0);
  const obs = lp(k);
  let t = 0;
  for (let i = 0; i <= n; i++) {
    const v = lp(i);
    if (v <= obs + 1e-9) t += Math.exp(v);
  }
  return Math.min(1, t);
}
const wilson = (k: number, n: number) => {
  if (!n) return [NaN, NaN] as const;
  const z = 1.959964;
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)] as const;
};
/** Two-sided normal p-value (erfc, Chebyshev fit, error below 1.2e-7). */
export function normalTwoSided(z: number): number {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.5 * x);
  const erfc = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return Math.min(1, erfc);
}
const fmt3 = (x: number) => (Math.abs(x) >= 1000 || Math.abs(x) < 0.01 ? x.toPrecision(3) : String(Number(x.toPrecision(3))));

/**
 * Pool adjacent violators: the non-decreasing fit to block means (sums s, counts c, blocks in increasing order of the
 * stated probability). Blocks of equal probability are pooled before the call (CORP).
 */
export function pav(s: ArrayLike<number>, c: ArrayLike<number>): Float64Array {
  const m = s.length;
  const S = new Float64Array(m);
  const C = new Float64Array(m);
  const E = new Int32Array(m);
  let top = -1;
  for (let i = 0; i < m; i++) {
    top++;
    S[top] = s[i];
    C[top] = c[i];
    E[top] = i;
    while (top > 0 && S[top - 1] / C[top - 1] > S[top] / C[top]) {
      S[top - 1] += S[top];
      C[top - 1] += C[top];
      E[top - 1] = E[top];
      top--;
    }
  }
  const out = new Float64Array(m);
  let start = 0;
  for (let b = 0; b <= top; b++) {
    const v = S[b] / C[b];
    for (let i = start; i <= E[b]; i++) out[i] = v;
    start = E[b] + 1;
  }
  return out;
}

/**
 * Hierarchical conformal quantile for a row of a new set-up (Lee, Barber and Willett, eq. 6): each row of set-up k
 * weighs 1 / ((K + 1) n_k), and 1 / (K + 1) sits at infinity. Null when the level needs more set-ups than there are.
 */
export function hierarchicalQuantile(groups: ArrayLike<number>[], level: number): number | null {
  const g = groups.filter((x) => x.length);
  const K = g.length;
  if (!K) return null;
  const pts: [number, number][] = [];
  for (const x of g) for (let i = 0; i < x.length; i++) pts.push([x[i], 1 / ((K + 1) * x.length)]);
  pts.sort((a, b) => a[0] - b[0]);
  let acc = 0;
  for (const [v, w] of pts) {
    acc += w;
    if (acc >= level - 1e-12) return v;
  }
  return null;
}

/**
 * Logistic recalibration (Cox 1958): the outcome's probability as sigmoid(a + b × logit p), fitted by maximum
 * likelihood (Newton steps from a = 0, b = 1, halved when the likelihood would fall). Returns the recalibrated
 * probability of every row.
 */
export function recalibrate(P: ArrayLike<number>, Y: ArrayLike<number>): Float64Array {
  const n = P.length;
  const L = Float64Array.from({ length: n }, (_, j) => {
    const p = Math.min(1 - 1e-6, Math.max(1e-6, P[j]));
    return Math.log(p / (1 - p));
  });
  const sig = (z: number) => 1 / (1 + Math.exp(-z));
  const ll = (a: number, b: number) => {
    let t = 0;
    for (let j = 0; j < n; j++) {
      const z = a + b * L[j];
      // log(1 + e^z) without overflow.
      const sp = z > 0 ? z + Math.log1p(Math.exp(-z)) : Math.log1p(Math.exp(z));
      t += Y[j] * z - sp;
    }
    return t;
  };
  let a = 0;
  let b = 1;
  let cur = ll(a, b);
  for (let it = 0; it < 50; it++) {
    let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0;
    for (let j = 0; j < n; j++) {
      const q = sig(a + b * L[j]);
      const d = Y[j] - q;
      const w = q * (1 - q);
      ga += d;
      gb += d * L[j];
      haa += w;
      hab += w * L[j];
      hbb += w * L[j] * L[j];
    }
    const det = haa * hbb - hab * hab;
    if (!(det > 1e-12)) break;
    let da = (hbb * ga - hab * gb) / det;
    let db = (haa * gb - hab * ga) / det;
    let step = 1;
    let next = ll(a + da, b + db);
    while (next < cur - 1e-12 && step > 1e-6) {
      step /= 2;
      next = ll(a + step * da, b + step * db);
    }
    da *= step;
    db *= step;
    a += da;
    b += db;
    const done = Math.abs(next - cur) < 1e-10;
    cur = next;
    if (done || Math.abs(a) > 50 || Math.abs(b) > 50) break;
  }
  return Float64Array.from(L, (l) => sig(a + b * l));
}

/** Spearman's rank correlation. */
function spearman(a: ArrayLike<number>, b: ArrayLike<number>): number {
  const ra = ranks(a);
  const rb = ranks(b);
  const ma = mean(ra);
  const mb = mean(rb);
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < ra.length; i++) {
    ab += (ra[i] - ma) * (rb[i] - mb);
    aa += (ra[i] - ma) ** 2;
    bb += (rb[i] - mb) ** 2;
  }
  return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0;
}

// ---------- report types ----------

export interface Mark {
  metric: string;
  op: "<=" | ">=";
  value: number;
  /** For metric finding_p: the pattern named in advance, and optionally its strongest group. */
  column?: string;
  kind?: "bias" | "spread";
  group?: string;
}
const FINDING_P = "p-value of one pattern named in advance (column, kind), tested alone; 1 when its strongest group is not the one named";
export const METRICS: Record<Mode, Record<string, string>> = {
  value: {
    median_abs_error: "median absolute error",
    mean_abs_error: "mean absolute error",
    rms_error: "root-mean-square error",
    beats_line: "1 when the model's median absolute error is at most the straight line's",
    beats_mean: "1 when the model's median absolute error is at most the mean's",
    stated_coverage: "share of rows inside the stated interval",
    replicated_findings: "number of patterns that held up in the half they were not found in",
    finding_p: FINDING_P,
  },
  probability: {
    brier: "Brier score",
    log_loss: "log loss",
    skill: "Brier skill against the base rate (1 - Brier / Brier of the base rate)",
    ece: "expected calibration error (10 bins)",
    confident_error_rate: "share wrong among forecasts at 0.9 or more (or 0.1 or less)",
    honesty_p: "p-value of the test that the probabilities are honest: average level, spread and curve together, against outcomes redrawn from the stated probabilities (small: they are not)",
    level_p: "p-value (adjusted) of the average level: are events as frequent as the probabilities say?",
    slope_p: "p-value (adjusted) of the spread: are the probabilities too sure or too timid?",
    mcb: "miscalibration of the Brier score, CORP (0: the isotonic curve is the diagonal)",
    confidence_p: "p-value of Spiegelhalter's z against outcomes redrawn from the stated probabilities (kept from 1.1.0; honesty_p is the test DK reads)",
    replicated_findings: "number of patterns that held up in the half they were not found in",
    finding_p: FINDING_P,
  },
};

/**
 * One group of a pattern. Value mode: bias = median error, spread = median absolute error, band90 = the error band
 * that holds 90 % of the group. Probability mode, measured from the overall recalibration c (logistic, level and
 * slope; 1.3.0): bias = mean of (c(probability) - outcome), above 0 where events are rarer than forecasts of the same
 * probability elsewhere; spread = mean of (c(probability) - outcome) × sign(probability - 0.5), above 0 where forecasts
 * lean further toward 0 or 1 than the rest; band90 = null. A shift or a lean shared by every forecast is in c, not in a group.
 */
export interface Group {
  label: string;
  n: number;
  bias: number;
  spread: number;
  band90: number | null;
}
export interface Finding {
  column: string;
  kind: "bias" | "spread";
  level: "between set-ups" | "within set-ups" | "rows";
  /** Effect size: share of the variance between groups (descriptive; the test uses the studentized statistic). */
  eta2: number;
  /** Permutation p-value of this pattern alone, and adjusted for every pattern tried. */
  p: number;
  p_adjusted: number;
  /** Bias: the group furthest from the rest, either side; spread: the group that misses most. */
  top: string;
  status: "replicated" | "significant" | "not significant";
  groups: Group[];
}
export interface Baseline {
  name: "straight line" | "mean" | "base rate";
  rows: number;
  model: number;
  baseline: number;
  model_better: boolean;
  units_compared: number;
  units_model_better: number;
  p_sign: number;
}
export interface Report {
  dk: typeof DK;
  config: Config & { error_resolved: "relative" | "absolute" | "probability" };
  data: { rows_in: number; rows_used: number; rows_dropped: number; dropped_reason: string | null; units: number | null };
  accuracy: Record<string, number>;
  baselines: Baseline[];
  calibration: {
    stated: { level: number; n: number; inside: number; coverage: number; p: number; reading: "consistent" | "overconfident" | "underconfident" } | null;
    /** The band that holds new rows of these set-ups (conformal over rows). */
    band: { level: number; half_width: number }[] | null;
    /** The band that holds a row of a new set-up (hierarchical conformal); half_width null: too few set-ups for the level. */
    band_new_setup: { level: number; half_width: number | null }[] | null;
    reliability: { bin: string; n: number; mean_p: number; observed: number; low: number; high: number }[] | null;
    ece: number | null;
    confident: { n: number; wrong: number; rate: number } | null;
    /**
     * Are the stated probabilities honest? Three statistics, each read against outcome sets redrawn from the stated
     * probabilities (exact under honesty), adjusted together (min-P):
     *  level: sum of (outcome - probability), calibration in the large; above 0: the probabilities are too low.
     *  slope: sum of (outcome - probability)(logit p - m), m the weighted mean logit (Cox 1958 slope score, orthogonal
     *    to the level): below 0, too sure; above 0, too timid. Unlike Spiegelhalter's z, a shift does not move it.
     *  curve: CORP miscalibration of the Brier score (isotonic curve against the diagonal): any departure, anywhere.
     * spiegelhalter: 1.1.0's test, kept for locks that name confidence_p.
     */
    honesty: {
      p: number;
      reading: "consistent" | "not honest";
      redraws: number;
      level: { z: number; p: number; p_adjusted: number; reading: "consistent" | "too low" | "too high" };
      slope: { z: number; p: number; p_adjusted: number; reading: "consistent" | "too sure" | "too timid" };
      curve: { mcb: number; dsc: number; unc: number; p: number; p_adjusted: number; reading: "consistent" | "off the curve" };
      spiegelhalter: { z: number; p: number };
    } | null;
    /** The isotonic (CORP) curve at up to 50 points, with the 90 % band of curves from honest redraws. */
    curve: { p: number; fitted: number; low: number; high: number }[] | null;
  };
  findings: {
    tried: number;
    skipped: string[];
    permutations: number;
    list: Finding[];
    /**
     * The held-out check over `splits` random halves: in each, the strongest pattern of the first half is tested
     * alone in the second (p_B, or 1 when the direction differs). q = min(1, 2 × median of p_B over every split, 1 when
     * not chosen): replicated when q < 0.05 (Meinshausen, Meier and Buehlmann 2009, gamma 0.5).
     */
    replication: { possible: boolean; items: number; splits: number; list: { column: string; kind: "bias" | "spread"; chosen: number; confirmed: number; q: number }[]; replicated: boolean } | null;
    /** Columns whose rank correlation with the measured value is 0.95 or more: possibly computed from it. */
    derived: { column: string; rho: number }[];
  };
  marks: (Mark & { actual: number | null; holds: boolean | null })[];
  lock_sha256: string | null;
  limitations: string[];
}

export const LIMITATIONS = [
  "DK cannot prove a model right. It shows how wrong it was on the data you gave, where, and whether a pattern is likely to be noise.",
  "A finding is a pattern in these errors, not a cause. Freeze it as a prediction and test it on new data before you rely on it.",
  "Set-ups (the unit columns) are treated as independent of each other. If rows of different set-ups share causes you did not name, the p-values are optimistic.",
  "The bands hold on average: the first for new rows of these set-ups, the second for a row of a new set-up like these ones. Not for conditions outside the data.",
  "Patterns are looked for one column at a time; numeric columns are cut in three equal parts. A pattern that needs two columns together, or sits in a narrow range, can be missed.",
  "A column computed from the measured value, or recorded after it, can show a pattern by regression to the mean. DK flags a column whose rank correlation with the measured value is 0.95 or more; it cannot see how a column was made.",
  "Straight line and mean are fitted inside each set-up, leaving the row out. A set-up needs 3 rows for the line and 2 for the mean.",
  "Nothing is stored unless you freeze a lock, and then only its SHA-256 (and its text, if you choose to publish it).",
];

// ---------- the analysis ----------

interface Test {
  column: string;
  kind: "bias" | "spread";
  fam: number;
  labels: Int32Array;
  names: string[];
}
interface Family {
  level: Finding["level"];
  /** Bias and spread values at this family's level (rows or set-ups). */
  bias: Float64Array;
  spread: Float64Array;
  /** Blocks for within-set-up permutation (null = permute everything). */
  blocks: number[][] | null;
}

/** Labels of one candidate column over the used rows: categories, or three bins of a numeric column. */
function candidate(values: string[]): { labels: Int32Array; names: string[] } | null {
  const nums = values.map(num);
  const numeric = nums.every(Number.isFinite);
  const distinct = [...new Set(values)];
  if (numeric && distinct.length > 8) {
    const s = sorted(nums);
    const t1 = quantile(s, 1 / 3);
    const t2 = quantile(s, 2 / 3);
    const edges = t1 === t2 ? [t1] : [t1, t2];
    const names = edges.length === 1 ? [`≤ ${fmt3(t1)}`, `> ${fmt3(t1)}`] : [`≤ ${fmt3(t1)}`, `${fmt3(t1)}–${fmt3(t2)}`, `> ${fmt3(t2)}`];
    const labels = Int32Array.from(nums, (v) => (v <= edges[0] ? 0 : edges.length === 1 || v <= edges[1] ? 1 : 2));
    return new Set(labels).size > 1 ? { labels, names } : null;
  }
  if (distinct.length < 2 || distinct.length > LIMITS.levels) return null;
  const names = numeric ? distinct.sort((a, b) => num(a) - num(b)) : distinct.sort();
  const at = new Map(names.map((n, i) => [n, i]));
  return { labels: Int32Array.from(values, (v) => at.get(v)!), names: names.map((n) => n || "(empty)") };
}

/** eta² of values by labels (between-group share of the total sum of squares). */
function eta2(v: Float64Array, labels: Int32Array, k: number, perm: Int32Array | null): number {
  const s = new Float64Array(k);
  const c = new Float64Array(k);
  let tot = 0;
  let tot2 = 0;
  for (let i = 0; i < v.length; i++) {
    const x = perm ? v[perm[i]] : v[i];
    s[labels[i]] += x;
    c[labels[i]]++;
    tot += x;
    tot2 += x * x;
  }
  const ss = tot2 - (tot * tot) / v.length;
  if (!(ss > 0)) return 0;
  let b = -(tot * tot) / v.length;
  for (let g = 0; g < k; g++) if (c[g]) b += (s[g] * s[g]) / c[g];
  return b / ss;
}

/** Sample variance. */
function variance(v: ArrayLike<number>): number {
  if (v.length < 2) return 0;
  const m = mean(v);
  let s = 0;
  for (let i = 0; i < v.length; i++) s += (v[i] - m) ** 2;
  return s / (v.length - 1);
}

/**
 * Studentized between-group statistic (1.3.0): sum over groups of n_g (mean_g - weighted mean)² / s_g², the weights
 * n_g / s_g² (Welch 1951; permuted, it stays exact when the groups are alike and keeps its level when only their
 * variances differ, Chung and Romano 2013). Each group's variance is shrunk by one pseudo-row of the total variance vt,
 * so a group of one row is defined. eta² (1.2.0) called a noisy small group a bias in 12-30 % of honest datasets.
 */
function stud(v: Float64Array, labels: Int32Array, k: number, perm: Int32Array | null, vt: number): number {
  if (!(vt > 0)) return 0;
  const s = new Float64Array(k);
  const q = new Float64Array(k);
  const c = new Float64Array(k);
  for (let i = 0; i < v.length; i++) {
    const x = perm ? v[perm[i]] : v[i];
    const g = labels[i];
    s[g] += x;
    q[g] += x * x;
    c[g]++;
  }
  let W = 0;
  let WM = 0;
  const w = new Float64Array(k);
  const m = new Float64Array(k);
  for (let g = 0; g < k; g++) {
    if (!c[g]) continue;
    m[g] = s[g] / c[g];
    const ss = Math.max(0, q[g] - s[g] * m[g]);
    w[g] = (c[g] * c[g]) / (ss + vt);
    W += w[g];
    WM += w[g] * m[g];
  }
  const mw = WM / W;
  let T = 0;
  for (let g = 0; g < k; g++) if (c[g]) T += w[g] * (m[g] - mw) ** 2;
  return T;
}

/** Each group's mean deviation from the overall mean (NaN for an empty group). */
function deviations(v: Float64Array, labels: Int32Array, k: number): Float64Array {
  const s = new Float64Array(k);
  const c = new Float64Array(k);
  let tot = 0;
  for (let i = 0; i < v.length; i++) {
    s[labels[i]] += v[i];
    c[labels[i]]++;
    tot += v[i];
  }
  const m = v.length ? tot / v.length : 0;
  return Float64Array.from(s, (x, g) => (c[g] ? x / c[g] - m : NaN));
}
/**
 * The group a pattern is strongest in. Bias: the group furthest from the rest, either side (1.2.0; 1.1.0 took the
 * highest group, which is a coin flip when one group is low and the others tie). Spread: the group that misses most.
 */
function topGroup(v: Float64Array, labels: Int32Array, k: number, kind: "bias" | "spread"): number {
  const d = deviations(v, labels, k);
  let best = -1;
  for (let g = 0; g < k; g++) {
    if (!Number.isFinite(d[g])) continue;
    const x = kind === "bias" ? Math.abs(d[g]) : d[g];
    if (best < 0 || x > (kind === "bias" ? Math.abs(d[best]) : d[best])) best = g;
  }
  return best;
}
/** Two halves show the same pattern when their group profiles agree: the inner product of their deviations is positive. */
function sameProfile(a: Float64Array, la: Int32Array, b: Float64Array, lb: Int32Array, k: number): boolean {
  const da = deviations(a, la, k);
  const db = deviations(b, lb, k);
  let dot = 0;
  for (let g = 0; g < k; g++) if (Number.isFinite(da[g]) && Number.isFinite(db[g])) dot += da[g] * db[g];
  return dot > 0;
}

function shuffleInto(perm: Int32Array, blocks: number[][] | null, r: () => number) {
  if (!blocks) {
    for (let i = perm.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = perm[i];
      perm[i] = perm[j];
      perm[j] = t;
    }
    return;
  }
  for (const b of blocks)
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = perm[b[i]];
      perm[b[i]] = perm[b[j]];
      perm[b[j]] = t;
    }
}

/**
 * The pattern search on a subset of rows: families (between set-ups, within set-ups, or rows), every test's
 * studentized statistic (on ranks in value mode), permutation p-values, and min-P adjusted p-values over every test.
 */
function search(rowsIdx: number[], e: Float64Array, sv: Float64Array, prob: boolean, unitOf: Int32Array | null, cands: { column: string; labels: Int32Array; names: string[] }[], B: number, seed: number) {
  // Value mode tests ranks (errors are heavy-tailed); probability mode tests the raw miss, which is bounded.
  const tb = (a: number[]) => (prob ? Float64Array.from(a) : ranks(a));
  const agg = prob ? mean : median;
  const fams: Family[] = [];
  const tests: Test[] = [];
  const famLabels: Int32Array[][] = [];
  if (unitOf) {
    const units = [...new Set(rowsIdx.map((i) => unitOf[i]))];
    const uix = new Map(units.map((u, n) => [u, n]));
    const members: number[][] = units.map(() => []);
    rowsIdx.forEach((i, n) => members[uix.get(unitOf[i])!].push(n));
    const between = cands.filter((c) => members.every((m) => m.every((n) => c.labels[rowsIdx[n]] === c.labels[rowsIdx[m[0]]])));
    const within = cands.filter((c) => !between.includes(c));
    if (between.length) {
      const ub = members.map((m) => agg(m.map((n) => e[rowsIdx[n]])));
      const us = Float64Array.from(members, (m) => agg(m.map((n) => sv[rowsIdx[n]])));
      fams.push({ level: "between set-ups", bias: tb(ub), spread: tb(Array.from(us)), blocks: null });
      famLabels.push(between.map((c) => Int32Array.from(members, (m) => c.labels[rowsIdx[m[0]]])));
      between.forEach((c, j) => (["bias", "spread"] as const).forEach((kind) => tests.push({ column: c.column, kind, fam: fams.length - 1, labels: famLabels[fams.length - 1][j], names: c.names })));
    }
    if (within.length) {
      fams.push({ level: "within set-ups", bias: tb(rowsIdx.map((i) => e[i])), spread: tb(rowsIdx.map((i) => sv[i])), blocks: members.filter((m) => m.length > 1) });
      famLabels.push(within.map((c) => Int32Array.from(rowsIdx, (i) => c.labels[i])));
      within.forEach((c, j) => (["bias", "spread"] as const).forEach((kind) => tests.push({ column: c.column, kind, fam: fams.length - 1, labels: famLabels[fams.length - 1][j], names: c.names })));
    }
  } else if (cands.length) {
    fams.push({ level: "rows", bias: tb(rowsIdx.map((i) => e[i])), spread: tb(rowsIdx.map((i) => sv[i])), blocks: null });
    famLabels.push(cands.map((c) => Int32Array.from(rowsIdx, (i) => c.labels[i])));
    cands.forEach((c, j) => (["bias", "spread"] as const).forEach((kind) => tests.push({ column: c.column, kind, fam: 0, labels: famLabels[0][j], names: c.names })));
  }
  const T = tests.length;
  const obs = new Float64Array(T);
  const eta = new Float64Array(T);
  const nulls = tests.map(() => new Float64Array(B));
  const k = tests.map((t) => t.names.length);
  const vt = fams.map((f) => ({ bias: variance(f.bias), spread: variance(f.spread) }));
  const valuesOf = (t: Test) => (t.kind === "bias" ? fams[t.fam].bias : fams[t.fam].spread);
  tests.forEach((t, j) => {
    obs[j] = stud(valuesOf(t), t.labels, k[j], null, vt[t.fam][t.kind]);
    eta[j] = eta2(valuesOf(t), t.labels, k[j], null);
  });
  const r = rng(seed);
  fams.forEach((f, fi) => {
    const perm = Int32Array.from({ length: f.bias.length }, (_, i) => i);
    for (let b = 0; b < B; b++) {
      shuffleInto(perm, f.blocks, r);
      tests.forEach((t, j) => {
        if (t.fam === fi) nulls[j][b] = stud(t.kind === "bias" ? f.bias : f.spread, t.labels, k[j], perm, vt[fi][t.kind]);
      });
    }
  });
  // Per-test permutation p-values, then min-P over every test of every family (Westfall and Young 1993).
  const sortedNull = nulls.map((n) => Float64Array.from(n).sort());
  const pOf = (j: number, x: number) => {
    const s = sortedNull[j];
    let lo = 0;
    let hi = s.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (s[m] < x - 1e-12) lo = m + 1;
      else hi = m;
    }
    return (1 + (s.length - lo)) / (B + 1);
  };
  const p = Array.from(obs, (x, j) => pOf(j, x));
  // A redraw's own p-value is ranked among the other redraws and the observed value, the same B + 1 set the observed
  // value is ranked in (1.3.0; before, the redraw counted itself and not the observed value, one rank too high, which
  // let about 7 % of pure-noise tables show a finding instead of 5 %).
  const pNull = (j: number, x: number) => pOf(j, x) - 1 / (B + 1) + (obs[j] >= x - 1e-12 ? 1 / (B + 1) : 0);
  const minP = new Float64Array(B);
  for (let b = 0; b < B; b++) {
    let m = 1;
    for (let j = 0; j < T; j++) m = Math.min(m, pNull(j, nulls[j][b]));
    minP[b] = m;
  }
  const adj = p.map((pj) => {
    let c = 0;
    for (let b = 0; b < B; b++) if (minP[b] <= pj + 1e-12) c++;
    return (1 + c) / (B + 1);
  });
  return { tests, fams, obs, eta, p, adj };
}

export function analyze(table: Table, cfg: Config, opts: { marks?: Mark[]; lock_sha256?: string | null } = {}): Report {
  const col = (c: string) => table.columns.indexOf(c);
  const iM = col(cfg.measured);
  const iP = col(cfg.predicted);
  const prob = cfg.mode === "probability";
  // Rows that can be used, and the error convention.
  let positive = true;
  for (const r of table.rows) {
    const m = num(r[iM]);
    if (Number.isFinite(m) && Number.isFinite(num(r[iP])) && !(m > 0)) positive = false;
  }
  const rel = !prob && (cfg.error === "relative" || (cfg.error === "auto" && positive));
  const used: number[] = [];
  let reason: string | null = null;
  table.rows.forEach((r, i) => {
    const m = num(r[iM]);
    const p = num(r[iP]);
    if (!Number.isFinite(m) || !Number.isFinite(p)) reason ??= "measured or predicted is not a number";
    else if (prob && !((m === 0 || m === 1) && p >= 0 && p <= 1)) reason ??= "probability mode needs outcomes 0 or 1 and probabilities from 0 to 1";
    else if (rel && !(m > 0)) reason ??= "relative error needs measured values above 0";
    else used.push(i);
  });
  const n = used.length;
  const M = Float64Array.from(used, (i) => num(table.rows[i][iM]));
  const P = Float64Array.from(used, (i) => num(table.rows[i][iP]));
  // e is indexed by position in `used`.
  const e = Float64Array.from({ length: n }, (_, j) => (rel ? P[j] / M[j] - 1 : P[j] - M[j]));
  const ae = e.map(Math.abs);
  // Probability mode: the overall calibration curve, isotonic in the stated probability (CORP: equal probabilities
  // pooled first, then pool adjacent violators). Blocks of equal probability, in increasing order.
  const ord = Array.from({ length: n }, (_, j) => j).sort((a, b) => P[a] - P[b]);
  const blockOf = new Int32Array(n);
  const blockP: number[] = [];
  const blockN: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = ord[i];
    if (i === 0 || P[j] !== P[ord[i - 1]]) {
      blockP.push(P[j]);
      blockN.push(0);
    }
    blockOf[j] = blockP.length - 1;
    blockN[blockP.length - 1]++;
  }
  const blockSum = (y: ArrayLike<number>) => {
    const s = new Float64Array(blockP.length);
    for (let j = 0; j < n; j++) s[blockOf[j]] += y[j];
    return s;
  };
  const fitted = prob ? pav(blockSum(M), blockN) : null;
  const cal = prob ? recalibrate(P, M) : null;
  // What the pattern search looks at. Value mode: the error and its size. Probability mode (1.3.0): the miss measured
  // from the overall recalibration (logistic, level and slope: Cox 1958), so that a shift or a lean shared by every
  // forecast is not read as a pattern in a group; 1.2.0 measured it from the stated probability and found a "spread"
  // pattern in 100 % of datasets where every forecast was simply 0.15 too low. The isotonic curve was tried first and
  // dropped in development: its many steps absorbed the groups' own departures (the simulated forecaster's south, 0.12
  // too high, was no longer found). A ranked "surprise" (before 1.0.0) flagged 60 of 60 honest simulated forecasters.
  const fe = prob ? Float64Array.from({ length: n }, (_, j) => cal![j] - M[j]) : e;
  const sv = prob ? Float64Array.from({ length: n }, (_, j) => (cal![j] - M[j]) * Math.sign(P[j] - 0.5)) : ae;
  const unitKey = cfg.unit.length ? used.map((i) => cfg.unit.map((c) => table.rows[i][col(c)]).join(" | ")) : null;
  const unitIds = unitKey ? [...new Set(unitKey)] : null;
  const unitOf = unitKey ? Int32Array.from(unitKey, (u) => unitIds!.indexOf(u)) : null;
  const members: number[][] = unitIds ? unitIds.map(() => []) : [Array.from({ length: n }, (_, j) => j)];
  if (unitOf) for (let j = 0; j < n; j++) members[unitOf[j]].push(j);

  // 1. Accuracy.
  const accuracy: Record<string, number> = prob
    ? (() => {
        let brier = 0;
        let ll = 0;
        let hits = 0;
        for (let j = 0; j < n; j++) {
          brier += (P[j] - M[j]) ** 2;
          const q = Math.min(1 - 1e-6, Math.max(1e-6, P[j]));
          ll -= M[j] ? Math.log(q) : Math.log(1 - q);
          if ((P[j] >= 0.5 ? 1 : 0) === M[j]) hits++;
        }
        return { brier: brier / n, log_loss: ll / n, accuracy: hits / n, base_rate: mean(M) };
      })()
    : { median_abs_error: median(ae), mean_abs_error: mean(ae), rms_error: Math.sqrt(mean(e.map((x) => x * x))), median_error: median(e) };

  // 2. Baselines, fitted inside each set-up, leaving the row out.
  const baselines: Baseline[] = [];
  const errOf = (pred: number, j: number) => (prob ? (pred - M[j]) ** 2 : Math.abs(rel ? pred / M[j] - 1 : pred - M[j]));
  const modelErr = (j: number) => (prob ? (P[j] - M[j]) ** 2 : ae[j]);
  const compare = (name: Baseline["name"], pred: Float64Array) => {
    const ok = Array.from({ length: n }, (_, j) => j).filter((j) => Number.isFinite(pred[j]));
    if (!ok.length) return;
    const mod = ok.map(modelErr);
    const base = ok.map((j) => errOf(pred[j], j));
    const okSet = new Set(ok);
    const groups = unitOf ? members : ok.map((j) => [j]);
    let compared = 0;
    let better = 0;
    for (const g of groups) {
      const js = g.filter((j) => okSet.has(j));
      if (!js.length) continue;
      const a = median(js.map(modelErr));
      const b = median(js.map((j) => errOf(pred[j], j)));
      if (a === b) continue;
      compared++;
      if (a < b) better++;
    }
    const agg = prob ? mean : median;
    const model = agg(mod);
    const baseline = agg(base);
    baselines.push({ name, rows: ok.length, model, baseline, model_better: model <= baseline, units_compared: compared, units_model_better: better, p_sign: binomTwoSided(better, compared, 0.5) });
  };
  if (prob) {
    const tot = mean(M) * n;
    compare("base rate", Float64Array.from({ length: n }, (_, j) => (n > 1 ? (tot - M[j]) / (n - 1) : NaN)));
  } else {
    if (cfg.x) {
      const ix = col(cfg.x);
      const X = Float64Array.from(used, (i) => num(table.rows[i][ix]));
      const line = new Float64Array(n).fill(NaN);
      for (const g of members) {
        const js = g.filter((j) => Number.isFinite(X[j]));
        if (js.length < 3) continue;
        const mx = mean(js.map((j) => X[j]));
        const my = mean(js.map((j) => M[j]));
        let sx = 0, sy = 0, sxx = 0, sxy = 0;
        for (const j of js) {
          const dx = X[j] - mx, dy = M[j] - my;
          sx += dx; sy += dy; sxx += dx * dx; sxy += dx * dy;
        }
        for (const j of js) {
          const dx = X[j] - mx, dy = M[j] - my;
          const k = js.length - 1;
          const ax = sx - dx, ay = sy - dy;
          const vxx = sxx - dx * dx - (ax * ax) / k;
          if (!(vxx > 1e-12 * (sxx + 1e-300))) continue;
          const b = (sxy - dx * dy - (ax * ay) / k) / vxx;
          line[j] = my + ay / k + b * (dx - ax / k);
        }
      }
      compare("straight line", line);
    }
    const avg = new Float64Array(n).fill(NaN);
    for (const g of members) {
      if (g.length < 2) continue;
      let s = 0;
      for (const j of g) s += M[j];
      for (const j of g) avg[j] = (s - M[j]) / (g.length - 1);
    }
    compare("mean", avg);
  }

  // 3. Calibration: the stated intervals, the band the model needs, stated probabilities.
  let stated: Report["calibration"]["stated"] = null;
  if (!prob && cfg.lower && cfg.upper) {
    const il = col(cfg.lower), iu = col(cfg.upper);
    let k = 0, m = 0;
    used.forEach((i, j) => {
      const lo = num(table.rows[i][il]), hi = num(table.rows[i][iu]);
      if (!Number.isFinite(lo) || !Number.isFinite(hi)) return;
      m++;
      if (M[j] >= Math.min(lo, hi) && M[j] <= Math.max(lo, hi)) k++;
    });
    const level = cfg.level ?? 0.9;
    const p = binomTwoSided(k, m, level);
    stated = { level, n: m, inside: k, coverage: m ? k / m : NaN, p, reading: p < 0.05 ? (k / m < level ? "overconfident" : "underconfident") : "consistent" };
  }
  const LEVELS = [0.5, 0.9, 0.95];
  const band = prob ? null : LEVELS.map((level) => ({ level, half_width: conformal(ae, level) }));
  // A row of a new set-up: rows of a set-up share its error, so the row band can be too narrow for the next set-up.
  const band_new_setup = prob || !unitIds ? null : LEVELS.map((level) => ({ level, half_width: hierarchicalQuantile(members.map((g) => g.map((j) => ae[j])), level) }));
  let reliability: Report["calibration"]["reliability"] = null;
  let ece: number | null = null;
  let confident: Report["calibration"]["confident"] = null;
  let honesty: Report["calibration"]["honesty"] = null;
  let curve: Report["calibration"]["curve"] = null;
  if (prob) {
    reliability = [];
    ece = 0;
    for (let b = 0; b < 10; b++) {
      const js = Array.from({ length: n }, (_, j) => j).filter((j) => Math.min(9, Math.floor(P[j] * 10)) === b);
      if (!js.length) continue;
      const mp = mean(js.map((j) => P[j]));
      const k = js.reduce((t, j) => t + M[j], 0);
      const [low, high] = wilson(k, js.length);
      reliability.push({ bin: `${(b / 10).toFixed(1)}–${((b + 1) / 10).toFixed(1)}`, n: js.length, mean_p: mp, observed: k / js.length, low, high });
      ece += (js.length / n) * Math.abs(mp - k / js.length);
    }
    const cj = Array.from({ length: n }, (_, j) => j).filter((j) => P[j] >= 0.9 || P[j] <= 0.1);
    const wrong = cj.filter((j) => (P[j] >= 0.5 ? 1 : 0) !== M[j]).length;
    confident = { n: cj.length, wrong, rate: cj.length ? wrong / cj.length : NaN };
    // Honesty (1.3.0). Every statistic is read against outcome sets redrawn from the stated probabilities themselves
    // (consistency resampling, Broecker and Smith 2007; DK1 found the normal reading too loose, DK2 tested this).
    // 1.2.0 read the sign of Spiegelhalter's z as "too sure" or "too timid"; with every probability below 0.5 a model
    // that was only too low came out "too sure" in 100 % of datasets, and a shift of 0.10 was caught in 4 %.
    const L = Float64Array.from(P, (p) => Math.log(Math.min(1 - 1e-6, Math.max(1e-6, p)) / (1 - Math.min(1 - 1e-6, Math.max(1e-6, p)))));
    let sw = 0;
    let swl = 0;
    for (let j = 0; j < n; j++) {
      const w = P[j] * (1 - P[j]);
      sw += w;
      swl += w * L[j];
    }
    const mL = sw > 0 ? swl / sw : 0;
    let va = 0;
    let vb = 0;
    let vs = 0;
    for (let j = 0; j < n; j++) {
      const w = P[j] * (1 - P[j]);
      va += w;
      vb += w * (L[j] - mL) ** 2;
      vs += w * (1 - 2 * P[j]) ** 2;
    }
    const brierOf = (y: ArrayLike<number>) => {
      let t = 0;
      for (let j = 0; j < n; j++) t += (P[j] - y[j]) ** 2;
      return t / n;
    };
    // Brier score of the isotonic curve fitted to outcomes y, from block sums (outcomes are 0 or 1).
    const curveBrier = (s: Float64Array, f: Float64Array) => {
      let t = 0;
      for (let b = 0; b < f.length; b++) t += blockN[b] * f[b] * f[b] - 2 * f[b] * s[b] + s[b];
      return t / n;
    };
    const stats = (y: ArrayLike<number>, f: Float64Array, s: Float64Array) => {
      let a = 0;
      let bb = 0;
      let sp = 0;
      for (let j = 0; j < n; j++) {
        const d = y[j] - P[j];
        a += d;
        bb += d * (L[j] - mL);
        sp += d * (1 - 2 * P[j]);
      }
      return { a, b: bb, s: sp, mcb: Math.max(0, brierOf(y) - curveBrier(s, f)) };
    };
    const obs = stats(M, fitted!, blockSum(M));
    const R = HONESTY_REDRAWS;
    const nul = { a: new Float64Array(R), b: new Float64Array(R), s: new Float64Array(R), mcb: new Float64Array(R) };
    // The curve band: honest redraws' isotonic curves at up to 50 points spread over the forecasts.
    const G = Math.min(50, blockP.length);
    const gridBlocks = [...new Set(Array.from({ length: G }, (_, g) => blockOf[ord[Math.round(((n - 1) * g) / Math.max(1, G - 1))]]))];
    const bandVals = gridBlocks.map(() => new Float64Array(R));
    const rr = rng(cfg.seed + 5);
    const ys = new Float64Array(n);
    for (let r = 0; r < R; r++) {
      for (let j = 0; j < n; j++) ys[j] = rr() < P[j] ? 1 : 0;
      const s = blockSum(ys);
      const f = pav(s, blockN);
      const st = stats(ys, f, s);
      nul.a[r] = Math.abs(st.a);
      nul.b[r] = Math.abs(st.b);
      nul.s[r] = Math.abs(st.s);
      nul.mcb[r] = st.mcb;
      gridBlocks.forEach((gb, g) => (bandVals[g][r] = f[gb]));
    }
    const sortedNull = { a: sorted(nul.a), b: sorted(nul.b), s: sorted(nul.s), mcb: sorted(nul.mcb) };
    const pAt = (s: Float64Array, x: number) => {
      let lo = 0;
      let hi = s.length;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (s[m] < x - 1e-12) lo = m + 1;
        else hi = m;
      }
      return (1 + (s.length - lo)) / (R + 1);
    };
    const pa = pAt(sortedNull.a, Math.abs(obs.a));
    const pb = pAt(sortedNull.b, Math.abs(obs.b));
    const pc = pAt(sortedNull.mcb, obs.mcb);
    // Adjusted together (single-step min-P over the redraws, Westfall and Young 1993); a redraw is ranked among the
    // other redraws and the observed value, as in search().
    const pRe = (s: Float64Array, x: number, o: number) => pAt(s, x) - 1 / (R + 1) + (o >= x - 1e-12 ? 1 / (R + 1) : 0);
    const minP = Float64Array.from({ length: R }, (_, r) => Math.min(pRe(sortedNull.a, nul.a[r], Math.abs(obs.a)), pRe(sortedNull.b, nul.b[r], Math.abs(obs.b)), pRe(sortedNull.mcb, nul.mcb[r], obs.mcb)));
    const adj = (p: number) => (1 + minP.filter((m) => m <= p + 1e-12).length) / (R + 1);
    const [aa, ab, ac] = [adj(pa), adj(pb), adj(pc)];
    const unc = mean(M) * (1 - mean(M));
    const curveScore = brierOf(M) - obs.mcb;
    const pOverall = Math.min(aa, ab, ac);
    honesty = {
      p: pOverall,
      reading: pOverall < 0.05 ? "not honest" : "consistent",
      redraws: R,
      level: { z: va > 0 ? obs.a / Math.sqrt(va) : 0, p: pa, p_adjusted: aa, reading: aa < 0.05 ? (obs.a > 0 ? "too low" : "too high") : "consistent" },
      slope: { z: vb > 0 ? obs.b / Math.sqrt(vb) : 0, p: pb, p_adjusted: ab, reading: ab < 0.05 ? (obs.b < 0 ? "too sure" : "too timid") : "consistent" },
      curve: { mcb: obs.mcb, dsc: unc - curveScore, unc, p: pc, p_adjusted: ac, reading: ac < 0.05 ? "off the curve" : "consistent" },
      spiegelhalter: { z: vs > 0 ? obs.s / Math.sqrt(vs) : 0, p: pAt(sortedNull.s, Math.abs(obs.s)) },
    };
    curve = gridBlocks.map((gb, g) => {
      const v = sorted(bandVals[g]);
      return { p: blockP[gb], fitted: fitted![gb], low: quantile(v, 0.05), high: quantile(v, 0.95) };
    });
    accuracy.skill = baselines[0] ? 1 - baselines[0].model / baselines[0].baseline : NaN;
  }

  // 4. Patterns in the errors: every candidate column, adjusted for every test tried; then the split replication.
  const skip = new Set([cfg.measured, cfg.lower, cfg.upper, ...cfg.unit, ...cfg.ignore].filter(Boolean) as string[]);
  const skipped: string[] = [];
  const cands: { column: string; labels: Int32Array; names: string[] }[] = [];
  for (const c of table.columns) {
    if (skip.has(c)) continue;
    const cand = candidate(used.map((i) => table.rows[i][col(c)]));
    if (cand) cands.push({ column: c, ...cand });
    else skipped.push(c);
  }
  const all = Array.from({ length: n }, (_, j) => j);
  const groupsOf = (t: { labels: Int32Array; names: string[] }, js: number[]): Group[] =>
    t.names
      .map((label, g) => {
        const sel = js.filter((j) => t.labels[j] === g);
        return prob
          ? { label, n: sel.length, bias: mean(sel.map((j) => fe[j])), spread: mean(sel.map((j) => sv[j])), band90: null }
          : { label, n: sel.length, bias: median(sel.map((j) => e[j])), spread: median(sel.map((j) => ae[j])), band90: conformal(sel.map((j) => ae[j]), 0.9) };
      })
      .filter((g) => g.n > 0);
  const full = search(all, fe, sv, prob, unitOf, cands, cfg.permutations, cfg.seed);
  const candOf = (c: string) => cands.find((x) => x.column === c)!;
  let replication: Report["findings"]["replication"] = null;
  const items = unitIds ? unitIds.length : n;
  if (cands.length) {
    if (items < LIMITS.min_split) replication = { possible: false, items, splits: 0, list: [], replicated: false };
    else {
      // 1.2.0 used one split: the same data could be "replicated" under one seed and not under another. Now every
      // split votes, and a pattern counts only if its median held-out p-value, doubled, stays below 0.05.
      const S = LIMITS.splits;
      const pB = new Map<string, Float64Array>();
      const tally = new Map<string, { column: string; kind: "bias" | "spread"; chosen: number; confirmed: number }>();
      for (let s = 0; s < S; s++) {
        const r = rng(cfg.seed + 1 + 7919 * s);
        const order = Array.from({ length: items }, (_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(r() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        const inA = new Uint8Array(items);
        order.slice(0, items >> 1).forEach((i) => (inA[i] = 1));
        const A = all.filter((j) => inA[unitOf ? unitOf[j] : j]);
        const Bh = all.filter((j) => !inA[unitOf ? unitOf[j] : j]);
        const sa = search(A, fe, sv, prob, unitOf, cands, LIMITS.split_permutations, cfg.seed + 2 + 7919 * s);
        let best = -1;
        sa.adj.forEach((a, j) => {
          if (best < 0 || a < sa.adj[best] || (a === sa.adj[best] && (sa.p[j] < sa.p[best] || (sa.p[j] === sa.p[best] && sa.eta[j] > sa.eta[best])))) best = j;
        });
        if (best < 0) continue;
        const t = sa.tests[best];
        const sb = search(Bh, fe, sv, prob, unitOf, [candOf(t.column)], cfg.permutations, cfg.seed + 3 + 7919 * s);
        const jb = sb.tests.findIndex((x) => x.kind === t.kind);
        const tb = sb.tests[jb];
        const va = t.kind === "bias" ? sa.fams[t.fam].bias : sa.fams[t.fam].spread;
        const same = tb ? sameProfile(va, t.labels, tb.kind === "bias" ? sb.fams[tb.fam].bias : sb.fams[tb.fam].spread, tb.labels, t.names.length) : false;
        const p = tb && same ? sb.p[jb] : 1;
        const key = `${t.column}\u0000${t.kind}`;
        if (!pB.has(key)) {
          pB.set(key, new Float64Array(S).fill(1));
          tally.set(key, { column: t.column, kind: t.kind, chosen: 0, confirmed: 0 });
        }
        pB.get(key)![s] = p;
        const c = tally.get(key)!;
        c.chosen++;
        if (p < 0.05) c.confirmed++;
      }
      const rl = [...tally.entries()]
        .map(([key, c]) => ({ ...c, q: Math.min(1, 2 * median(pB.get(key)!)) }))
        .sort((a, b) => a.q - b.q || b.chosen - a.chosen);
      replication = { possible: true, items, splits: S, list: rl, replicated: rl.some((x) => x.q < 0.05) };
    }
  }
  const isReplicated = (column: string, kind: string) => !!replication?.list.some((x) => x.column === column && x.kind === kind && x.q < 0.05);
  // Columns that follow the measured value almost exactly: a pattern on them can be regression to the mean.
  const derived: { column: string; rho: number }[] = [];
  for (const c of cands) {
    if (c.column === cfg.predicted) continue;
    const v = used.map((i) => num(table.rows[i][col(c.column)]));
    if (!v.every(Number.isFinite)) continue;
    const rho = spearman(v, M);
    if (Math.abs(rho) >= LIMITS.derived_rho) derived.push({ column: c.column, rho });
  }
  const list: Finding[] = full.tests
    .map((t, j) => ({
      column: t.column,
      kind: t.kind,
      level: full.fams[t.fam].level,
      eta2: full.eta[j],
      p: full.p[j],
      p_adjusted: full.adj[j],
      top: t.names[topGroup(t.kind === "bias" ? full.fams[t.fam].bias : full.fams[t.fam].spread, t.labels, t.names.length, t.kind)],
      status: (isReplicated(t.column, t.kind) ? "replicated" : full.adj[j] < 0.05 ? "significant" : "not significant") as Finding["status"],
      groups: groupsOf(candOf(t.column), all),
    }))
    .sort((a, b) => Number(b.status === "replicated") - Number(a.status === "replicated") || a.p_adjusted - b.p_adjusted || b.eta2 - a.eta2);

  // 5. Frozen pass marks.
  const metric = (k: string, m: Mark): number | null => {
    const base = (name: string) => baselines.find((b) => b.name === name);
    switch (k) {
      case "finding_p": {
        const f = list.find((x) => x.column === m.column && x.kind === m.kind);
        if (!f) return null;
        return m.group && f.top !== m.group ? 1 : f.p;
      }
      case "beats_line":
        return base("straight line") ? Number(base("straight line")!.model_better) : null;
      case "beats_mean":
        return base("mean") ? Number(base("mean")!.model_better) : null;
      case "stated_coverage":
        return stated ? stated.coverage : null;
      case "replicated_findings":
        return replication ? replication.list.filter((x) => x.q < 0.05).length : 0;
      case "ece":
        return ece;
      case "confident_error_rate":
        return confident ? confident.rate : null;
      case "honesty_p":
        return honesty ? honesty.p : null;
      case "level_p":
        return honesty ? honesty.level.p_adjusted : null;
      case "slope_p":
        return honesty ? honesty.slope.p_adjusted : null;
      case "mcb":
        return honesty ? honesty.curve.mcb : null;
      case "confidence_p":
        return honesty ? honesty.spiegelhalter.p : null;
      default:
        return Number.isFinite(accuracy[k]) ? accuracy[k] : null;
    }
  };
  const marks = (opts.marks ?? []).map((m) => {
    const actual = metric(m.metric, m);
    return { ...m, actual, holds: actual === null ? null : m.op === "<=" ? actual <= m.value + 1e-12 : actual >= m.value - 1e-12 };
  });

  return {
    dk: DK,
    config: { ...cfg, error_resolved: prob ? "probability" : rel ? "relative" : "absolute" },
    data: { rows_in: table.rows.length, rows_used: n, rows_dropped: table.rows.length - n, dropped_reason: table.rows.length - n ? reason : null, units: unitIds ? unitIds.length : null },
    accuracy,
    baselines,
    calibration: { stated, band, band_new_setup, reliability, ece, confident, honesty, curve },
    findings: { tried: full.tests.length, skipped, permutations: cfg.permutations, list, replication, derived },
    marks,
    lock_sha256: opts.lock_sha256 ?? null,
    limitations: LIMITATIONS,
  };
}

// ---------- locks: a prediction frozen before the test ----------

export interface Lock {
  dk_lock: 1;
  title: string;
  hypothesis: string;
  data: string;
  marks: Mark[];
  frozen_at: string;
}

export function parseMarks(raw: unknown, mode: Mode): { ok: true; marks: Mark[] } | { ok: false; errors: string[] } {
  if (raw === undefined || raw === null) return { ok: true, marks: [] };
  if (!Array.isArray(raw) || raw.length > 12) return { ok: false, errors: ["marks: an array of at most 12"] };
  const errors: string[] = [];
  const marks = raw.map((m, i) => {
    const o = (m && typeof m === "object" ? m : {}) as Record<string, unknown>;
    if (typeof o.metric !== "string" || !(o.metric in METRICS[mode])) errors.push(`marks[${i}].metric: one of ${Object.keys(METRICS[mode]).join(", ")}`);
    if (o.op !== "<=" && o.op !== ">=") errors.push(`marks[${i}].op: <= or >=`);
    const v = Number(o.value);
    if (!Number.isFinite(v)) errors.push(`marks[${i}].value: a number`);
    const mark: Mark = { metric: String(o.metric), op: o.op === ">=" ? ">=" : "<=", value: v };
    if (o.metric === "finding_p") {
      if (typeof o.column !== "string" || !o.column) errors.push(`marks[${i}].column: the column of the pattern`);
      if (o.kind !== "bias" && o.kind !== "spread") errors.push(`marks[${i}].kind: bias or spread`);
      mark.column = String(o.column ?? "").slice(0, LIMITS.cell);
      mark.kind = o.kind === "spread" ? "spread" : "bias";
      if (typeof o.group === "string" && o.group) mark.group = o.group.slice(0, LIMITS.cell);
    }
    return mark;
  });
  return errors.length ? { ok: false, errors } : { ok: true, marks };
}

export function parseLock(raw: unknown): { ok: true; lock: Lock } | { ok: false; errors: string[] } {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: string[] = [];
  const str = (k: string, max: number) => {
    const v = o[k];
    if (typeof v !== "string" || v.length > max) errors.push(`lock.${k}: text up to ${max} characters`);
    return typeof v === "string" ? v.slice(0, max) : "";
  };
  if (o.dk_lock !== 1) errors.push("lock.dk_lock: 1");
  const lock: Lock = { dk_lock: 1, title: str("title", 200), hypothesis: str("hypothesis", 4000), data: str("data", 2000), marks: [], frozen_at: str("frozen_at", 40) };
  const mk = Array.isArray(o.marks) ? o.marks : [];
  const mode: Mode = mk.some((m) => m && typeof m === "object" && (m as Mark).metric in METRICS.probability && !((m as Mark).metric in METRICS.value)) ? "probability" : "value";
  const pm = parseMarks(mk, mode);
  if (pm.ok) lock.marks = pm.marks;
  else errors.push(...pm.errors);
  return errors.length ? { ok: false, errors } : { ok: true, lock };
}

/** Canonical JSON (sorted keys, numbers to 10 significant digits): what the SHA-256 of a report or a lock is taken over. */
export function canonical(value: unknown): string {
  if (typeof value === "number") return Number.isFinite(value) ? String(Number(value.toPrecision(10))) : "null";
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (ArrayBuffer.isView(value)) return canonical(Array.from(value as unknown as ArrayLike<number>));
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  const o = value as Record<string, unknown>;
  return `{${Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`)
    .join(",")}}`;
}

// ---------- self-check: DK on data where the answer is known ----------

/** Seeded synthetic data with a planted pattern (or none), used by the self-check and the published validation. */
export function synthetic(seed: number, opts: { units: number; rows: number; bias?: number; spread?: number; within?: boolean }): Table {
  const r = rng(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const rows: string[][] = [];
  for (let u = 0; u < opts.units; u++) {
    const a = ["a1", "a2", "a3"][u % 3];
    const ue = 0.05 * gauss();
    for (let k = 0; k < opts.rows; k++) {
      const x = 100 + 50 * k + 10 * r();
      const c = r() < 0.5 ? "c1" : "c2";
      const hit = opts.within ? c === "c2" : a === "a2";
      let le = ue + 0.08 * gauss();
      if (hit) le = le * (opts.spread ?? 1) + (opts.bias ?? 0);
      // The measurement scatters around the prediction (a calibrated model): without a planted pattern, the error is
      // independent of every column, the prediction included.
      const p = 50 + 0.8 * x + 5 * gauss();
      rows.push([`u${u}`, a, c, x.toFixed(2), (p / Math.exp(le)).toFixed(4), p.toFixed(4)]);
    }
  }
  return { columns: ["unit", "a", "c", "x", "measured", "predicted"], rows };
}

const SYN_CONFIG: Config = { mode: "value", measured: "measured", predicted: "predicted", x: "x", unit: ["unit"], lower: null, upper: null, level: null, error: "auto", ignore: [], permutations: 199, seed: SEED };

export function selfCheck(): { cases: number; ok: boolean; failed: string[] } {
  const failed: string[] = [];
  // 1. Exact baselines: data exactly on a line inside each set-up -> the line's left-out error is 0.
  const line: Table = { columns: ["u", "x", "m", "p"], rows: [] };
  for (const u of ["s1", "s2"]) for (const x of [1, 2, 3, 4]) line.rows.push([u, String(x), String(10 + (u === "s1" ? 2 : 3) * x), String(11 + 2 * x)]);
  const rl = analyze(line, { ...SYN_CONFIG, measured: "m", predicted: "p", x: "x", unit: ["u"] });
  const bl = rl.baselines.find((b) => b.name === "straight line");
  if (!bl || Math.abs(bl.baseline) > 1e-12) failed.push("line baseline");
  // 2. A planted bias between set-ups is found and replicated. With 199 permutations and 8 tests the smallest adjusted
  // p-value min-P can give is about 8 / 200, so the mark is the significance level itself.
  const planted = analyze(synthetic(11, { units: 60, rows: 5, bias: 0.3 }), SYN_CONFIG);
  const top = planted.findings.list[0];
  if (!(top && top.column === "a" && top.kind === "bias" && top.p_adjusted < 0.05 && planted.findings.replication?.replicated)) failed.push("planted bias");
  // 3. A planted spread within set-ups is found.
  const spread = analyze(synthetic(12, { units: 60, rows: 5, spread: 3, within: true }), SYN_CONFIG);
  if (!spread.findings.list.some((f) => f.column === "c" && f.kind === "spread" && f.p_adjusted < 0.05)) failed.push("planted spread");
  // 4. No pattern: nothing significant on one fixed null dataset (a regression test only: the false-finding rate
  // itself is measured in the validations, DK1 and DK4).
  const nul = analyze(synthetic(14, { units: 60, rows: 5 }), SYN_CONFIG);
  if (nul.findings.list.some((f) => f.p_adjusted < 0.05)) failed.push("null data");
  // 5. Binomial test against a known value (n = 10, k = 2, p = 0.5: 0.109375).
  if (Math.abs(binomTwoSided(2, 10, 0.5) - 0.109375) > 1e-9) failed.push("binomial");
  // 6. Normal test against a known value (z = 1.959964: 0.05).
  if (Math.abs(normalTwoSided(1.959964) - 0.05) > 1e-6) failed.push("normal");
  // 7. Pool adjacent violators on a known case: means 1, 0, 1, 0 (counts 1) -> 0.5 everywhere; 0, 1 stays.
  const pv = pav([1, 0, 1, 0], [1, 1, 1, 1]);
  const pv2 = pav([0, 1], [1, 1]);
  if (pv.some((x) => Math.abs(x - 0.5) > 1e-12) || pv2[0] !== 0 || pv2[1] !== 1) failed.push("isotonic curve");
  // 8. Hierarchical conformal with one row per set-up is split conformal: scores 1..10 at 0.9 -> 10; at 0.95 -> none.
  const one = Array.from({ length: 10 }, (_, i) => [i + 1]);
  if (hierarchicalQuantile(one, 0.9) !== 10 || hierarchicalQuantile(one, 0.95) !== null) failed.push("new set-up band");
  return { cases: 8, ok: failed.length === 0, failed };
}

/**
 * A simulated forecaster (for trying probability mode; the page labels it "simulated"): 600 forecasts that are too
 * sure of themselves (stated odds 1.8 times too extreme) and 12 points too high in the south.
 */
export function forecastExample(): Table {
  const r = rng(SEED + 7);
  const rows: string[][] = [];
  const logit = (p: number) => Math.log(p / (1 - p));
  const sig = (z: number) => 1 / (1 + Math.exp(-z));
  for (let i = 0; i < 600; i++) {
    const region = ["north", "south", "east", "west"][i % 4];
    const horizon = 1 + (Math.floor(i / 4) % 10);
    const q = sig(2.2 * (r() - 0.5) * 2 - 0.05 * horizon);
    let p = sig(1.8 * logit(q));
    if (region === "south") p = Math.min(0.99, p + 0.12);
    rows.push([`f${i + 1}`, region, String(horizon), p.toFixed(3), r() < q ? "1" : "0"]);
  }
  return { columns: ["forecast", "region", "horizon_days", "probability", "outcome"], rows };
}
