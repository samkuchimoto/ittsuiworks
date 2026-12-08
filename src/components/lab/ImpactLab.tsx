"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import data from "@/lib/lab/l1-materials.json";
import { randomImpacts, simulate, type Impact, type Material, type Model, type Run } from "@/lib/lab/impact-engine";
import { IMPACT_LAB } from "@/content/impact-lab";
import type { Locale } from "@/lib/site";

type Range = { xc: number[]; v0: number[]; M: number[] };
const MODEL = data as unknown as Model & { materials: Record<string, Material>; heldout: Range };
const ORDER = ["learned_in_material", "exact_gradient_reference", "best_uniform", "uniform_same_budget"] as const;
type Key = (typeof ORDER)[number];
const EVERY = 3;
const SHOW_T = 20;
const DT = MODEL.cfg.dt;
const VIEW = { x0: -0.6, x1: 9.1, y0: -0.75, y1: 7.6 };
const pct = (a: number, b: number) => `${a < b ? "−" : "+"}${Math.abs(Math.round((a / b - 1) * 100))}%`;

function mix(t: number) {
  const a = [222, 212, 190], b = [18, 20, 23];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
}

function draw(cv: HTMLCanvasElement, run: Run | null, frame: number, mat: Material, xc: number) {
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
  const at = (i: number) => (pos ? [pos[2 * i], pos[2 * i + 1]] : MODEL.nodes[i]);
  // floor and load cells
  ctx.fillStyle = "#e7e5df";
  ctx.fillRect(X(-0.5), Y(-0.18), s * 9.4, s * 0.5);
  ctx.fillStyle = "#b9b4a6";
  MODEL.nodes.forEach(([x0, y0]) => { if (y0 < 1e-9) ctx.fillRect(X(x0 - 0.14), Y(-0.02), s * 0.28, s * 0.16); });
  // bonds
  ctx.lineCap = "round";
  MODEL.bonds.forEach(([a, b], q) => {
    const tk = Math.min(1, Math.max(0, Math.log(mat.k[q] / 0.25) / Math.log(16)));
    const tc = Math.min(1, Math.max(0, Math.log(mat.c[q] / 0.01) / Math.log(500)));
    const [ax, ay] = at(a), [bx, by] = at(b);
    ctx.strokeStyle = mix(0.15 + 0.85 * tk);
    ctx.lineWidth = Math.max(1, (0.6 + 3.4 * tc) * (s / 60));
    ctx.beginPath(); ctx.moveTo(X(ax), Y(ay)); ctx.lineTo(X(bx), Y(by)); ctx.stroke();
  });
  ctx.fillStyle = "#121417";
  MODEL.nodes.forEach((_, i) => { const [x, y] = at(i); ctx.beginPath(); ctx.arc(X(x), Y(y), Math.max(1.5, s * 0.045), 0, 7); ctx.fill(); });
  // impactor
  const yc = run?.impactorY ? run.impactorY[Math.min(frame, run.impactorY.length - 1)] : 3.4641 + MODEL.cfg.R + 1e-3;
  ctx.fillStyle = "rgba(201,92,42,0.18)";
  ctx.strokeStyle = "#c95c2a";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(X(xc), Y(yc), MODEL.cfg.R * s, 0, 7); ctx.fill(); ctx.stroke();
}

export function ImpactLab({ lang }: { lang: Locale }) {
  const T = IMPACT_LAB[lang];
  const ja = lang === "ja";
  const [key, setKey] = useState<Key>("learned_in_material");
  const [imp, setImp] = useState<Impact>({ xc: 4.25, v0: 0.7, M: 9 });
  const [runs, setRuns] = useState<{ sel: Run; uni: Run } | null>(null);
  const [frame, setFrame] = useState(0);
  const [testNo, setTestNo] = useState(1);
  const [check, setCheck] = useState<{ done: number; total: number; rows?: Record<Key, { mean: number; crushed: number }> } | null>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);
  const lastFrame = Math.floor(SHOW_T / (DT * EVERY));

  const strike = (k: Key, i: Impact) => {
    const sel = simulate(MODEL, MODEL.materials[k], i, EVERY);
    const uni = k === "uniform_same_budget" ? sel : simulate(MODEL, MODEL.materials.uniform_same_budget, i, 0);
    setRuns({ sel, uni });
    animate();
  };
  const animate = () => {
    cancelAnimationFrame(raf.current);
    let f = 0;
    const tick = () => {
      f += 0.5;
      setFrame(Math.floor(f));
      if (f < lastFrame) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => {
    strike("learned_in_material", { xc: 4.25, v0: 0.7, M: 9 });
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!cv.current) return;
    const c = cv.current;
    const paint = () => draw(c, runs?.sel ?? null, frame, MODEL.materials[key], imp.xc);
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [runs, frame, key, imp.xc]);

  const plot = useMemo(() => {
    if (!runs) return null;
    const n = Math.floor(SHOW_T / DT);
    const ymax = Math.max(runs.sel.peak, runs.uni.peak) * 1.12;
    const line = (r: Run) =>
      Array.from({ length: n / 5 }, (_, j) => {
        const s = j * 5;
        return `${(40 + (550 * s) / n).toFixed(1)},${(195 - (180 * Math.max(0, r.force[s])) / ymax).toFixed(1)}`;
      }).join(" ");
    return { sel: line(runs.sel), uni: line(runs.uni), ymax };
  }, [runs]);

  const runCheck = async () => {
    const list = randomImpacts(testNo, 32, MODEL.heldout);
    const total = list.length * ORDER.length;
    const acc = Object.fromEntries(ORDER.map((k) => [k, { mean: 0, crushed: 0 }])) as Record<Key, { mean: number; crushed: number }>;
    let done = 0;
    setCheck({ done, total });
    for (const k of ORDER) {
      for (const i of list) {
        const r = simulate(MODEL, MODEL.materials[k], i, 0);
        acc[k].mean += r.peak / list.length;
        if (r.minCell <= 0) acc[k].crushed += 1;
        done += 1;
        if (done % 4 === 0) {
          setCheck({ done, total });
          await new Promise((res) => setTimeout(res, 0));
        }
      }
    }
    setCheck({ done, total, rows: acc });
  };

  const slider = (label: string, v: number, lo: number, hi: number, step: number, set: (x: number) => void, unit = "") => (
    <label className="block">
      <span className="flex justify-between text-[13.5px] text-[#121417]/70">
        <span>{label}</span>
        <span className="font-mono text-[#121417]">{v.toFixed(2)}{unit}</span>
      </span>
      <input type="range" min={lo} max={hi} step={step} value={v} onChange={(e) => set(+e.target.value)} className="mt-1 w-full accent-[#c95c2a]" />
    </label>
  );
  const R = MODEL.heldout;
  const sel = runs?.sel, uni = runs?.uni;

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="self-start rounded-2xl bg-white p-3 ring-1 ring-[#121417]/10 sm:p-4">
          <canvas ref={cv} aria-label={T.canvas} className="block h-[300px] w-full sm:h-[380px]" />
          <p className="mt-2 px-1 text-[12.5px] text-[#121417]/55">{T.legend}</p>
        </div>
        <div className="space-y-5">
          <fieldset>
            <legend className="text-[13.5px] text-[#121417]/70">{T.material}</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {ORDER.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => { setKey(k); strike(k, imp); }}
                  aria-pressed={key === k}
                  className={`rounded-xl px-3 py-2.5 text-left text-[13.5px] leading-snug ring-1 transition ${key === k ? "bg-[#121417] text-white ring-[#121417]" : "bg-white ring-[#121417]/15 hover:ring-[#121417]/40"}`}
                >
                  {T.materials[k]}
                </button>
              ))}
            </div>
          </fieldset>
          {slider(T.mass, imp.M, R.M[0], R.M[1], 0.1, (M) => setImp({ ...imp, M }))}
          {slider(T.speed, imp.v0, R.v0[0], R.v0[1], 0.01, (v0) => setImp({ ...imp, v0 }))}
          {slider(T.position, imp.xc, R.xc[0], R.xc[1], 0.05, (xc) => setImp({ ...imp, xc }))}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => strike(key, imp)} className="rounded-full bg-[#c95c2a] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#b14f22]">
              {T.strike}
            </button>
            <button
              type="button"
              onClick={() => {
                const i = randomImpacts(Math.floor(Math.random() * 1e9), 1, R)[0];
                setImp(i);
                strike(key, i);
              }}
              className="rounded-full bg-white px-5 py-3 text-[15px] font-semibold ring-1 ring-[#121417]/20 hover:ring-[#121417]/50"
            >
              {T.random}
            </button>
            <button type="button" onClick={animate} className="rounded-full px-4 py-3 text-[15px] underline underline-offset-2">
              {T.replay}
            </button>
          </div>
          {sel && uni && (
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 ring-1 ring-[#121417]/10">
              <div className="col-span-2">
                <dt className="text-[12.5px] text-[#121417]/60">{T.peak}</dt>
                <dd className="mt-0.5 font-mono text-[22px]">
                  {sel.peak.toFixed(3)}
                  {key !== "uniform_same_budget" && (
                    <span className={`ml-3 text-[16px] ${sel.peak < uni.peak ? "text-[#1e6b3a]" : "text-[#9b2c17]"}`}>{pct(sel.peak, uni.peak)}</span>
                  )}
                </dd>
                {key !== "uniform_same_budget" && <p className="text-[12.5px] text-[#121417]/55">{T.vsUniform}: {uni.peak.toFixed(3)}</p>}
              </div>
              <div>
                <dt className="text-[12.5px] text-[#121417]/60">{T.compression}</dt>
                <dd className="font-mono text-[15px]">{Math.round(sel.compression * 100)}%</dd>
              </div>
              <div>
                <dt className="text-[12.5px] text-[#121417]/60">{T.crushed}</dt>
                <dd className="font-mono text-[15px]">{sel.minCell > 0 ? T.none : ja ? "あり" : "yes"}</dd>
              </div>
            </dl>
          )}
        </div>
      </div>

      {plot && (
        <figure className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-[#121417]/10">
          <figcaption className="text-[13.5px] text-[#121417]/70">{T.plot}</figcaption>
          <svg viewBox="0 0 600 215" className="mt-2 w-full" role="img" aria-label={T.plot}>
            <line x1="40" y1="195" x2="590" y2="195" stroke="#121417" strokeOpacity="0.25" />
            <line x1="40" y1="12" x2="40" y2="195" stroke="#121417" strokeOpacity="0.25" />
            {key !== "uniform_same_budget" && <polyline points={plot.uni} fill="none" stroke="#8a8f98" strokeWidth="2" strokeDasharray="5 4" />}
            <polyline points={plot.sel} fill="none" stroke="#121417" strokeWidth="2.4" />
            <text x="44" y="22" fontSize="12" fill="#121417" fillOpacity="0.6">{plot.ymax.toFixed(2)}</text>
            <text x="590" y="210" fontSize="12" textAnchor="end" fill="#121417" fillOpacity="0.6">t = {SHOW_T}</text>
          </svg>
          <p className="mt-1 flex flex-wrap gap-x-5 text-[12.5px] text-[#121417]/65">
            <span><span className="mr-1.5 inline-block h-[3px] w-5 bg-[#121417] align-middle" />{T.plotThis}</span>
            {key !== "uniform_same_budget" && <span><span className="mr-1.5 inline-block h-[3px] w-5 border-t-2 border-dashed border-[#8a8f98] align-middle" />{T.plotUniform}</span>}
          </p>
        </figure>
      )}

      <section aria-labelledby="check-title" className="mt-10 rounded-2xl bg-[#121417] p-5 text-white sm:p-8">
        <h2 id="check-title" className="font-display text-[26px] leading-tight sm:text-[30px]">{T.checkTitle}</h2>
        <p className="mt-2 max-w-[46rem] text-[15px] leading-relaxed text-white/75">{T.checkText}</p>
        <div className="mt-5 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="text-[13px] text-white/65">{T.testNo}</span>
            <input type="number" min={1} value={testNo} onChange={(e) => setTestNo(Math.max(1, Math.floor(+e.target.value || 1)))} className="mt-1 block w-32 rounded-lg bg-white/10 px-3 py-2 font-mono text-white ring-1 ring-white/25" />
          </label>
          <button type="button" onClick={runCheck} disabled={!!check && !check.rows} className="rounded-full bg-[#c95c2a] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#b14f22] disabled:opacity-60">
            {check && !check.rows ? T.running(check.done, check.total) : T.run}
          </button>
        </div>
        {check?.rows && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[14px]">
              <thead className="text-[12.5px] text-white/55">
                <tr>{T.cols.map((c) => <th key={c} className="py-2 pr-4 font-normal">{c}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {ORDER.map((k) => {
                  const r = check.rows![k];
                  return (
                    <tr key={k}>
                      <td className="py-2.5 pr-4">{T.materials[k]}</td>
                      <td className="py-2.5 pr-4 font-mono">{r.mean.toFixed(3)}</td>
                      <td className="py-2.5 pr-4 font-mono">{k === "uniform_same_budget" ? "—" : pct(r.mean, check.rows!.uniform_same_budget.mean)}</td>
                      <td className="py-2.5 pr-4 font-mono">{k === "best_uniform" ? "—" : pct(r.mean, check.rows!.best_uniform.mean)}</td>
                      <td className="py-2.5 pr-4 font-mono">{r.crushed}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-3 text-[12.5px] text-white/55">{ja ? `試験番号 ${testNo}` : `Test number ${testNo}`}</p>
          </div>
        )}
      </section>
    </div>
  );
}
