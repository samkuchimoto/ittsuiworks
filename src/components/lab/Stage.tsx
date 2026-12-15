"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from "react";
import data from "@/lib/lab/l1-materials.json";
import { randomImpacts, simulate, type Impact, type Material, type Model, type Run } from "@/lib/lab/impact-engine";
import { IMPACT_LAB } from "@/content/impact-lab";
import { drawStage, toModelX, unitPerPx } from "./pad-draw";
import type { Locale } from "@/lib/site";

type Range = { xc: number[]; v0: number[]; M: number[] };
const MODEL = data as unknown as Model & { materials: Record<string, Material>; heldout: Range };
const ORDER = ["learned_in_material", "exact_gradient_reference", "best_uniform", "uniform_same_budget"] as const;
type Key = (typeof ORDER)[number];
const EVERY = 3;
const SHOW_T = 20;
const DT = MODEL.cfg.dt;
const LAST = Math.floor(SHOW_T / (DT * EVERY));
const R = MODEL.heldout;
const PULL_MAX = 2.4;
const clamp = (v: number, r: number[]) => Math.min(r[1], Math.max(r[0], v));
const other = (k: Key): Key => (k === "best_uniform" ? "uniform_same_budget" : "best_uniform");
const signed = (x: number) => `${x < 0 ? "−" : "+"}${Math.abs(x * 100).toFixed(1)} %`;

type Worst = { xc: number; v0: number; M: number; learned: number; best_uniform: number; found_at: string };
type PublicRecord = { strikes: number; worse: number; worst: Worst | null };

const runningPeak = (r: Run, frame: number) => {
  let m = 0;
  const end = Math.min(r.force.length, frame * EVERY + 1);
  for (let s = 0; s < end; s++) if (r.force[s] > m) m = r.force[s];
  return m;
};

/**
 * The Impact lab's stage (15 Dec 2026): two pads, one impact. Aim by clicking on a pad, drag up for speed, let go to
 * strike; bonds glow as they are crushed; the floor force draws live; slow motion and full screen. Every strike also
 * goes to the public record "Find where it fails", where the server simulates it again (learned against best uniform).
 */
export function Stage({ lang }: { lang: Locale }) {
  const T = IMPACT_LAB[lang];
  const S = T.stage;
  const ja = lang === "ja";
  const [key, setKey] = useState<Key>("learned_in_material");
  const [imp, setImp] = useState<Impact>({ xc: 4.25, v0: 0.7, M: 9 });
  const [runs, setRuns] = useState<{ a: Run; b: Run; imp: Impact; key: Key } | null>(null);
  const [frame, setFrame] = useState(0);
  const [slow, setSlow] = useState(false);
  const [full, setFull] = useState(false);
  const [aim, setAim] = useState<{ xc: number; pull: number } | null>(null);
  const [rec, setRec] = useState<PublicRecord | "offline" | null>(null);
  const [mine, setMine] = useState<number | null>(null);
  const cvA = useRef<HTMLCanvasElement>(null);
  const cvB = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const slowRef = useRef(false);
  const drag = useRef<{ y0: number; xc: number; pull: number; moved: boolean } | null>(null);
  useEffect(() => {
    slowRef.current = slow;
  }, [slow]);

  const animate = () => {
    cancelAnimationFrame(raf.current);
    let f = 0;
    const tick = () => {
      f += slowRef.current ? 0.22 : 0.85;
      setFrame(Math.min(LAST, Math.floor(f)));
      if (f < LAST) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const report = async (i: Impact) => {
    try {
      const res = await fetch("/api/lab/strikes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(i) });
      const j = await res.json();
      if (j.ok) setRec({ strikes: j.strikes, worse: j.worse, worst: j.worst });
      else setRec((r) => r ?? "offline");
    } catch {
      setRec((r) => r ?? "offline");
    }
  };

  const strike = (k: Key, i: Impact, publish = true) => {
    const a = simulate(MODEL, MODEL.materials[k], i, EVERY);
    const b = simulate(MODEL, MODEL.materials[other(k)], i, EVERY);
    setRuns({ a, b, imp: i, key: k });
    animate();
    if (!publish) return;
    const learned = k === "learned_in_material" ? a.peak : simulate(MODEL, MODEL.materials.learned_in_material, i, 0).peak;
    const best = k === "best_uniform" ? a.peak : other(k) === "best_uniform" ? b.peak : simulate(MODEL, MODEL.materials.best_uniform, i, 0).peak;
    setMine((m) => Math.max(m ?? -Infinity, learned / best - 1));
    void report(i);
  };

  useEffect(() => {
    strike("learned_in_material", { xc: 4.25, v0: 0.7, M: 9 }, false);
    fetch("/api/lab/strikes")
      .then((r) => r.json())
      .then((j) => setRec(j.ok ? { strikes: j.strikes, worse: j.worse, worst: j.worst } : "offline"))
      .catch(() => setRec("offline"));
    const onFull = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFull);
    return () => {
      cancelAnimationFrame(raf.current);
      document.removeEventListener("fullscreenchange", onFull);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const paint = () => {
      const pairs: [HTMLCanvasElement | null, Key, Run | undefined][] = [
        [cvA.current, runs?.key ?? key, runs?.a],
        [cvB.current, other(runs?.key ?? key), runs?.b],
      ];
      for (const [cv, k, run] of pairs) {
        if (!cv) continue;
        if (aim) {
          const v0 = aim.pull > 0 ? R.v0[0] + ((R.v0[1] - R.v0[0]) * aim.pull) / PULL_MAX : imp.v0;
          drawStage(cv, MODEL, null, 0, MODEL.materials[k], aim.xc, { aim: aim.xc, pull: aim.pull * 0.45, label: `${T.speed} ${v0.toFixed(2)} · ${T.position} ${aim.xc.toFixed(2)}` });
        }
        else drawStage(cv, MODEL, run ?? null, frame, MODEL.materials[k], runs?.imp.xc ?? imp.xc);
      }
    };
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [runs, frame, aim, key, imp.xc, full]);

  // Aim with the pointer: where you press is where it hits; drag up for speed; let go to strike.
  const down = (e: RPE<HTMLCanvasElement>) => {
    const cv = e.currentTarget;
    const x = e.clientX - cv.getBoundingClientRect().left;
    const xc = clamp(toModelX(cv, x), R.xc);
    drag.current = { y0: e.clientY, xc, pull: 0, moved: false };
    cv.setPointerCapture(e.pointerId);
    cancelAnimationFrame(raf.current);
    setAim({ xc, pull: 0 });
  };
  const move = (e: RPE<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d) return;
    const cv = e.currentTarget;
    const up = (d.y0 - e.clientY) * unitPerPx(cv);
    if (Math.abs(up) > 0.12) d.moved = true;
    d.pull = clamp(up, [0, PULL_MAX]);
    d.xc = clamp(toModelX(cv, e.clientX - cv.getBoundingClientRect().left), R.xc);
    setAim({ xc: d.xc, pull: d.pull });
  };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setAim(null);
    const v0 = d.moved ? R.v0[0] + ((R.v0[1] - R.v0[0]) * d.pull) / PULL_MAX : imp.v0;
    const i = { ...imp, xc: d.xc, v0 };
    setImp(i);
    strike(key, i);
  };
  const cancel = () => {
    drag.current = null;
    setAim(null);
  };

  const trace = useMemo(() => {
    if (!runs) return null;
    const n = Math.floor(SHOW_T / DT);
    const ymax = Math.max(runs.a.peak, runs.b.peak) * 1.12;
    const end = Math.min(n, frame * EVERY);
    const line = (r: Run) => {
      const pts: string[] = [];
      for (let s = 0; s <= end; s += 4) pts.push(`${(40 + (550 * s) / n).toFixed(1)},${(150 - (135 * Math.max(0, r.force[s])) / ymax).toFixed(1)}`);
      return pts.join(" ");
    };
    return { a: line(runs.a), b: line(runs.b), ymax };
  }, [runs, frame]);

  const pa = runs ? runningPeak(runs.a, frame) : 0;
  const pb = runs ? runningPeak(runs.b, frame) : 0;
  const done = runs && frame >= LAST;
  const diff = done ? runs.a.peak / runs.b.peak - 1 : null;
  const rightName = T.materials[other(runs?.key ?? key)];
  const slider = (label: string, v: number, r: number[], step: number, set: (x: number) => void) => (
    <label className="block">
      <span className="flex justify-between text-[13px] text-white/60">
        <span>{label}</span>
        <span className="font-mono text-white">{v.toFixed(2)}</span>
      </span>
      <input type="range" min={r[0]} max={r[1]} step={step} value={v} onChange={(e) => set(+e.target.value)} className="mt-1 w-full accent-[#ff7a45]" />
    </label>
  );
  const goFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.current?.requestFullscreen?.();
  };
  const when = (iso: string) => new Date(iso).toLocaleDateString(ja ? "ja-JP" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="grid gap-4">
      <div ref={stage} className={`rounded-2xl bg-[#121417] text-white ${full ? "overflow-auto p-6" : "p-3 sm:p-5"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="text-[13.5px] text-white/70">{S.hint}</p>
          <div className="flex gap-2">
            <button type="button" aria-pressed={slow} onClick={() => setSlow((s) => !s)} className={`rounded-full px-3 py-1.5 text-[13px] ring-1 transition ${slow ? "bg-white text-[#121417] ring-white" : "text-white/75 ring-white/25 hover:ring-white/60"}`}>
              {S.slow}
            </button>
            <button type="button" onClick={goFull} className="rounded-full px-3 py-1.5 text-[13px] text-white/75 ring-1 ring-white/25 hover:ring-white/60">
              {full ? S.exit : S.full}
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {(
            [
              [cvA, T.materials[runs?.key ?? key], pa, true],
              [cvB, rightName, pb, false],
            ] as const
          ).map(([ref, name, peak, left]) => (
            <figure key={left ? "a" : "b"} className={`rounded-xl p-2 ring-1 ${left ? "ring-[#ff7a45]/45" : "ring-white/10"}`}>
              <canvas
                ref={ref}
                aria-label={`${T.canvas}: ${name}`}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={cancel}
                className={`block w-full cursor-crosshair touch-none select-none ${full ? "h-[52vh]" : "h-[180px] sm:h-[300px] lg:h-[360px]"}`}
              />
              <figcaption className="mt-2 px-1">
                <span className="block text-[12.5px] leading-tight text-white/65">{name}</span>
                <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-mono text-[22px] tabular-nums sm:text-[28px]">{peak.toFixed(3)}</span>
                  <span className="text-[11.5px] text-white/45">{T.peak}</span>
                  {left && diff !== null && (
                    <span className={`ml-auto font-mono text-[15px] ${diff < 0 ? "text-[#7fd49b]" : "text-[#ff8a6b]"}`} title={S.diff}>
                      {signed(diff)}
                    </span>
                  )}
                </span>
                {done && (
                  <span className="mt-0.5 block text-[11.5px] text-white/45">
                    {T.compression} {Math.round((left ? runs.a : runs.b).compression * 100)}% · {T.crushed}: {(left ? runs.a : runs.b).minCell > 0 ? T.none : ja ? "あり" : "yes"}
                  </span>
                )}
              </figcaption>
            </figure>
          ))}
        </div>

        {trace && (
          <figure className="mt-3 px-1">
            <svg viewBox="0 0 600 165" className="w-full" role="img" aria-label={S.trace}>
              <line x1="40" y1="150" x2="590" y2="150" stroke="white" strokeOpacity="0.2" />
              <line x1="40" y1="12" x2="40" y2="150" stroke="white" strokeOpacity="0.2" />
              <polyline points={trace.b} fill="none" stroke="#FAFAF8" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="5 4" />
              <polyline points={trace.a} fill="none" stroke="#ff7a45" strokeWidth="2.6" />
              <text x="44" y="22" fontSize="12" fill="white" fillOpacity="0.5">{trace.ymax.toFixed(2)}</text>
              <text x="590" y="163" fontSize="12" textAnchor="end" fill="white" fillOpacity="0.5">t = {SHOW_T}</text>
            </svg>
            <figcaption className="flex flex-wrap gap-x-5 text-[12.5px] text-white/55">
              <span>{S.trace}</span>
              <span>
                <span className="mr-1.5 inline-block h-[3px] w-5 bg-[#ff7a45] align-middle" />
                {T.materials[runs?.key ?? key]}
              </span>
              <span>
                <span className="mr-1.5 inline-block w-5 border-t-2 border-dashed border-white/50 align-middle" />
                {rightName}
              </span>
              <span>{S.glow}</span>
            </figcaption>
          </figure>
        )}

        <div className="mt-5 grid gap-5 border-t border-white/10 px-1 pt-5 lg:grid-cols-[1fr_1fr]">
          <fieldset>
            <legend className="text-[13px] text-white/60">{T.material}</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {ORDER.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={key === k}
                  onClick={() => {
                    setKey(k);
                    strike(k, imp);
                  }}
                  className={`rounded-xl px-3 py-2.5 text-left text-[13.5px] leading-snug ring-1 transition ${key === k ? "bg-[#ff7a45] text-[#121417] ring-[#ff7a45]" : "bg-white/[0.04] ring-white/15 hover:ring-white/40"}`}
                >
                  {T.materials[k]}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="space-y-3">
            {slider(T.mass, imp.M, R.M, 0.1, (M) => setImp({ ...imp, M }))}
            {slider(T.speed, imp.v0, R.v0, 0.01, (v0) => setImp({ ...imp, v0 }))}
            {slider(T.position, imp.xc, R.xc, 0.05, (xc) => setImp({ ...imp, xc }))}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={() => strike(key, imp)} className="rounded-full bg-[#ff7a45] px-6 py-2.5 text-[15px] font-semibold text-[#121417] hover:bg-[#ff905f]">
                {T.strike}
              </button>
              <button
                type="button"
                onClick={() => {
                  const i = randomImpacts(Math.floor(Math.random() * 1e9), 1, R)[0];
                  setImp(i);
                  strike(key, i);
                }}
                className="rounded-full px-5 py-2.5 text-[15px] font-semibold ring-1 ring-white/25 hover:ring-white/60"
              >
                {T.random}
              </button>
              <button type="button" onClick={animate} className="rounded-full px-3 py-2.5 text-[15px] text-white/75 underline underline-offset-2">
                {T.again}
              </button>
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="fail-title" className="rounded-2xl bg-white p-5 ring-2 ring-[#c8461b]/60 sm:p-7">
        <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.18em] text-[#c8461b]">
          <span className="size-2 animate-pulse rounded-full bg-[#c8461b]" />
          {S.challengeLabel}
        </p>
        <div className="mt-2 grid gap-5 lg:grid-cols-[1fr_1fr] lg:gap-10">
          <div>
            <h2 id="fail-title" className="font-display text-[30px] leading-tight sm:text-[38px]">{S.challengeTitle}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#121417]/70">{S.challengeText}</p>
          </div>
          <div aria-live="polite" className="flex flex-col justify-center">
            {rec === null && <p className="text-[15px] text-[#121417]/50">…</p>}
            {rec === "offline" && <p className="text-[15px] text-[#121417]/60">{S.offline}</p>}
            {rec && rec !== "offline" && (
              <>
                <p className="text-[16px] font-semibold">{S.count(rec.strikes, rec.worse)}</p>
                {rec.worst ? (
                  <div className="mt-3 rounded-xl bg-[#121417] p-4 text-white">
                    <p className="font-display text-[26px] leading-tight text-[#ff8a6b]">{S.worst(((rec.worst.learned / rec.worst.best_uniform - 1) * 100).toFixed(1))}</p>
                    <p className="mt-1 font-mono text-[12.5px] text-white/60">{S.worstAt(rec.worst.M.toFixed(1), rec.worst.v0.toFixed(2), rec.worst.xc.toFixed(2), when(rec.worst.found_at))}</p>
                    <button
                      type="button"
                      onClick={() => {
                        const w = rec.worst!;
                        const i = { xc: w.xc, v0: w.v0, M: w.M };
                        setKey("learned_in_material");
                        setImp(i);
                        strike("learned_in_material", i, false);
                        stage.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="mt-3 rounded-full bg-[#ff7a45] px-4 py-2 text-[14px] font-semibold text-[#121417]"
                    >
                      {S.tryWorst}
                    </button>
                  </div>
                ) : (
                  <p className="mt-2 text-[15px] text-[#121417]/65">{S.noneYet}</p>
                )}
              </>
            )}
            {mine !== null && <p className="mt-3 font-mono text-[13.5px] text-[#121417]/70">{S.yours(signed(mine))}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
