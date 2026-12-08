/**
 * Impact lab physics, open for inspection. A 2-D lattice of springs and dampers on load cells, struck by a round
 * impactor: bond forces along the current bond direction (large rotations), one-sided contact, cells that resist
 * being crushed (densification). Model units. The same equations as our private simulator; the parity cases in
 * l1-materials.json are reproduced to within 1e-9.
 * The learning that produced the materials is not here; only its outcomes (per-bond stiffness and damping).
 */
export type Model = {
  cfg: { kg: number; kc: number; R: number; dt: number; steps: number; kd: number; rho0: number };
  nodes: number[][];
  bonds: number[][];
  cells: number[][];
};
export type Material = { k: number[]; c: number[] };
export type Impact = { xc: number; v0: number; M: number };
export type Run = {
  peak: number;
  force: Float64Array;          // force on the floor, every step
  minCell: number;              // smallest cell-area ratio (<= 0 would mean a cell crushed through)
  compression: number;          // deepest impactor travel / pad thickness
  frames?: Float32Array[];      // node positions every `every` steps
  impactorY?: Float32Array;     // impactor centre height at the same frames
};

type Prepared = {
  n: number; e: number; t: number;
  X0: Float64Array; l0: Float64Array; bi: Int32Array; bj: Int32Array;
  ta: Int32Array; tb: Int32Array; tc: Int32Array; area0: Float64Array;
  bottom: Uint8Array; topY: number;
};

const cache = new WeakMap<Model, Prepared>();

function prepare(m: Model): Prepared {
  const hit = cache.get(m);
  if (hit) return hit;
  const n = m.nodes.length, e = m.bonds.length, t = m.cells.length;
  const X0 = new Float64Array(2 * n);
  m.nodes.forEach(([x, y], i) => { X0[2 * i] = x; X0[2 * i + 1] = y; });
  const bi = new Int32Array(e), bj = new Int32Array(e), l0 = new Float64Array(e);
  m.bonds.forEach(([a, b], q) => {
    bi[q] = a; bj[q] = b;
    l0[q] = Math.hypot(X0[2 * b] - X0[2 * a], X0[2 * b + 1] - X0[2 * a + 1]);
  });
  const ta = new Int32Array(t), tb = new Int32Array(t), tc = new Int32Array(t), area0 = new Float64Array(t);
  m.cells.forEach(([a, b, c], q) => {
    ta[q] = a; tb[q] = b; tc[q] = c;
    const ux = X0[2 * b] - X0[2 * a], uy = X0[2 * b + 1] - X0[2 * a + 1];
    const wx = X0[2 * c] - X0[2 * a], wy = X0[2 * c + 1] - X0[2 * a + 1];
    area0[q] = 0.5 * (ux * wy - uy * wx);
  });
  const bottom = new Uint8Array(n);
  let topY = -Infinity;
  for (let i = 0; i < n; i++) {
    if (X0[2 * i + 1] < 1e-9) bottom[i] = 1;
    topY = Math.max(topY, X0[2 * i + 1]);
  }
  const p = { n, e, t, X0, l0, bi, bj, ta, tb, tc, area0, bottom, topY };
  cache.set(m, p);
  return p;
}

export function padThickness(m: Model) {
  return prepare(m).topY;
}

export function simulate(m: Model, mat: Material, imp: Impact, every = 0): Run {
  const P = prepare(m);
  const { kg, kc, R, dt, steps, kd, rho0 } = m.cfg;
  const { n, e, t, X0, l0, bi, bj, ta, tb, tc, area0, bottom } = P;
  const x = Float64Array.from(X0), v = new Float64Array(2 * n), f = new Float64Array(2 * n);
  let yc = P.topY + R + 1e-3, vc = -imp.v0, ymin = yc;
  const force = new Float64Array(steps);
  let peak = -Infinity, minCell = Infinity;
  const frames: Float32Array[] = [];
  const impY: number[] = [];
  for (let s = 0; s < steps; s++) {
    f.fill(0);
    for (let q = 0; q < e; q++) {
      const a = bi[q], b = bj[q];
      const dx = x[2 * b] - x[2 * a], dy = x[2 * b + 1] - x[2 * a + 1];
      const l = Math.hypot(dx, dy), nx = dx / l, ny = dy / l;
      const r = (v[2 * b] - v[2 * a]) * nx + (v[2 * b + 1] - v[2 * a + 1]) * ny;
      const mag = mat.k[q] * (l - l0[q]) + mat.c[q] * r;
      f[2 * a] += mag * nx; f[2 * a + 1] += mag * ny;
      f[2 * b] -= mag * nx; f[2 * b + 1] -= mag * ny;
    }
    let F = 0, Fi = 0;
    for (let i = 0; i < n; i++) {
      if (bottom[i]) {
        f[2 * i] -= kg * (x[2 * i] - X0[2 * i]);
        f[2 * i + 1] -= kg * (x[2 * i + 1] - X0[2 * i + 1]);
        F += kg * (X0[2 * i + 1] - x[2 * i + 1]);
      }
      const cx = x[2 * i] - imp.xc, cy = x[2 * i + 1] - yc;
      const dist = Math.hypot(cx, cy), pen = R - dist;
      if (pen > 0) {
        const g = (kc * pen) / dist;
        f[2 * i] += g * cx; f[2 * i + 1] += g * cy;
        Fi -= g * cy;
      }
    }
    for (let q = 0; q < t; q++) {
      const a = ta[q], b = tb[q], c = tc[q];
      const ux = x[2 * b] - x[2 * a], uy = x[2 * b + 1] - x[2 * a + 1];
      const wx = x[2 * c] - x[2 * a], wy = x[2 * c + 1] - x[2 * a + 1];
      const rho = (0.5 * (ux * wy - uy * wx)) / area0[q];
      if (rho < minCell) minCell = rho;
      if (rho < rho0) {
        const mg = (0.5 * kd * (rho0 - rho)) / area0[q];
        const fux = mg * wy, fuy = -mg * wx, fwx = -mg * uy, fwy = mg * ux;
        f[2 * b] += fux; f[2 * b + 1] += fuy;
        f[2 * c] += fwx; f[2 * c + 1] += fwy;
        f[2 * a] -= fux + fwx; f[2 * a + 1] -= fuy + fwy;
      }
    }
    force[s] = F;
    if (F > peak) peak = F;
    if (yc < ymin) ymin = yc;
    if (every && s % every === 0) {
      frames.push(Float32Array.from(x));
      impY.push(yc);
    }
    for (let i = 0; i < 2 * n; i++) {
      v[i] += dt * f[i];
      x[i] += dt * v[i];
    }
    vc += (dt * Fi) / imp.M;
    yc += dt * vc;
  }
  const out: Run = { peak, force, minCell, compression: (P.topY + R - ymin) / P.topY };
  if (every) {
    out.frames = frames;
    out.impactorY = Float32Array.from(impY);
  }
  return out;
}

/** Deterministic random impacts (mulberry32), so a visitor can repeat a test by its number. */
export function randomImpacts(seed: number, count: number, range: { xc: number[]; v0: number[]; M: number[] }): Impact[] {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
  const u = (r: number[]) => r[0] + (r[1] - r[0]) * rnd();
  return Array.from({ length: count }, () => ({ xc: u(range.xc), v0: u(range.v0), M: u(range.M) }));
}
