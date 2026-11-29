import type { ReactNode } from "react";
import { PhaseNotice } from "./JpNotice";

/** The navy "what happens next" panel beside each Japan form (same look as /post-project). */
export function SideSteps({ title, steps, children }: { title: string; steps: readonly string[]; children?: ReactNode }) {
  return (
    <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
      <div className="rounded-2xl bg-navy p-8 text-white">
        <p className="font-display text-[24px] leading-tight">{title}</p>
        <ol className="mt-6 space-y-4">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3 text-[15.5px] leading-relaxed">
              <span className="font-display grid size-8 shrink-0 place-items-center rounded-full bg-orange text-[16px]">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
      <PhaseNotice link={false} />
      <a href="/ja/process" className="flex items-center justify-between rounded-2xl bg-white px-6 py-4 text-[15px] font-semibold text-navy ring-1 ring-navy/15 hover:ring-navy">
        取引の流れと条件（回答の目安・書類・お支払い）
        <span aria-hidden="true">→</span>
      </a>
      {children}
    </aside>
  );
}
