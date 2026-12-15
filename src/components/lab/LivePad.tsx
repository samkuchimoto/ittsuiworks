"use client";

import { useEffect, useRef, useState } from "react";
import data from "@/lib/lab/l1-materials.json";
import { randomImpacts, simulate, type Material, type Model, type Run } from "@/lib/lab/impact-engine";
import { drawStage } from "./pad-draw";
import type { Locale } from "@/lib/site";

type Range = { xc: number[]; v0: number[]; M: number[] };
const MODEL = data as unknown as Model & { materials: Record<string, Material>; heldout: Range };
const EVERY = 3;
const LAST = Math.floor(20 / (MODEL.cfg.dt * EVERY));
const HOLD_MS = 1900;

const TEXT = {
  en: {
    live: "Live",
    learned: "Learned from its own impacts",
    uniform: "Uniform, same material budget",
    peak: "Peak force",
    tally: (n: number, m: number) => `Learned pad lower in ${n} of ${m} impacts so far`,
    note: "Simulation, running in your browser now: a new random impact every few seconds, the same on both pads. Orange: bonds being crushed.",
    pause: "Pause",
    play: "Play",
  },
  ja: {
    live: "ライブ",
    learned: "自らの衝撃から学んだパッド",
    uniform: "均一なパッド（同じ材料の予算）",
    peak: "ピーク力",
    tally: (n: number, m: number) => `これまで${m}回中${n}回、学んだパッドのほうが低い`,
    note: "いまブラウザで動いているシミュレーションです。数秒ごとに新しいランダムな衝撃を、両方のパッドに同じように与えます。オレンジは潰されている結合です。",
    pause: "一時停止",
    play: "再生",
  },
};

const runningPeak = (r: Run, frame: number) => {
  let m = 0;
  const end = Math.min(r.force.length, frame * EVERY + 1);
  for (let s = 0; s < end; s++) if (r.force[s] > m) m = r.force[s];
  return m;
};

/** Two pads, one impact, over and over: the learned pad (L1) against a uniform pad with the same budget. */
export function LivePad({ lang }: { lang: Locale }) {
  const T = TEXT[lang === "ja" ? "ja" : "en"];
  const a = useRef<HTMLCanvasElement>(null);
  const b = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [runs, setRuns] = useState<{ a: Run; b: Run; xc: number } | null>(null);
  const [frame, setFrame] = useState(0);
  const [tally, setTally] = useState({ n: 0, lower: 0 });
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const seed = useRef(Math.floor(Math.random() * 1e9));

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let timer = 0;
    let stop = false;
    const cycle = () => {
      if (stop || document.hidden) {
        timer = window.setTimeout(cycle, 800);
        return;
      }
      const imp = randomImpacts(seed.current++, 1, MODEL.heldout)[0];
      const ra = simulate(MODEL, MODEL.materials.learned_in_material, imp, EVERY);
      const rb = simulate(MODEL, MODEL.materials.uniform_same_budget, imp, EVERY);
      setRuns({ a: ra, b: rb, xc: imp.xc });
      const done = () => {
        setTally((t) => ({ n: t.n + 1, lower: t.lower + (ra.peak < rb.peak ? 1 : 0) }));
        timer = window.setTimeout(cycle, still ? HOLD_MS * 2 : HOLD_MS);
      };
      if (still) {
        setFrame(LAST);
        done();
        return;
      }
      let f = 0;
      const tick = () => {
        if (stop) return;
        f += 1.5;
        setFrame(Math.min(LAST, Math.floor(f)));
        if (f < LAST) raf = requestAnimationFrame(tick);
        else done();
      };
      raf = requestAnimationFrame(tick);
    };
    cycle();
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [playing, visible]);

  useEffect(() => {
    const paint = () => {
      if (a.current) drawStage(a.current, MODEL, runs?.a ?? null, frame, MODEL.materials.learned_in_material, runs?.xc ?? 4.25);
      if (b.current) drawStage(b.current, MODEL, runs?.b ?? null, frame, MODEL.materials.uniform_same_budget, runs?.xc ?? 4.25);
    };
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [runs, frame]);

  const pa = runs ? runningPeak(runs.a, frame) : 0;
  const pb = runs ? runningPeak(runs.b, frame) : 0;
  const finished = runs && frame >= LAST;
  const diff = finished ? Math.round((runs.a.peak / runs.b.peak - 1) * 100) : null;

  return (
    <div ref={box} className="rounded-2xl bg-[#121417] p-4 text-white sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.18em] text-white/60">
          <span className={`size-2 rounded-full ${playing ? "animate-pulse bg-[#ff7a45]" : "bg-white/30"}`} />
          {T.live}
        </p>
        <button type="button" onClick={() => setPlaying((p) => !p)} className="rounded-full px-3 py-1 text-[13px] text-white/70 ring-1 ring-white/20 hover:text-white hover:ring-white/50">
          {playing ? T.pause : T.play}
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {([
          [a, T.learned, pa, true],
          [b, T.uniform, pb, false],
        ] as const).map(([ref, name, peak, mine]) => (
          <figure key={name} className={`rounded-xl p-2 ring-1 ${mine ? "ring-[#ff7a45]/40" : "ring-white/10"}`}>
            <canvas ref={ref} aria-label={name} className="block h-[160px] w-full sm:h-[250px] lg:h-[300px]" />
            <figcaption className="mt-2 px-1">
              <span className="block text-[12.5px] leading-tight text-white/65">{name}</span>
              <span className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-[20px] tabular-nums sm:text-[24px]">{peak.toFixed(2)}</span>
                <span className="text-[11.5px] text-white/45">{T.peak}</span>
                {mine && diff !== null && <span className={`ml-auto font-mono text-[14px] ${diff < 0 ? "text-[#7fd49b]" : "text-[#ff8a6b]"}`}>{diff < 0 ? "−" : "+"}{Math.abs(diff)}%</span>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-3 font-mono text-[13px] text-white/80" aria-live="polite">{tally.n > 0 ? T.tally(tally.lower, tally.n) : "…"}</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-white/50">{T.note}</p>
    </div>
  );
}
