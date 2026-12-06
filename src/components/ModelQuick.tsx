"use client";

import { useMemo, useState } from "react";
import { TOOL } from "@/content/model-site";
import { simulate } from "@/lib/taskmodel/model";
import { PRESETS } from "@/lib/taskmodel/presets";
import { pathFor, type Locale } from "@/lib/site";

const one = (x: number) => x.toFixed(1);
const pct = (x: number) => `${Math.round(x * 100)}%`;

const Q = {
  en: { pick: "Pick a job", crew: "People", open: "Open the full model", note: "Starting values, not yet your records." },
  ja: { pick: "作業を選ぶ", crew: "人数", open: "モデルをすべて使う", note: "初期値による計算です（お客様の記録はまだ反映していません）。" },
};

/** The model on the home page: one tap on a job, the answer at once (Samuel, 30 Nov 2026: usable in one second). */
export function ModelQuick({ lang }: { lang: Locale }) {
  const L = TOOL[lang];
  const q = Q[lang === "ja" ? "ja" : "en"];
  const ja = lang === "ja";
  const [i, setI] = useState(0);
  const [crew, setCrew] = useState(PRESETS[0].job.crew);
  const res = useMemo(() => simulate({ ...PRESETS[i].job, crew }, { seed: 1, runs: 3000 }), [i, crew]);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-10">
      <div>
        <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-mute">{q.pick}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((p, k) => (
            <button
              key={p.en}
              type="button"
              aria-pressed={i === k}
              onClick={() => {
                setI(k);
                setCrew(p.job.crew);
              }}
              className={`rounded-full border px-3.5 py-2 text-[14.5px] font-semibold transition ${i === k ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:border-navy"}`}
            >
              {ja ? p.ja : p.en}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="text-[14px] text-mute">{q.crew}</span>
          <button type="button" aria-label="-" onClick={() => setCrew((c) => Math.max(1, c - 1))} className="grid size-9 place-items-center rounded-full border border-line text-[18px] font-semibold text-navy hover:border-navy">−</button>
          <span className="w-8 text-center text-[17px] font-semibold text-navy" data-testid="quick-crew">{crew}</span>
          <button type="button" aria-label="+" onClick={() => setCrew((c) => Math.min(20, c + 1))} className="grid size-9 place-items-center rounded-full border border-line text-[18px] font-semibold text-navy hover:border-navy">+</button>
        </div>
        <p className="mt-3 text-[12.5px] text-mute">{q.note}</p>
      </div>
      <div className="rounded-xl bg-navy p-5 text-white sm:p-6" aria-live="polite">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-display text-[40px] leading-none" data-testid="quick-p50">{one(res.days.p50)}</p>
            <p className="mt-1.5 text-[13px] text-white/70">{L.days} · {L.p50}</p>
          </div>
          <div>
            <p className="font-display text-[40px] leading-none text-amber">{one(res.days.p80)}</p>
            <p className="mt-1.5 text-[13px] text-white/70">{L.days} · {L.p80}</p>
          </div>
        </div>
        <p className="mt-4 text-[14px] leading-relaxed text-white/85">
          <span className="font-semibold text-amber">{L.table} {one(res.table.days)} {L.days}.</span> {ja ? `${pct(res.table.exceed)}${L.tableExceed}` : `${pct(res.table.exceed)} ${L.tableExceed}`}
        </p>
        <a href={pathFor(lang, "/model")} className="mt-4 inline-block text-[14.5px] font-semibold text-white underline underline-offset-4 hover:text-amber">
          {q.open} →
        </a>
      </div>
    </div>
  );
}
