/**
 * Ittsui Test · Contact engine (9 Dec 2026). A deterministic time-domain model of one robot-to-body contact along
 * the approach direction: the robot's effective mass driven by its own controller, a body region (free effective mass
 * for transient contact, fixed for clamping), a linear contact spring with optional cover and damping, force-based
 * detection, a latency, then braking or retracting. With the drive off and no damping it reduces to the closed-form
 * two-body model (peak force = v·sqrt(mu·k)); with a cover that bottoms out, to the cover-energy model of Svarny et al.
 * (2022), Eq. 7. selfCheck() verifies both on every call to the API.
 *
 * Shared by the browser tool and the API: no Node or DOM imports. Pure IEEE arithmetic (+ − × ÷ sqrt), so the same
 * inputs give the same numbers everywhere. Units at the edges carry their unit in the field name; inside, SI.
 */

export const ENGINE = { name: "ittsui-contact", version: "1.2.0" } as const;

export type Mode = "transient" | "clamping";
export type Reaction = "free" | "stop" | "retract";

export interface Inputs {
  label: string;
  mode: Mode;
  robot_mass_kg: number;
  speed_mm_s: number;
  reaction: Reaction;
  detect_force_N: number;
  latency_ms: number;
  braking_decel_m_s2: number;
  retract_speed_mm_s: number;
  drive_force_N: number;
  drive_stiffness_N_per_mm: number;
  drive_damping_Ns_per_m: number;
  body_mass_kg: number;
  body_stiffness_N_per_mm: number;
  cover_stiffness_N_per_mm: number;
  cover_thickness_mm: number;
  contact_damping_Ns_per_m: number;
  contact_area_cm2: number;
  force_limit_N: number;
  pressure_limit_N_cm2: number;
  tolerance_pct: number;
}

type Num = Exclude<keyof Inputs, "label" | "mode" | "reaction">;

/** Accepted range and meaning of every number (the API's schema and the form's bounds). */
export const FIELDS: Record<Num, { min: number; max: number; unit: string; help: string }> = {
  robot_mass_kg: { min: 0.1, max: 500, unit: "kg", help: "Effective moving mass of the robot at the contact point (for example half the moving arm mass plus the payload)." },
  speed_mm_s: { min: 0, max: 5000, unit: "mm/s", help: "Relative speed at first contact." },
  detect_force_N: { min: 1, max: 5000, unit: "N", help: "Contact force at which the robot detects the contact." },
  latency_ms: { min: 0, max: 1000, unit: "ms", help: "Time from detection to the start of braking or retracting." },
  braking_decel_m_s2: { min: 0.1, max: 200, unit: "m/s²", help: "Deceleration of the commanded motion once the reaction starts." },
  retract_speed_mm_s: { min: 0, max: 2000, unit: "mm/s", help: "Speed of the commanded retract (reaction 'retract')." },
  drive_force_N: { min: 0, max: 10000, unit: "N", help: "Largest force the drives can exert at the contact point, pushing or braking. 0 = no drive (free mass)." },
  drive_stiffness_N_per_mm: { min: 0, max: 10000, unit: "N/mm", help: "Position gain of the controller along the contact direction (0 = pure velocity control)." },
  drive_damping_Ns_per_m: { min: 0, max: 100000, unit: "N·s/m", help: "Velocity gain of the controller along the contact direction." },
  body_mass_kg: { min: 0.1, max: 200, unit: "kg", help: "Effective mass of the body region (transient contact only)." },
  body_stiffness_N_per_mm: { min: 0.5, max: 10000, unit: "N/mm", help: "Effective spring constant of the body region." },
  cover_stiffness_N_per_mm: { min: 0, max: 100000, unit: "N/mm", help: "Spring constant of a padding or cover in series with the body. 0 = no cover." },
  cover_thickness_mm: { min: 0, max: 200, unit: "mm", help: "How far the cover compresses before it is flat; beyond that the force goes straight into the body. 0 = it never bottoms out." },
  contact_damping_Ns_per_m: { min: 0, max: 10000, unit: "N·s/m", help: "Damping in the contact (tissue, cover). 0 = elastic." },
  contact_area_cm2: { min: 0.01, max: 1000, unit: "cm²", help: "Contact area, for pressure = force / area." },
  force_limit_N: { min: 1, max: 20000, unit: "N", help: "The force limit you apply to this body region and contact type." },
  pressure_limit_N_cm2: { min: 0, max: 20000, unit: "N/cm²", help: "The pressure limit you apply. 0 = not checked." },
  tolerance_pct: { min: 0, max: 50, unit: "%", help: "Uncertainty on masses, stiffnesses, detection, latency, braking and area, for the band." },
};

/**
 * Two worked examples. Illustrative values chosen for trying the tool: they are not taken from any standard or
 * measurement. Replace every one with the values that apply to your application.
 */
export const EXAMPLES: Inputs[] = [
  {
    label: "Example A · transient, stop",
    mode: "transient",
    robot_mass_kg: 12,
    speed_mm_s: 250,
    reaction: "stop",
    detect_force_N: 60,
    latency_ms: 40,
    braking_decel_m_s2: 5,
    retract_speed_mm_s: 50,
    drive_force_N: 150,
    drive_stiffness_N_per_mm: 20,
    drive_damping_Ns_per_m: 2000,
    body_mass_kg: 1.5,
    body_stiffness_N_per_mm: 30,
    cover_stiffness_N_per_mm: 0,
    cover_thickness_mm: 0,
    contact_damping_Ns_per_m: 0,
    contact_area_cm2: 1.5,
    force_limit_N: 250,
    pressure_limit_N_cm2: 300,
    tolerance_pct: 15,
  },
  {
    label: "Example B · clamping, stop",
    mode: "clamping",
    robot_mass_kg: 12,
    speed_mm_s: 250,
    reaction: "stop",
    detect_force_N: 60,
    latency_ms: 40,
    braking_decel_m_s2: 5,
    retract_speed_mm_s: 50,
    drive_force_N: 150,
    drive_stiffness_N_per_mm: 20,
    drive_damping_Ns_per_m: 2000,
    body_mass_kg: 1.5,
    body_stiffness_N_per_mm: 30,
    cover_stiffness_N_per_mm: 0,
    cover_thickness_mm: 0,
    contact_damping_Ns_per_m: 0,
    contact_area_cm2: 1.5,
    force_limit_N: 125,
    pressure_limit_N_cm2: 150,
    tolerance_pct: 15,
  },
];

/** Checks and clamps untrusted input. Returns the cleaned inputs or the list of fields that are wrong. */
export function parseInputs(raw: unknown): { ok: true; inputs: Inputs } | { ok: false; errors: string[] } {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: string[] = [];
  const base = EXAMPLES[0];
  const out = { ...base } as Inputs;
  out.label = typeof o.label === "string" ? o.label.slice(0, 80) : "Scenario";
  if (o.mode !== undefined) {
    if (o.mode === "transient" || o.mode === "clamping") out.mode = o.mode;
    else errors.push("mode: transient | clamping");
  }
  if (o.reaction !== undefined) {
    if (o.reaction === "free" || o.reaction === "stop" || o.reaction === "retract") out.reaction = o.reaction;
    else errors.push("reaction: free | stop | retract");
  }
  for (const key of Object.keys(FIELDS) as Num[]) {
    if (o[key] === undefined) continue;
    const v = typeof o[key] === "string" ? Number(o[key]) : o[key];
    const f = FIELDS[key];
    if (typeof v !== "number" || !Number.isFinite(v) || v < f.min || v > f.max) errors.push(`${key}: number from ${f.min} to ${f.max} ${f.unit}`);
    else out[key] = v;
  }
  // Explicit integration stays stable only while the drive's damping is moderate for the robot's mass.
  if (!errors.length && out.drive_damping_Ns_per_m / out.robot_mass_kg > 100_000) errors.push("drive_damping_Ns_per_m: at most 100,000 × robot_mass_kg");
  for (const k of Object.keys(o)) if (!(k in FIELDS) && !["label", "mode", "reaction"].includes(k)) errors.push(`${k}: unknown field`);
  return errors.length ? { ok: false, errors } : { ok: true, inputs: out };
}

/** SI parameters of one run. */
interface P {
  clamp: boolean;
  reaction: Reaction;
  mR: number;
  v0: number;
  Fdet: number;
  lat: number;
  dec: number;
  vRet: number;
  Fd: number;
  Kp: number;
  D: number;
  mH: number;
  /** Stiffness before the cover bottoms out (body and cover in series), body alone after, travel at which it does. */
  k: number;
  kb: number;
  dStar: number;
  c: number;
  A: number;
}

function si(i: Inputs, scale?: Partial<Record<"mR" | "mH" | "k" | "kc" | "ds" | "Fdet" | "lat" | "dec" | "A", number>>): P {
  const s = (key: keyof NonNullable<typeof scale>) => scale?.[key] ?? 1;
  const kb = i.body_stiffness_N_per_mm * 1000 * s("k");
  const kc = i.cover_stiffness_N_per_mm * 1000 * s("kc");
  const ds = (i.cover_thickness_mm / 1000) * s("ds");
  return {
    clamp: i.mode === "clamping",
    reaction: i.reaction,
    mR: i.robot_mass_kg * s("mR"),
    v0: i.speed_mm_s / 1000,
    Fdet: i.detect_force_N * s("Fdet"),
    lat: (i.latency_ms / 1000) * s("lat"),
    dec: i.braking_decel_m_s2 * s("dec"),
    vRet: i.retract_speed_mm_s / 1000,
    Fd: i.reaction === "free" ? 0 : i.drive_force_N,
    Kp: i.drive_stiffness_N_per_mm * 1000,
    D: i.drive_damping_Ns_per_m,
    mH: i.body_mass_kg * s("mH"),
    k: kc > 0 ? (kb * kc) / (kb + kc) : kb,
    kb,
    dStar: kc > 0 && ds > 0 ? ds * (1 + kc / kb) : Infinity,
    c: i.contact_damping_Ns_per_m,
    A: i.contact_area_cm2 * s("A"),
  };
}

export interface Trace {
  t_ms: number[];
  force_N: number[];
  compression_mm: number[];
  robot_speed_mm_s: number[];
}

export interface Run {
  peak_force_N: number;
  time_of_peak_ms: number;
  peak_pressure_N_cm2: number;
  max_compression_mm: number;
  peak_contact_energy_J: number;
  contact_time_ms: number;
  detected: boolean;
  detection_ms: number | null;
  reaction_start_ms: number | null;
  final_force_N: number;
  trapped: boolean;
  end_ms: number;
  end_reason: string;
  steps: number;
  dt_us: number;
  dt_at_floor: boolean;
}

const MAX_STEPS = 400_000;
const T_CAP = 3;

/** One contact, integrated with fourth-order Runge-Kutta from first touch. */
export function simulate(i: Inputs, opts: { trace?: boolean; scale?: Parameters<typeof si>[1]; speed_mm_s?: number; dtScale?: number } = {}): { run: Run; trace: Trace | null } {
  const p = si(opts.speed_mm_s === undefined ? i : { ...i, speed_mm_s: opts.speed_mm_s }, opts.scale);
  const mu = p.clamp ? p.mR : (p.mR * p.mH) / (p.mR + p.mH);
  const omega = Math.sqrt((Number.isFinite(p.dStar) ? p.kb : p.k) / mu);
  let dt = Math.min(5e-4, (2 * Math.PI) / omega / 200);
  if (p.D > 0) dt = Math.min(dt, p.mR / p.D / 4);
  if (p.Kp > 0) dt = Math.min(dt, (2 * Math.PI) / Math.sqrt(p.Kp / p.mR) / 200);
  const wanted = dt * (opts.dtScale ?? 1);
  dt = Math.max(wanted, T_CAP / MAX_STEPS);

  let tR: number | null = null; // reaction start
  let tDet: number | null = null;
  const vEnd = p.reaction === "retract" ? -p.vRet : 0;
  // Until the reaction starts, the command keeps moving at v0 (the controller does not know about the body). When it
  // starts, the command is re-anchored to where the robot actually is and how fast it moves, then ramps to vEnd at the
  // braking rate: a stop holds the robot where it stopped, a retract moves it back from there.
  let tA: number | null = null;
  let xA = 0;
  let vA = 0;
  let dir = 0;
  let T1 = 0;
  let rx = 0;
  let rv = 0;
  const ref = (t: number) => {
    if (tA === null || t < tA) {
      rx = p.v0 * t;
      rv = p.v0;
      return;
    }
    const s = t - tA;
    if (s <= T1) {
      rx = xA + vA * s + 0.5 * dir * p.dec * s * s;
      rv = vA + dir * p.dec * s;
    } else {
      rx = xA + vA * T1 + 0.5 * dir * p.dec * T1 * T1 + vEnd * (s - T1);
      rv = vEnd;
    }
  };
  const contact = (xR: number, vR: number, xH: number, vH: number) => {
    const d = xR - xH;
    if (d <= 0) return 0;
    // Past dStar the cover is flat: it holds kc·ds and every extra millimetre compresses the body alone.
    const f = (d <= p.dStar ? p.k * d : p.kb * (d - p.dStar) + p.k * p.dStar) + p.c * (vR - vH);
    return f > 0 ? f : 0;
  };
  // Accelerations of robot and body, written to aR and aH (no allocation in the loop).
  let aR = 0;
  let aH = 0;
  const accel = (t: number, xR: number, vR: number, xH: number, vH: number) => {
    const F = contact(xR, vR, xH, vH);
    let u = 0;
    if (p.Fd > 0) {
      ref(t);
      u = p.Kp * (rx - xR) + p.D * (rv - vR);
      if (u > p.Fd) u = p.Fd;
      else if (u < -p.Fd) u = -p.Fd;
    }
    aR = (u - F) / p.mR;
    aH = p.clamp ? 0 : F / p.mH;
  };

  let xR = 0;
  let vR = p.v0;
  let xH = 0;
  let vH = 0;
  let t = 0;
  let peak = 0;
  let tPeak = 0;
  let maxD = 0;
  let inContact = 0;
  let steps = 0;
  let F = 0;
  let Fprev = 0;
  let endReason = "time cap (3 s)";
  const every = Math.max(1, Math.round(0.0005 / dt));
  const tr: Trace | null = opts.trace ? { t_ms: [0], force_N: [0], compression_mm: [0], robot_speed_mm_s: [p.v0 * 1000] } : null;
  const notDetectedCap = 1.0;
  const h = dt / 2;

  while (t < T_CAP && steps < MAX_STEPS) {
    accel(t, xR, vR, xH, vH);
    const k1x = vR, k1v = aR, k1y = vH, k1w = aH;
    accel(t + h, xR + h * k1x, vR + h * k1v, xH + h * k1y, vH + h * k1w);
    const k2x = vR + h * k1v, k2v = aR, k2y = vH + h * k1w, k2w = aH;
    accel(t + h, xR + h * k2x, vR + h * k2v, xH + h * k2y, vH + h * k2w);
    const k3x = vR + h * k2v, k3v = aR, k3y = vH + h * k2w, k3w = aH;
    accel(t + dt, xR + dt * k3x, vR + dt * k3v, xH + dt * k3y, vH + dt * k3w);
    const k4x = vR + dt * k3v, k4v = aR, k4y = vH + dt * k3w, k4w = aH;
    xR += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    vR += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    xH += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    vH += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
    t += dt;
    steps++;
    F = contact(xR, vR, xH, vH);
    const d = xR - xH;
    if (F > 0) inContact += dt;
    if (F > peak) {
      peak = F;
      tPeak = t;
    }
    if (d > maxD) maxD = d;
    if (tDet === null && F >= p.Fdet) {
      // The crossing is placed inside the step by linear interpolation.
      tDet = t - (F > Fprev ? (dt * (F - p.Fdet)) / (F - Fprev) : 0);
      if (p.reaction !== "free") tR = tDet + p.lat;
    }
    Fprev = F;
    if (tR !== null && tA === null && t >= tR) {
      tA = t;
      xA = xR;
      vA = vR;
      dir = vEnd >= vA ? 1 : -1;
      T1 = p.dec > 0 ? Math.abs(vEnd - vA) / p.dec : 0;
    }
    if (tr && steps % every === 0) {
      tr.t_ms.push(t * 1000);
      tr.force_N.push(F);
      tr.compression_mm.push(Math.max(0, d) * 1000);
      tr.robot_speed_mm_s.push(vR * 1000);
    }
    // End conditions: no further contact is possible, or the robot has stopped and held long enough to read the force.
    const refSpeedMax = p.Fd === 0 ? vR : tA !== null ? (ref(t), Math.max(rv, vR)) : Math.max(p.v0, vR);
    if (!p.clamp && d < 0 && vH > refSpeedMax + 1e-9) {
      endReason = "separated: the body moves away faster than the robot can follow";
      break;
    }
    if (p.clamp && d < 0 && vR <= 0 && (p.Fd === 0 || tA !== null)) {
      endReason = "separated: the robot moved back";
      break;
    }
    if (p.clamp && p.reaction === "stop" && tA !== null && t >= tA + T1 + 0.3) {
      endReason = "held: robot stopped, force read 0.3 s after the end of braking";
      break;
    }
    if (tDet === null && t >= notDetectedCap && p.reaction !== "free") {
      endReason = "not detected within 1 s";
      break;
    }
    if (p.Fd === 0 && d < 0 && (p.clamp ? vR <= 0 : vH >= vR)) {
      endReason = "separated";
      break;
    }
  }
  if (tr && tr.t_ms[tr.t_ms.length - 1] < t * 1000) {
    tr.t_ms.push(t * 1000);
    tr.force_N.push(F);
    tr.compression_mm.push(Math.max(0, xR - xH) * 1000);
    tr.robot_speed_mm_s.push(vR * 1000);
  }
  return {
    run: {
      peak_force_N: peak,
      time_of_peak_ms: tPeak * 1000,
      peak_pressure_N_cm2: peak / p.A,
      max_compression_mm: maxD * 1000,
      peak_contact_energy_J: energy(p, peak),
      contact_time_ms: inContact * 1000,
      detected: tDet !== null,
      detection_ms: tDet === null ? null : tDet * 1000,
      reaction_start_ms: tR === null ? null : tR * 1000,
      final_force_N: F,
      trapped: F > 1e-6,
      end_ms: t * 1000,
      end_reason: endReason,
      steps,
      dt_us: dt * 1e6,
      dt_at_floor: wanted < dt,
    },
    trace: tr,
  };
}

/** Elastic energy stored at contact force F: the series spring until the cover is flat, then the flat cover plus the body. */
function energy(p: P, F: number) {
  const Fb = p.k * p.dStar;
  return F <= Fb ? (F * F) / (2 * p.k) : (Fb * Fb) / (2 * p.k) + (F * F - Fb * Fb) / (2 * p.kb);
}

/**
 * The closed-form two-body model (drive off, elastic contact): peak force and the speed that reaches the limit. With
 * a cover that bottoms out, all the kinetic energy (mu·v²/2) goes into the springs; once the cover is flat this is
 * Svarny et al. (2022), Eq. 7: F = sqrt(kb·(mu·v² − kc·ds²)).
 */
export function closedForm(i: Inputs) {
  const p = si(i);
  const mu = p.clamp ? p.mR : (p.mR * p.mH) / (p.mR + p.mH);
  const Fb = p.k * p.dStar;
  const Eb = Number.isFinite(Fb) ? (Fb * Fb) / (2 * p.k) : Infinity;
  const force = (v: number) => {
    const E = 0.5 * mu * v * v;
    return E <= Eb ? Math.sqrt(2 * p.k * E) : Math.sqrt(Fb * Fb + 2 * p.kb * (E - Eb));
  };
  const speed = (F: number) => (F <= Fb ? F / Math.sqrt(mu * p.k) : Math.sqrt((2 * (Eb + (F * F - Fb * Fb) / (2 * p.kb))) / mu));
  const fCap = i.pressure_limit_N_cm2 > 0 ? Math.min(i.force_limit_N, i.pressure_limit_N_cm2 * p.A) : i.force_limit_N;
  return { reduced_mass_kg: mu, peak_force_N: force(p.v0), max_speed_mm_s: speed(fCap) * 1000 };
}

const within = (r: Run, i: Inputs, area = i.contact_area_cm2) =>
  r.peak_force_N <= i.force_limit_N && (i.pressure_limit_N_cm2 <= 0 || r.peak_force_N / area <= i.pressure_limit_N_cm2);

/** Highest speed (mm/s) that stays within the limits: a 0-5000 mm/s grid finds the first failing speed, bisection refines it. */
export function maxSpeed(i: Inputs, scale?: Parameters<typeof si>[1], force = 1, areaCm2?: number): { mm_s: number; above_range: boolean } {
  const area = areaCm2 ?? i.contact_area_cm2 * (scale?.A ?? 1);
  const ok = (v: number) => {
    const peak = force * simulate(i, { speed_mm_s: v, scale }).run.peak_force_N;
    return peak <= i.force_limit_N && (i.pressure_limit_N_cm2 <= 0 || peak / area <= i.pressure_limit_N_cm2);
  };
  const N = 25;
  let lo = 0;
  let hi = -1;
  for (let n = 1; n <= N; n++) {
    const v = (5000 * n) / N;
    if (ok(v)) lo = v;
    else {
      hi = v;
      break;
    }
  }
  if (hi < 0) return { mm_s: 5000, above_range: true };
  for (let n = 0; n < 22; n++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) lo = mid;
    else hi = mid;
  }
  return { mm_s: lo, above_range: false };
}

/** Adverse corner of the tolerance band: every uncertain value moved by the tolerance in the direction that raises force. */
export const adverse = (tol: number) => ({ mR: 1 + tol, mH: 1 + tol, k: 1 + tol, kc: 1 + tol, ds: 1 - tol, Fdet: 1 + tol, lat: 1 + tol, dec: 1 - tol, A: 1 - tol });

/** Small deterministic generator (mulberry32), so the band is the same on every machine. */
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

export const BAND_SAMPLES = 200;
export const BAND_SEED = 20261209;

export interface Evaluation {
  engine: typeof ENGINE;
  inputs: Inputs;
  nominal: Run;
  checks: { force_ok: boolean; pressure_ok: boolean | null; trapped_after_stop: boolean; detected: boolean };
  verdict: "within" | "within_nominal_band_exceeds" | "exceeds";
  closed_form: ReturnType<typeof closedForm>;
  max_speed: { nominal_mm_s: number; nominal_above_range: boolean; adverse_mm_s: number; adverse_above_range: boolean; closed_form_mm_s: number };
  numerics: { dt_us: number; refined_dt_us: number; dt_at_floor: boolean; peak_rel_diff: number | null; final_rel_diff: number | null; self_check_max_rel_error: number; self_check_cases: number };
  band: { tolerance_pct: number; samples: number; seed: number; exceed_share: number; p50_peak_N: number; p95_peak_N: number; max_peak_N: number; adverse_corner_peak_N: number; adverse_corner_ok: boolean };
  /** Present only when spot tests were given (so evidence without them hashes as before). */
  calibration?: Calibration;
  /** Present only when something in the inputs is known to be weak against measurements. */
  warnings?: string[];
}

/** Test V1 (10 Dec 2026, /test#v1): crediting a soft cover's energy under-predicted measured low-speed forces. */
export const COVER_WARNING =
  "Cover credit is the weakest part of this model. On public measurements of robots with soft skins (Svarny et al. 2022; test V1), measured peak force was a median 1.41 times the model and up to 6.8 times. Calibrate with spot tests before relying on it.";

/**
 * Spot tests: peak forces (and, if measured, pressures) the user measured on the real application at known speeds,
 * every other input as in the scenario. They calibrate the model to that application.
 */
export interface SpotTest {
  label: string;
  speed_mm_s: number;
  measured_peak_N: number;
  measured_pressure_N_cm2: number;
}

export const MAX_SPOTS = 50;

export function parseSpots(raw: unknown): { ok: true; spots: SpotTest[] } | { ok: false; errors: string[] } {
  if (raw === undefined || raw === null) return { ok: true, spots: [] };
  if (!Array.isArray(raw)) return { ok: false, errors: ["spot_tests: an array"] };
  if (raw.length > MAX_SPOTS) return { ok: false, errors: [`spot_tests: at most ${MAX_SPOTS}`] };
  const errors: string[] = [];
  const spots = raw.map((s, n) => {
    const o = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
    const num = (k: string, min: number, max: number, dflt?: number) => {
      const v = o[k] === undefined && dflt !== undefined ? dflt : typeof o[k] === "string" ? Number(o[k]) : o[k];
      if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) {
        errors.push(`spot_tests[${n}].${k}: number from ${min} to ${max}`);
        return 0;
      }
      return v;
    };
    return {
      label: typeof o.label === "string" ? o.label.slice(0, 60) : `Spot ${n + 1}`,
      speed_mm_s: num("speed_mm_s", 1, 5000),
      measured_peak_N: num("measured_peak_N", 0.1, 20000),
      measured_pressure_N_cm2: num("measured_pressure_N_cm2", 0, 20000, 0),
    };
  });
  return errors.length ? { ok: false, errors } : { ok: true, spots };
}

export interface Calibration {
  n: number;
  spot_tests: SpotTest[];
  /**
   * Which fit the calibrated results use: "factor" (the model times one factor) or "trend" (a straight line in speed
   * through the spot tests), whichever predicts left-out spot tests better here. In test V1 the line did best.
   */
  method: "factor" | "trend";
  /** Measured over modelled peak force, geometric mean over the spot tests. */
  force_factor: number;
  /** Leave-one-out for the factor: each spot test predicted from the others (measured / predicted − 1); null with fewer than 2. */
  loo_max_abs_error: number | null;
  loo_rms_error: number | null;
  /** Peak = intercept + slope · speed, least squares; null with fewer than 3 spot tests or when leaving one out leaves a single speed. */
  trend: { intercept_N: number; slope_N_per_mm_s: number; loo_max_abs_error: number | null; loo_rms_error: number | null } | null;
  rows: { label: string; speed_mm_s: number; model_N: number; measured_N: number; ratio: number; loo_error: number | null; trend_N: number | null; trend_loo_error: number | null; area_cm2: number | null }[];
  /** Median of measured force / measured pressure: the contact area your part really makes; null without pressures. */
  effective_area_cm2: number | null;
  calibrated: { peak_force_N: number; band_low_N: number; band_high_N: number; peak_pressure_N_cm2: number; band_high_pressure_N_cm2: number; within: boolean; max_speed_mm_s: number; max_speed_above_range: boolean; max_speed_outside_spot_range: boolean };
}

/** Least-squares line through (speed, force); null when the speeds are all the same. */
function line(pts: { v: number; f: number }[]) {
  const n = pts.length;
  const mv = pts.reduce((t, p) => t + p.v, 0) / n;
  const mf = pts.reduce((t, p) => t + p.f, 0) / n;
  const sxx = pts.reduce((t, p) => t + (p.v - mv) ** 2, 0);
  if (!(sxx > 1e-9)) return null;
  const b = pts.reduce((t, p) => t + (p.v - mv) * (p.f - mf), 0) / sxx;
  return { a: mf - b * mv, b };
}

/** Calibrates the scenario's model on the spot tests and applies it to the scenario. */
export function calibrate(i: Inputs, spots: SpotTest[], nominalPeak: number): Calibration {
  const model = spots.map((s) => simulate(i, { speed_mm_s: s.speed_mm_s }).run.peak_force_N);
  const logs = spots.map((s, n) => Math.log(s.measured_peak_N / model[n]));
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const factor = Math.exp(mean(logs));
  const loo = spots.length >= 2 ? logs.map((l, n) => Math.exp(l - mean(logs.filter((_, k) => k !== n))) - 1) : null;
  const areas = spots.filter((s) => s.measured_pressure_N_cm2 > 0).map((s) => s.measured_peak_N / s.measured_pressure_N_cm2).sort((a, b) => a - b);
  const area = areas.length ? (areas.length % 2 ? areas[(areas.length - 1) / 2] : (areas[areas.length / 2 - 1] + areas[areas.length / 2]) / 2) : null;
  const eF = loo ? Math.max(...loo.map(Math.abs)) : 0;
  const rms = (a: number[]) => Math.sqrt(mean(a.map((x) => x * x)));
  // The line, and each spot test predicted by the line through the others (a prediction at or below 0 N voids it).
  const pts = spots.map((s) => ({ v: s.speed_mm_s, f: s.measured_peak_N }));
  const L = spots.length >= 3 ? line(pts) : null;
  let tLoo: number[] | null = L ? [] : null;
  if (L && tLoo) {
    for (let n = 0; n < pts.length; n++) {
      const o = line(pts.filter((_, k) => k !== n));
      const pred = o ? o.a + o.b * pts[n].v : 0;
      if (!o || !(pred > 0)) {
        tLoo = null;
        break;
      }
      tLoo.push(pts[n].f / pred - 1);
    }
  }
  const eT = tLoo ? Math.max(...tLoo.map(Math.abs)) : null;
  const trend = L && tLoo && eT !== null && L.b > 0 && loo !== null && eT < eF;
  const e = trend ? eT! : eF;
  const A = area ?? i.contact_area_cm2;
  const peak = trend ? Math.max(0, L!.a + L!.b * i.speed_mm_s) : factor * nominalPeak;
  const high = peak * (1 + e);
  let ms: { mm_s: number; above_range: boolean };
  if (trend) {
    const fCap = (i.pressure_limit_N_cm2 > 0 ? Math.min(i.force_limit_N, i.pressure_limit_N_cm2 * A) : i.force_limit_N) / (1 + e);
    const v = (fCap - L!.a) / L!.b;
    ms = v > 5000 ? { mm_s: 5000, above_range: true } : { mm_s: Math.max(0, v), above_range: false };
  } else ms = maxSpeed(i, undefined, factor * (1 + e), A);
  const speeds = spots.map((s) => s.speed_mm_s);
  return {
    n: spots.length,
    spot_tests: spots,
    method: trend ? "trend" : "factor",
    force_factor: factor,
    loo_max_abs_error: loo ? eF : null,
    loo_rms_error: loo ? rms(loo) : null,
    trend: L ? { intercept_N: L.a, slope_N_per_mm_s: L.b, loo_max_abs_error: eT, loo_rms_error: tLoo ? rms(tLoo) : null } : null,
    rows: spots.map((s, n) => ({
      label: s.label,
      speed_mm_s: s.speed_mm_s,
      model_N: model[n],
      measured_N: s.measured_peak_N,
      ratio: s.measured_peak_N / model[n],
      loo_error: loo ? loo[n] : null,
      trend_N: L ? L.a + L.b * s.speed_mm_s : null,
      trend_loo_error: tLoo ? tLoo[n] : null,
      area_cm2: s.measured_pressure_N_cm2 > 0 ? s.measured_peak_N / s.measured_pressure_N_cm2 : null,
    })),
    effective_area_cm2: area,
    calibrated: {
      peak_force_N: peak,
      band_low_N: peak * (1 - e),
      band_high_N: high,
      peak_pressure_N_cm2: peak / A,
      band_high_pressure_N_cm2: high / A,
      within: high <= i.force_limit_N && (i.pressure_limit_N_cm2 <= 0 || high / A <= i.pressure_limit_N_cm2),
      max_speed_mm_s: ms.mm_s,
      max_speed_above_range: ms.above_range,
      max_speed_outside_spot_range: ms.mm_s > Math.max(...speeds) || ms.mm_s < Math.min(...speeds),
    },
  };
}

/** The full evaluation of one scenario: nominal run, checks, band, maximum speeds, closed-form reference. */
export function evaluate(i: Inputs, spots: SpotTest[] = []): { evaluation: Evaluation; trace: Trace } {
  const { run, trace } = simulate(i, { trace: true });
  const tol = i.tolerance_pct / 100;
  const forceOk = run.peak_force_N <= i.force_limit_N;
  const pressureOk = i.pressure_limit_N_cm2 > 0 ? run.peak_pressure_N_cm2 <= i.pressure_limit_N_cm2 : null;
  const corner = adverse(tol);
  const cornerRun = simulate(i, { scale: corner }).run;
  const cornerOk = within(cornerRun, i, i.contact_area_cm2 * corner.A);
  const r = rng(BAND_SEED);
  const bottoms = i.cover_stiffness_N_per_mm > 0 && i.cover_thickness_mm > 0;
  const peaks: number[] = [];
  let exceed = 0;
  const n = tol > 0 ? BAND_SAMPLES : 1;
  for (let s = 0; s < n; s++) {
    const u = () => 1 + tol * (2 * r() - 1);
    // Same draw order as before (mR, mH, k, kc, Fdet, lat, dec, A), so earlier scenarios keep the same band.
    const mR = u(), mH = u(), k = u(), kc = u(), Fdet = u(), lat = u(), dec = u(), A = u();
    const scale: NonNullable<Parameters<typeof si>[1]> = { mR, mH, k, kc, Fdet, lat, dec, A };
    // Drawn last and only when the cover can bottom out, so scenarios without one keep the same band as before.
    if (bottoms) scale.ds = u();
    const x = simulate(i, { scale }).run;
    peaks.push(x.peak_force_N);
    if (!within(x, i, i.contact_area_cm2 * A)) exceed++;
  }
  peaks.sort((a, b) => a - b);
  const q = (f: number) => peaks[Math.min(peaks.length - 1, Math.floor(f * peaks.length))];
  const nominalOk = forceOk && pressureOk !== false;
  const ms = maxSpeed(i);
  const msAdv = maxSpeed(i, corner);
  const cf = closedForm(i);
  const fine = simulate(i, { dtScale: 0.25 }).run;
  const rel = (a: number, b: number) => (b === 0 ? (a === 0 ? 0 : 1) : Math.abs(a / b - 1));
  return {
    evaluation: {
      engine: ENGINE,
      inputs: i,
      nominal: run,
      checks: { force_ok: forceOk, pressure_ok: pressureOk, trapped_after_stop: run.trapped, detected: run.detected },
      verdict: !nominalOk ? "exceeds" : exceed > 0 || !cornerOk ? "within_nominal_band_exceeds" : "within",
      closed_form: cf,
      max_speed: { nominal_mm_s: ms.mm_s, nominal_above_range: ms.above_range, adverse_mm_s: msAdv.mm_s, adverse_above_range: msAdv.above_range, closed_form_mm_s: cf.max_speed_mm_s },
      numerics: {
        dt_us: run.dt_us,
        refined_dt_us: fine.dt_us,
        dt_at_floor: fine.dt_at_floor,
        peak_rel_diff: fine.dt_at_floor ? null : rel(run.peak_force_N, fine.peak_force_N),
        final_rel_diff: fine.dt_at_floor ? null : Math.abs(run.final_force_N - fine.final_force_N) / Math.max(1, fine.peak_force_N), self_check_max_rel_error: SELF_CHECK().max_rel_error, self_check_cases: SELF_CHECK().cases },
      band: { tolerance_pct: i.tolerance_pct, samples: n, seed: BAND_SEED, exceed_share: exceed / n, p50_peak_N: q(0.5), p95_peak_N: q(0.95), max_peak_N: peaks[peaks.length - 1], adverse_corner_peak_N: cornerRun.peak_force_N, adverse_corner_ok: cornerOk },
      ...(spots.length ? { calibration: calibrate(i, spots, run.peak_force_N) } : {}),
      ...(i.cover_stiffness_N_per_mm > 0 ? { warnings: [COVER_WARNING] } : {}),
    },
    trace: trace!,
  };
}

/**
 * The engine checks itself against the closed form: drive off, elastic contact, transient and clamping, three
 * stiffness-mass pairs each, and two with a cover that bottoms out (Svarny et al. 2022, Eq. 7). Returns the largest
 * relative error of the peak force.
 */
let selfChecked: ReturnType<typeof selfCheck> | null = null;
const SELF_CHECK = () => (selfChecked ??= selfCheck());

export function selfCheck(): { cases: number; max_rel_error: number; ok: boolean } {
  let worst = 0;
  let cases = 0;
  for (const mode of ["transient", "clamping"] as const)
    for (const [mR, mH, k, v, kc, ds] of [
      [12, 1.5, 30, 250, 0, 0],
      [3, 0.6, 75, 500, 0, 0],
      [40, 40, 10, 1000, 0, 0],
      [15, 5.3, 75, 500, 3, 16],
      [10, 5.3, 75, 30, 3, 16],
    ]) {
      const i: Inputs = { ...EXAMPLES[0], mode, reaction: "free", robot_mass_kg: mR, body_mass_kg: mH, body_stiffness_N_per_mm: k, speed_mm_s: v, contact_damping_Ns_per_m: 0, cover_stiffness_N_per_mm: kc, cover_thickness_mm: ds };
      const got = simulate(i).run.peak_force_N;
      const want = closedForm(i).peak_force_N;
      worst = Math.max(worst, Math.abs(got / want - 1));
      cases++;
    }
  return { cases, max_rel_error: worst, ok: worst < 1e-3 };
}

/** Canonical JSON (sorted keys, numbers to 10 significant digits) for hashing evidence the same way everywhere. */
export function canonical(value: unknown): string {
  if (typeof value === "number") return Number.isFinite(value) ? String(Number(value.toPrecision(10))) : "null";
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  const o = value as Record<string, unknown>;
  return `{${Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`)
    .join(",")}}`;
}

export const LIMITATIONS = [
  "A model, not a measurement. Results are simulation of a one-dimensional contact; they do not replace measuring forces and pressures on the real application.",
  "No certification, no conformity assessment, no guarantee of compliance with any standard or regulation. The tool does not decide which limits apply: you enter them.",
  "One direction of motion, constant contact area, linear contact spring (with an optional cover that can bottom out, and damping). No pinch geometry, no rotation, no friction, no multi-point contact.",
  "The robot is reduced to an effective mass with a saturated position and velocity controller. Real drives, brakes, joint flexibility and safety functions behave differently: enter values you have measured or that the manufacturer states.",
  "The example values are illustrative only and come from no standard or measurement.",
  "The uncertainty band varies masses, stiffnesses, detection, latency, braking and area within your tolerance; it does not cover model error.",
  "Calibration fits your spot tests two ways (the model times one factor, and a straight line in speed) and uses the one that predicts left-out spot tests better, with that error as the band. It holds only near the speeds and set-up you measured.",
  "Tested against 2,020 measured collisions (test V1, on this page): without a cover the calibrated model predicted left-out speeds within 4 % (median); crediting a soft cover it was off by 47 %, and a straight line through the spot tests did best (3.6 %).",
];
