"use client";

import { useState } from "react";
import type { Status } from "@/content/ontology";
import { pathFor, type Locale } from "@/lib/site";

export type LineageNode = { id: string; name: string; question: string; score: string; status: Status; date: string | null };
export type LineageChain = { field: number; caption: string; nodes: LineageNode[] };

const TONE: Record<Status, string> = { met: "#1e6b3a", partial: "#b07a12", failed: "#9b2c17", next: "#c8461b", notrun: "#8a8f98", open: "#121417" };

/**
 * The home page's record as lineages (15 Dec 2026): each chain of tests in order, with its score, and a filter by field.
 * Every node opens the same object on /explore. Read from the same objects as /explore and /results.
 */
export function Lineage({ lang, fields, chains, all, none, open }: { lang: Locale; fields: string[]; chains: LineageChain[]; all: string; none: string; open: string }) {
  const [field, setField] = useState(-1);
  const on = (c: LineageChain) => field === -1 || c.field === field;
  return (
    <div>
      <div role="tablist" className="flex flex-wrap gap-2">
        {[all, ...fields].map((f, i) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={field === i - 1}
            onClick={() => setField(i - 1)}
            className={`rounded-full px-3.5 py-1.5 text-[13.5px] ring-1 transition ${field === i - 1 ? "bg-[#121417] text-white ring-[#121417]" : "bg-white ring-[#121417]/15 hover:ring-[#121417]/40"}`}
          >
            {f}
          </button>
        ))}
      </div>
      {field !== -1 && !chains.some((c) => c.field === field) && <p className="mt-5 text-[15px] text-[#121417]/60">{none}</p>}
      <ul className="mt-5 divide-y divide-[#121417]/10">
        {chains.map((c, k) => (
          <li key={k} className={`grid gap-3 py-4 transition sm:grid-cols-[10rem_1fr] sm:gap-5 ${on(c) ? "" : "opacity-25"} ${k > 0 && chains[k - 1].field === c.field ? "border-t-0" : ""}`}>
            <p className="pt-1 font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#121417]/50">{k > 0 && chains[k - 1].field === c.field ? "" : fields[c.field]}</p>
            <div className="min-w-0">
              <ol className="no-scrollbar -mx-1 flex items-stretch gap-1 overflow-x-auto px-1 pb-1">
                {c.nodes.map((n, i) => (
                  <li key={n.id} className="flex shrink-0 items-center gap-1">
                    {i > 0 && (
                      <span aria-hidden className="px-0.5 text-[#121417]/30">
                        →
                      </span>
                    )}
                    <a
                      href={pathFor(lang, `/explore?o=${n.id}`)}
                      title={`${n.question} · ${open}`}
                      tabIndex={on(c) ? 0 : -1}
                      className={`flex min-w-[5.5rem] flex-col rounded-lg px-3 py-2 transition hover:-translate-y-0.5 ${n.status === "next" || n.status === "notrun" ? "border border-dashed border-[#121417]/30 bg-transparent" : "bg-white ring-1 ring-[#121417]/12 hover:ring-[#121417]/40"}`}
                    >
                      <span className="flex items-baseline gap-2 font-mono text-[12.5px]">
                        <span className="font-semibold">{n.name}</span>
                        <span style={{ color: TONE[n.status] }} className="font-semibold">
                          {n.score}
                        </span>
                      </span>
                      {n.date && <span className="mt-0.5 font-mono text-[11px] text-[#121417]/45">{n.date}</span>}
                    </a>
                  </li>
                ))}
              </ol>
              <p className="mt-2 max-w-[54rem] text-[14px] leading-relaxed text-[#121417]/70">{c.caption}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
