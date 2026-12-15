"use client";

import { useState } from "react";
import { CODE, DEV, type Lang, type Recipe } from "@/content/dev-site";
import type { Locale } from "@/lib/site";

type Client = {
  record: { list(f: object): Promise<{ title: string }[]>; verify(id: string): Promise<{ same: boolean; computed: string }> };
  contact: { evaluate(s: object): Promise<{ results: { pass: boolean; verdict: string }[] }> };
  impact: { strike(i: object): Promise<{ results: { peak: Record<string, number>; learned_vs_best_uniform: number }[] }> };
};

/** What each recipe's console.log prints, run with the served SDK itself. */
const RUN: Record<Recipe, (it: Client) => Promise<unknown>> = {
  failed: async (it) => (await it.record.list({ kind: "test", status: "failed" })).map((t) => t.title),
  verify: async (it) => {
    const c = await it.record.verify("v1-folds");
    return [c.same, c.computed];
  },
  contact: async (it) => {
    const { results } = await it.contact.evaluate({ mode: "clamping", robot_mass_kg: 12, speed_mm_s: 100, latency_ms: 40, force_limit_N: 125 });
    return [results[0].pass, results[0].verdict];
  },
  impact: async (it) => {
    const { results } = await it.impact.strike({ xc: 1.8, v0: 0.9, M: 14 });
    return [results[0].peak, results[0].learned_vs_best_uniform];
  },
};

/** The developers page's live console (15 Dec 2026): code in three languages, run for real from the browser. */
export function Console({ lang }: { lang: Locale }) {
  const D = DEV[lang];
  const [recipe, setRecipe] = useState<Recipe>("failed");
  const [code, setCode] = useState<Lang>("ts");
  const [out, setOut] = useState<{ text: string; ms: number; error: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const run = async () => {
    setBusy(true);
    setOut(null);
    const t0 = performance.now();
    try {
      const mod = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `${window.location.origin}/sdk/ittsui.mjs`)) as { Ittsui: new (o: object) => Client };
      const it = new mod.Ittsui({ base: window.location.origin });
      const v = await RUN[recipe](it);
      const text = JSON.stringify(v, null, 2);
      setOut({ text: text.length > 1600 ? `${text.slice(0, 1600)}\n…` : text, ms: Math.round(performance.now() - t0), error: false });
    } catch (e) {
      setOut({ text: String((e as Error)?.message ?? e), ms: Math.round(performance.now() - t0), error: true });
    }
    setBusy(false);
  };

  return (
    <div className="overflow-hidden rounded-2xl bg-[#121417] text-white ring-1 ring-white/10">
      <div className="flex flex-wrap gap-1.5 border-b border-white/10 p-3">
        {(Object.keys(D.recipes) as Recipe[]).map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={recipe === r}
            onClick={() => {
              setRecipe(r);
              setOut(null);
            }}
            className={`rounded-full px-3 py-1.5 text-[13px] transition ${recipe === r ? "bg-white text-[#121417]" : "text-white/70 ring-1 ring-white/15 hover:text-white"}`}
          >
            {D.recipes[r]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="min-w-0 border-white/10 lg:border-r">
          <div className="flex items-center gap-4 border-b border-white/10 px-4 font-mono text-[12.5px]">
            {(Object.keys(D.langs) as Lang[]).map((l) => (
              <button key={l} type="button" aria-pressed={code === l} onClick={() => setCode(l)} className={`border-b-2 py-2.5 ${code === l ? "border-[#c8461b] text-white" : "border-transparent text-white/50 hover:text-white/80"}`}>
                {D.langs[l]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(CODE[recipe][code]);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="ml-auto py-2.5 text-white/50 hover:text-white"
            >
              {copied ? D.copied : D.copy}
            </button>
          </div>
          <pre className="min-h-[220px] overflow-x-auto p-4 font-mono text-[13px] leading-[1.65] text-[#e8e6df]">
            <code>{CODE[recipe][code]}</code>
          </pre>
        </div>
        <div className="flex min-w-0 flex-col border-t border-white/10 lg:border-t-0">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-white/45">{D.output}</span>
            <button type="button" onClick={run} disabled={busy} className="rounded-full bg-[#c8461b] px-4 py-1.5 text-[13.5px] font-semibold text-white disabled:opacity-60">
              {busy ? D.running : `▶ ${D.run}`}
            </button>
          </div>
          <pre aria-live="polite" className={`max-h-[340px] min-h-[180px] flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-[1.6] ${out?.error ? "text-[#ff8a6b]" : "text-[#9fd6ae]"}`}>
            {out ? out.text : <span className="text-white/35">{D.runNote}</span>}
          </pre>
          {out && <p className="border-t border-white/10 px-4 py-2 font-mono text-[12px] text-white/50">{D.ms(out.ms)}</p>}
        </div>
      </div>
    </div>
  );
}
