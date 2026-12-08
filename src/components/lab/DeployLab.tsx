"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import base from "@/lib/lab/l1-materials.json";
import deploy from "@/lib/lab/l3-deploy.json";
import { randomImpacts, simulate, type Impact, type Material, type Model, type Run } from "@/lib/lab/impact-engine";
import { IMPACT_LAB } from "@/content/impact-lab";
import { drawPad } from "./pad-draw";
import type { Locale } from "@/lib/site";

type Range = { xc: number[]; v0: number[]; M: number[] };
type Use = {
  range: Range;
  states: Record<string, Material>;
  exact: Material;
  best_uniform: Material & { name: string };
  median: { inmat: Record<string, number>; exact: Record<string, number>; best_uniform: number };
  this_pad: { before: number; after: number; pads_worse: number };
};
const MODEL = base as unknown as Model;
const D = deploy as unknown as { steps: number[]; uses: Record<string, Use> };
const USES = ["edge", "spot", "heavier"] as const;
type UseKey = (typeof USES)[number];
const ROWS = ["before", "after", "exact", "uniform"] as const;
type RowKey = (typeof ROWS)[number];
const EVERY = 3;
const SHOW_T = 20;
const pct = (a: number, b: number) => `${a < b ? "−" : "+"}${Math.abs(Math.round((a / b - 1) * 100))}%`;
const pct1 = (a: number, b: number) => `${a < b ? "−" : "+"}${Math.abs(Math.round((a / b - 1) * 1000) / 10).toFixed(1)}%`;

/** A pad learned in L1, moved to a new job: its state after each number of impacts received there (frozen test L3). */
export function DeployLab({ lang }: { lang: Locale }) {
  const T = IMPACT_LAB[lang].deploy;
  const ja = lang === "ja";
  const [use, setUse] = useState<UseKey>("edge");
  const [step, setStep] = useState(D.steps[D.steps.length - 1]);
  const [imp, setImp] = useState<Impact>(() => randomImpacts(11, 1, D.uses.edge.range)[0]);
  const [runs, setRuns] = useState<{ sel: Run; before: Run } | null>(null);
  const [frame, setFrame] = useState(0);
  const [testNo, setTestNo] = useState(1);
  const [check, setCheck] = useState<{ done: number; total: number; use: UseKey; rows?: Record<RowKey, { mean: number; crushed: number }> } | null>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);
  const lastFrame = Math.floor(SHOW_T / (MODEL.cfg.dt * EVERY));
  const U = D.uses[use];
  const mat = U.states[String(step)];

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
  const strike = (u: UseKey, s: number, i: Impact) => {
    const st = D.uses[u].states;
    const sel = simulate(MODEL, st[String(s)], i, EVERY);
    const before = s === 0 ? sel : simulate(MODEL, st["0"], i, 0);
    setRuns({ sel, before });
    animate();
  };
  useEffect(() => {
    strike("edge", D.steps[D.steps.length - 1], imp);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!cv.current) return;
    const c = cv.current;
    const paint = () => drawPad(c, MODEL, runs?.sel ?? null, frame, mat, imp.xc);
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [runs, frame, mat, imp.xc]);

  const chooseUse = (u: UseKey) => {
    const i = randomImpacts(Math.floor(Math.random() * 1e9), 1, D.uses[u].range)[0];
    setUse(u);
    setImp(i);
    setCheck(null);
    strike(u, step, i);
  };
  const chooseStep = (s: number) => {
    setStep(s);
    strike(use, s, imp);
  };

  const curve = useMemo(() => {
    const xs = D.steps;
    const vals = [...xs.map((s) => U.median.inmat[String(s)]), ...xs.map((s) => U.median.exact[String(s)]), U.median.best_uniform];
    const lo = Math.min(...vals) * 0.96, hi = Math.max(...vals) * 1.03;
    const X = (s: number) => 50 + (530 * s) / xs[xs.length - 1];
    const Y = (v: number) => 185 - (165 * (v - lo)) / (hi - lo);
    const line = (m: Record<string, number>) => xs.map((s) => `${X(s).toFixed(1)},${Y(m[String(s)]).toFixed(1)}`).join(" ");
    return { X, Y, inmat: line(U.median.inmat), exact: line(U.median.exact), uni: Y(U.median.best_uniform), lo, hi };
  }, [U]);

  const runCheck = async () => {
    const list = randomImpacts(testNo, 32, U.range);
    const mats: Record<RowKey, Material> = { before: U.states["0"], after: U.states[String(D.steps[D.steps.length - 1])], exact: U.exact, uniform: U.best_uniform };
    const total = list.length * ROWS.length;
    const acc = Object.fromEntries(ROWS.map((k) => [k, { mean: 0, crushed: 0 }])) as Record<RowKey, { mean: number; crushed: number }>;
    let done = 0;
    setCheck({ done, total, use });
    for (const k of ROWS) {
      for (const i of list) {
        const r = simulate(MODEL, mats[k], i, 0);
        acc[k].mean += r.peak / list.length;
        if (r.minCell <= 0) acc[k].crushed += 1;
        done += 1;
        if (done % 4 === 0) {
          setCheck({ done, total, use });
          await new Promise((res) => setTimeout(res, 0));
        }
      }
    }
    setCheck({ done, total, use, rows: acc });
  };

  const sel = runs?.sel, before = runs?.before;
  const btn = (on: boolean) =>
    `rounded-xl px-3 py-2.5 text-left text-[13.5px] leading-snug ring-1 transition ${on ? "bg-[#121417] text-white ring-[#121417]" : "bg-white ring-[#121417]/15 hover:ring-[#121417]/40"}`;

  return (
    <section aria-labelledby="deploy-title" className="mt-14">
      <h2 id="deploy-title" className="font-display text-[28px] leading-tight sm:text-[34px]">{T.title}</h2>
      <p className="mt-3 max-w-[46rem] text-[15.5px] leading-relaxed text-[#121417]/70">{T.intro}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="self-start rounded-2xl bg-white p-3 ring-1 ring-[#121417]/10 sm:p-4">
          <canvas ref={cv} aria-label={T.canvas} className="block h-[300px] w-full sm:h-[380px]" />
          <p className="mt-2 px-1 text-[12.5px] text-[#121417]/55">{T.legend}</p>
        </div>
        <div className="space-y-5">
          <fieldset>
            <legend className="text-[13.5px] text-[#121417]/70">{T.job}</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {USES.map((u) => (
                <button key={u} type="button" onClick={() => chooseUse(u)} aria-pressed={use === u} className={btn(use === u)}>
                  {T.uses[u]}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[12.5px] text-[#121417]/60">{T.useNotes[use]}</p>
          </fieldset>
          <fieldset>
            <legend className="text-[13.5px] text-[#121417]/70">{T.received}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {D.steps.map((s) => (
                <button key={s} type="button" onClick={() => chooseStep(s)} aria-pressed={step === s} className={`${btn(step === s)} min-w-[3.2rem] text-center font-mono`}>
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const i = randomImpacts(Math.floor(Math.random() * 1e9), 1, U.range)[0];
                setImp(i);
                strike(use, step, i);
              }}
              className="rounded-full bg-[#c95c2a] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#b14f22]"
            >
              {T.strike}
            </button>
            <button type="button" onClick={animate} className="rounded-full px-4 py-3 text-[15px] underline underline-offset-2">
              {T.again}
            </button>
          </div>
          {sel && before && (
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 ring-1 ring-[#121417]/10">
              <div className="col-span-2">
                <dt className="text-[12.5px] text-[#121417]/60">{T.peak}</dt>
                <dd className="mt-0.5 font-mono text-[22px]">
                  {sel.peak.toFixed(3)}
                  {step > 0 && <span className={`ml-3 text-[16px] ${sel.peak <= before.peak ? "text-[#1e6b3a]" : "text-[#9b2c17]"}`}>{pct(sel.peak, before.peak)}</span>}
                </dd>
                {step > 0 && <p className="text-[12.5px] text-[#121417]/55">{T.vsBefore}: {before.peak.toFixed(3)}</p>}
              </div>
              <div>
                <dt className="text-[12.5px] text-[#121417]/60">{T.impact}</dt>
                <dd className="font-mono text-[13.5px]">
                  M {imp.M.toFixed(1)} · v {imp.v0.toFixed(2)} · x {imp.xc.toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-[12.5px] text-[#121417]/60">{T.crushed}</dt>
                <dd className="font-mono text-[15px]">{sel.minCell > 0 ? T.none : ja ? "あり" : "yes"}</dd>
              </div>
            </dl>
          )}
        </div>
      </div>

      <figure className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-[#121417]/10">
        <figcaption className="text-[13.5px] text-[#121417]/70">{T.curveTitle}</figcaption>
        <svg viewBox="0 0 600 215" className="mt-2 w-full" role="img" aria-label={T.curveTitle}>
          <line x1="50" y1="185" x2="585" y2="185" stroke="#121417" strokeOpacity="0.25" />
          <line x1="50" y1="15" x2="50" y2="185" stroke="#121417" strokeOpacity="0.25" />
          <line x1="50" x2="580" y1={curve.uni} y2={curve.uni} stroke="#8a8f98" strokeWidth="1.6" strokeDasharray="2 4" />
          <polyline points={curve.exact} fill="none" stroke="#8a8f98" strokeWidth="2" strokeDasharray="6 4" />
          <polyline points={curve.inmat} fill="none" stroke="#121417" strokeWidth="2.6" />
          {D.steps.map((s) => (
            <circle key={s} cx={curve.X(s)} cy={curve.Y(U.median.inmat[String(s)])} r={s === step ? 6 : 3.2} fill={s === step ? "#c95c2a" : "#121417"} />
          ))}
          {D.steps.map((s) => (
            <text key={`t${s}`} x={curve.X(s)} y="203" fontSize="12" textAnchor="middle" fill="#121417" fillOpacity="0.6">{s}</text>
          ))}
          <text x="46" y="22" fontSize="12" textAnchor="end" fill="#121417" fillOpacity="0.6">{curve.hi.toFixed(2)}</text>
          <text x="46" y="185" fontSize="12" textAnchor="end" fill="#121417" fillOpacity="0.6">{curve.lo.toFixed(2)}</text>
        </svg>
        <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-[#121417]/65">
          <span><span className="mr-1.5 inline-block h-[3px] w-5 bg-[#121417] align-middle" />{T.curveOwn}</span>
          <span><span className="mr-1.5 inline-block h-[3px] w-5 border-t-2 border-dashed border-[#8a8f98] align-middle" />{T.curveExact}</span>
          <span><span className="mr-1.5 inline-block h-[3px] w-5 border-t-2 border-dotted border-[#8a8f98] align-middle" />{T.curveUniform}</span>
        </p>
        <p className="mt-2 text-[12.5px] text-[#121417]/65">
          {T.padLine(pct1(U.this_pad.after, U.this_pad.before), pct1(U.median.inmat[String(D.steps[D.steps.length - 1])], U.median.inmat["0"]), U.this_pad.pads_worse)}
        </p>
      </figure>

      <div className="mt-6 rounded-2xl bg-[#121417] p-5 text-white sm:p-8">
        <h3 className="font-display text-[24px] leading-tight sm:text-[28px]">{T.checkTitle}</h3>
        <p className="mt-2 max-w-[46rem] text-[15px] leading-relaxed text-white/75">{T.checkText(T.uses[use])}</p>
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
                {ROWS.map((k) => {
                  const r = check.rows![k];
                  return (
                    <tr key={k}>
                      <td className="py-2.5 pr-4">{T.rows[k]}</td>
                      <td className="py-2.5 pr-4 font-mono">{r.mean.toFixed(3)}</td>
                      <td className="py-2.5 pr-4 font-mono">{k === "before" ? "—" : pct(r.mean, check.rows!.before.mean)}</td>
                      <td className="py-2.5 pr-4 font-mono">{k === "uniform" ? "—" : pct(r.mean, check.rows!.uniform.mean)}</td>
                      <td className="py-2.5 pr-4 font-mono">{r.crushed}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-3 text-[12.5px] text-white/55">{T.testLine(T.uses[check.use], testNo)}</p>
          </div>
        )}
      </div>
    </section>
  );
}
