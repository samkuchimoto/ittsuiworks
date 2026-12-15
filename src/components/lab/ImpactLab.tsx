"use client";

import { useState } from "react";
import data from "@/lib/lab/l1-materials.json";
import { randomImpacts, simulate, type Material, type Model } from "@/lib/lab/impact-engine";
import { IMPACT_LAB } from "@/content/impact-lab";
import type { Locale } from "@/lib/site";

type Range = { xc: number[]; v0: number[]; M: number[] };
const MODEL = data as unknown as Model & { materials: Record<string, Material>; heldout: Range };
const ORDER = ["learned_in_material", "exact_gradient_reference", "best_uniform", "uniform_same_budget"] as const;
type Key = (typeof ORDER)[number];
const pct = (a: number, b: number) => `${a < b ? "−" : "+"}${Math.abs(Math.round((a / b - 1) * 100))}%`;

/**
 * "Check it yourself": 32 random impacts the pads never saw, from the frozen test's range, every pad, reproducible by
 * test number. (The interactive instrument moved to components/lab/Stage on 15 Dec 2026.)
 */
export function ImpactLab({ lang }: { lang: Locale }) {
  const T = IMPACT_LAB[lang];
  const ja = lang === "ja";
  const [testNo, setTestNo] = useState(1);
  const [check, setCheck] = useState<{ done: number; total: number; rows?: Record<Key, { mean: number; crushed: number }> } | null>(null);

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

  return (
    <div>
      <section aria-labelledby="check-title" className="rounded-2xl bg-[#121417] p-5 text-white sm:p-8">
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
