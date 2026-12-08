/** Draws the pad, its floor and the impactor on a canvas. Shared by the Impact lab's instruments. */
import type { Material, Model, Run } from "@/lib/lab/impact-engine";

const VIEW = { x0: -0.6, x1: 9.1, y0: -0.75, y1: 7.6 };

function mix(t: number) {
  const a = [222, 212, 190], b = [18, 20, 23];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
}

export function drawPad(cv: HTMLCanvasElement, model: Model, run: Run | null, frame: number, mat: Material, xc: number) {
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const W = cv.clientWidth, H = cv.clientHeight, dpr = window.devicePixelRatio || 1;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const s = Math.min(W / (VIEW.x1 - VIEW.x0), H / (VIEW.y1 - VIEW.y0));
  const ox = (W - s * (VIEW.x1 - VIEW.x0)) / 2;
  const X = (x: number) => ox + (x - VIEW.x0) * s;
  const Y = (y: number) => H - (y - VIEW.y0) * s;
  const pos = run?.frames?.[Math.min(frame, run.frames.length - 1)];
  const at = (i: number) => (pos ? [pos[2 * i], pos[2 * i + 1]] : model.nodes[i]);
  // floor and load cells
  ctx.fillStyle = "#e7e5df";
  ctx.fillRect(X(-0.5), Y(-0.18), s * 9.4, s * 0.5);
  ctx.fillStyle = "#b9b4a6";
  model.nodes.forEach(([x0, y0]) => { if (y0 < 1e-9) ctx.fillRect(X(x0 - 0.14), Y(-0.02), s * 0.28, s * 0.16); });
  // bonds: darker = stiffer, thicker = more damping
  ctx.lineCap = "round";
  model.bonds.forEach(([a, b], q) => {
    const tk = Math.min(1, Math.max(0, Math.log(mat.k[q] / 0.25) / Math.log(16)));
    const tc = Math.min(1, Math.max(0, Math.log(mat.c[q] / 0.01) / Math.log(500)));
    const [ax, ay] = at(a), [bx, by] = at(b);
    ctx.strokeStyle = mix(0.15 + 0.85 * tk);
    ctx.lineWidth = Math.max(1, (0.6 + 3.4 * tc) * (s / 60));
    ctx.beginPath(); ctx.moveTo(X(ax), Y(ay)); ctx.lineTo(X(bx), Y(by)); ctx.stroke();
  });
  ctx.fillStyle = "#121417";
  model.nodes.forEach((_, i) => { const [x, y] = at(i); ctx.beginPath(); ctx.arc(X(x), Y(y), Math.max(1.5, s * 0.045), 0, 7); ctx.fill(); });
  // impactor
  const yc = run?.impactorY ? run.impactorY[Math.min(frame, run.impactorY.length - 1)] : 3.4641 + model.cfg.R + 1e-3;
  ctx.fillStyle = "rgba(201,92,42,0.18)";
  ctx.strokeStyle = "#c95c2a";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(X(xc), Y(yc), model.cfg.R * s, 0, 7); ctx.fill(); ctx.stroke();
}
