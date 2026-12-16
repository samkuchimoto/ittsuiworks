"use client";

import { useMemo, useState } from "react";
import { EXAMPLES, closedForm, maxSpeed, simulate } from "@/lib/contact/engine";
import { TEST } from "@/content/test-site";
import { TEST_JA } from "@/content/test-site-ja";

const BASE = EXAMPLES[1];

/**
 * The simple layer of Ittsui Test (15 Dec 2026): example B with two sliders, speed and reaction time. The same engine
 * as the full tool; the usual closed-form estimate is shown beside it so the gap is visible at once.
 */
export function SimpleContact({ lang = "en" }: { lang?: "en" | "ja" }) {
  const S = (lang === "ja" ? TEST_JA : TEST).simple;
  const [speed, setSpeed] = useState(100);
  const [react, setReact] = useState(BASE.latency_ms);
  const r = useMemo(() => {
    const i = { ...BASE, speed_mm_s: speed, latency_ms: react };
    const peak = simulate(i).run.peak_force_N;
    const cf = closedForm(i);
    const ok = peak <= i.force_limit_N && (i.pressure_limit_N_cm2 <= 0 || peak / i.contact_area_cm2 <= i.pressure_limit_N_cm2);
    return { peak, usual: cf.peak_force_N, ok, fastest: maxSpeed(i).mm_s, usualFastest: cf.max_speed_mm_s };
  }, [speed, react]);
  const scale = Math.max(300, r.peak * 1.1, r.usual * 1.1);
  const at = (f: number) => `${Math.min(100, (f / scale) * 100)}%`;
  const press = Math.min(1, r.peak / scale);
  const stamp = `${speed}-${react}`;

  return (
    <section aria-labelledby="simple-title" className="grid gap-6 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
      <div>
        <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">{S.label}</p>
        <h2 id="simple-title" className="font-display mt-2 text-[26px] leading-tight sm:text-[32px]">{S.heading}</h2>
        <svg key={stamp} viewBox="0 0 320 210" className="mt-5 w-full max-w-[420px]" role="img" aria-label={S.heading}>
          {/* table */}
          <rect x="10" y="176" width="300" height="10" rx="2" fill="#121417" fillOpacity="0.18" />
          {/* hand, side view */}
          <path d="M70 176 C70 160 82 152 100 152 L238 154 C252 154 262 160 262 168 C262 174 256 176 250 176 Z" fill="#f6dccf" stroke="#c8461b" strokeWidth="1.5" />
          <path d="M120 154 C122 148 130 146 136 150" fill="none" stroke="#c8461b" strokeWidth="1.2" strokeOpacity="0.6" />
          {/* robot arm and tool, descending then pressing */}
          <g>
            <animateTransform attributeName="transform" type="translate" values={`0 -70; 0 0; 0 ${(press * 9).toFixed(1)}`} keyTimes="0; 0.7; 1" dur="1.1s" fill="freeze" />
            <rect x="152" y="-40" width="16" height="140" fill="#121417" fillOpacity="0.75" />
            <rect x="126" y="96" width="68" height="34" rx="6" fill="#121417" />
            <rect x="134" y="130" width="52" height="22" rx="3" fill="#121417" fillOpacity="0.85" />
          </g>
          {/* speed arrow */}
          <g stroke="#121417" strokeOpacity="0.5" strokeWidth="2" fill="none">
            <line x1="214" y1="70" x2="214" y2={70 + 10 + speed / 8} />
            <path d={`M208 ${70 + 4 + speed / 8} L214 ${70 + 12 + speed / 8} L220 ${70 + 4 + speed / 8}`} />
          </g>
          {/* force burst at the contact */}
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1" keyTimes="0;0.7;1" dur="1.1s" fill="freeze" />
            {[-1, 0, 1].map((k) => (
              <line key={k} x1={160 + k * 18} y1="160" x2={160 + k * 18 * (1 + press)} y2={164 + 10 * press} stroke={r.ok ? "#1e6b3a" : "#c8461b"} strokeWidth={2 + 3 * press} strokeLinecap="round" />
            ))}
          </g>
        </svg>
        <p className="mt-3 max-w-[30rem] text-[14.5px] leading-relaxed text-[#121417]/70">{S.why}</p>
      </div>

      <div className="flex flex-col justify-center">
        {(
          [
            [S.speed, speed, 20, 400, 5, setSpeed, "mm/s"],
            [S.react, react, 0, 150, 5, setReact, "ms"],
          ] as const
        ).map(([label, v, lo, hi, step, set, unit]) => (
          <label key={label} className="mt-4 block first:mt-0">
            <span className="flex items-baseline justify-between text-[15px]">
              <span>{label}</span>
              <span className="font-mono text-[17px]">
                {v} <span className="text-[13px] text-[#121417]/55">{unit}</span>
              </span>
            </span>
            <input type="range" min={lo} max={hi} step={step} value={v} onChange={(e) => set(+e.target.value)} className="mt-2 w-full accent-[#c8461b]" />
          </label>
        ))}

        <div className="mt-8">
          <p className="flex flex-wrap items-baseline justify-between gap-3">
            <span className="text-[15px] text-[#121417]/70">{S.force}</span>
            <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${r.ok ? "bg-[#e6f4ea] text-[#1e6b3a]" : "bg-[#fde8e4] text-[#9b2c17]"}`}>{r.ok ? S.inside : S.over}</span>
          </p>
          <p className="font-display mt-1 text-[56px] leading-none tabular-nums tracking-[-0.02em]">
            {Math.round(r.peak)} <span className="text-[24px] text-[#121417]/50">N</span>
          </p>
          <div className="relative mt-5 h-4 rounded-full bg-[#121417]/[0.07]">
            <div className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${r.ok ? "bg-[#1e6b3a]" : "bg-[#c8461b]"}`} style={{ width: at(r.peak) }} />
            <div className="absolute -inset-y-2 w-[2px] bg-[#121417]" style={{ left: at(BASE.force_limit_N) }} />
            <div className="absolute -inset-y-1 w-[2px] bg-[#121417]/35" style={{ left: at(r.usual) }} />
          </div>
          <div className="relative mt-2 h-10 text-[12.5px]">
            <span className="absolute -translate-x-1/2 whitespace-nowrap font-semibold" style={{ left: at(BASE.force_limit_N) }}>
              {S.limit}: {BASE.force_limit_N} N
            </span>
            <span className="absolute top-5 -translate-x-1/2 whitespace-nowrap text-[#121417]/55" style={{ left: at(r.usual) }}>
              {S.usual}: {Math.round(r.usual)} N
            </span>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-[#121417] p-4 text-white">
          <p className="text-[13.5px] text-white/65">{S.fastest}</p>
          <p className="font-display mt-1 text-[34px] leading-none tabular-nums">
            {Math.round(r.fastest)} <span className="text-[17px] text-white/55">mm/s</span>
          </p>
          <p className="mt-2 text-[13.5px] text-white/65">{S.usualSays(String(Math.round(r.usualFastest)))}</p>
        </div>
        <p className="mt-3 text-[12.5px] text-[#121417]/55">
          {S.note}{" "}
          <a href="#tool" className="font-semibold text-[#121417] underline underline-offset-2">
            {S.full} ↓
          </a>
        </p>
      </div>
    </section>
  );
}
