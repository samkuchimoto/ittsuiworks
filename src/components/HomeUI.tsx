import type { ReactNode } from "react";
import type { Figure } from "@/content/home-ui";
import { ArrowIcon, CheckIcon } from "./Icons";

/**
 * The problem under the hero (Samuel, 3 Dec 2026: "this don't close deal... the problem is building physical AI and
 * any manual work... one problem is to get people to get the work done"). Hitachi, NVIDIA, Schneider Electric and
 * Digital Realty show no prices on their first screen: the challenge, then one action. Prices stay on /deal.
 */
export function ProblemCard({ title, text, cta, href, children }: { title: string; text: string; cta: string; href: string; children?: ReactNode }) {
  return (
    <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-8 lg:-mt-24">
      <div className="flex flex-col gap-6 rounded-2xl bg-white px-6 py-7 shadow-[0_40px_80px_-40px_rgb(15_39_71/0.55)] ring-1 ring-navy/10 sm:px-9 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div>
          <p className="font-display text-[27px] leading-[1.15] text-navy [word-break:auto-phrase] sm:text-[34px] lg:text-[40px]">{title}</p>
          <p className="mt-3 max-w-[48rem] text-[16px] leading-relaxed text-ink/80 [word-break:auto-phrase] sm:text-[17px]">{text}</p>
        </div>
        <a
          href={href}
          className="group inline-flex shrink-0 items-center justify-between gap-4 self-start rounded-lg bg-orange px-6 py-4 text-[16.5px] font-semibold text-white shadow-[0_14px_32px_-14px_rgb(200_70_27/0.85)] transition hover:bg-orange-deep lg:self-center"
        >
          {cta}
          <ArrowIcon className="size-4 transition group-hover:translate-x-0.5" />
        </a>
      </div>
      {children}
    </div>
  );
}

/**
 * Key figures under the hero (masouken.com): three numbers in a white card that overlaps the photo, each with a
 * numbered note underneath, so no figure stands without its condition.
 */
export function KeyFigures({ items, notes, children }: { items: readonly Figure[]; notes: readonly string[]; children?: ReactNode }) {
  return (
    <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-8 lg:-mt-24">
      <dl className="grid overflow-hidden rounded-2xl bg-white shadow-[0_40px_80px_-40px_rgb(15_39_71/0.55)] ring-1 ring-navy/10 sm:grid-cols-3">
        {items.map((f, i) => (
          <div key={f.label} className={`flex flex-col items-center px-5 py-6 text-center sm:py-8 ${i > 0 ? "border-t border-line sm:border-l sm:border-t-0" : ""}`}>
            <dt className="font-display text-[17px] text-navy/85 sm:text-[19px]">{f.label}</dt>
            <dd className="font-display mt-2 flex items-baseline justify-center gap-1 text-navy">
              {f.pre && <span className="text-[19px] sm:text-[22px]">{f.pre}</span>}
              <span className="text-[52px] leading-none tracking-[-0.01em] sm:text-[60px] lg:text-[72px]">{f.value}</span>
              {f.unit && <span className="text-[20px] sm:text-[24px]">{f.unit}</span>}
              <span className="ml-0.5 self-start pt-1 font-sans text-[12px] font-semibold text-mute">{f.note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <ul className="mt-3 space-y-1 px-1 text-[12.5px] leading-relaxed text-mute">
        {notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      {children}
    </div>
  );
}

/** The checked facts, in one quiet row under the figures. */
export function FactsRow({ facts }: { facts: readonly string[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-2 px-1">
      {facts.map((fact) => (
        <li key={fact} className="flex items-center gap-2 text-[14.5px] font-semibold text-navy">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-sky text-navy">
            <CheckIcon className="size-3" />
          </span>
          {fact}
        </li>
      ))}
    </ul>
  );
}

const TOOL_ICONS: Record<string, ReactNode> = {
  hire: (
    <>
      <path d="M4.5 15.5a7.5 7.5 0 0 1 15 0" />
      <path d="M2.5 15.5h19v2a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5Z" />
      <path d="M10 15.5V8.2M14 15.5V8.2" />
    </>
  ),
  project: (
    <>
      <rect x="5" y="4.5" width="14" height="16" rx="2" />
      <path d="M9 4.5V3h6v1.5" />
      <path d="M8.5 10h7M8.5 13.5h7M8.5 17h4" />
    </>
  ),
  deal: (
    <>
      <path d="M3.5 12.5 11 5h8v8l-7.5 7.5a1.5 1.5 0 0 1-2 0l-6-6a1.5 1.5 0 0 1 0-2Z" />
      <circle cx="15.5" cy="8.5" r="1.4" />
    </>
  ),
  human: (
    <>
      <path d="M4 16a8 8 0 1 1 16 0" />
      <path d="m12 16 4-5" />
      <circle cx="12" cy="16" r="1.3" />
      <path d="M4 19.5h16" />
    </>
  ),
};

/** Four task shortcuts in one strip (toyota.com, Shopping tools): an icon, a verb and one line each. */
export function ToolStrip({ tools, label }: { tools: readonly { icon: string; label: string; sub: string; href: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="mt-6">
      <ul className="grid overflow-hidden rounded-2xl bg-mist ring-1 ring-navy/10 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((tool, i) => (
          <li key={tool.href} className={`border-line ${["", "border-t sm:border-l sm:border-t-0", "border-t lg:border-l lg:border-t-0", "border-t sm:border-l lg:border-t-0"][i] ?? "border-t"}`}>
            <a href={tool.href} className="group flex h-full items-center gap-4 px-6 py-5 transition hover:bg-white lg:flex-col lg:items-center lg:gap-3 lg:px-5 lg:py-7 lg:text-center">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-9 shrink-0 text-orange">
                {TOOL_ICONS[tool.icon]}
              </svg>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-[17px] font-bold text-navy lg:justify-center">
                  {tool.label}
                  <ArrowIcon className="size-4 transition group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block text-[13.5px] leading-snug text-mute">{tool.sub}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The fee flow (masouken.com, 流れ with 無料 badges): every step a business goes through, each with what it costs, so
 * the one paid step stands out. Steps read top to bottom (縦書き) on wide screens, as a list on phones.
 */
export function FeeFlow({ steps, title, intro, client }: { steps: readonly { title: string; fee: string; value: string }[]; title: string; intro: string; client: string }) {
  return (
    <div className="rounded-2xl bg-mist p-6 ring-1 ring-navy/10 sm:p-8 lg:p-10">
      <p className="font-display text-[24px] leading-snug text-navy sm:text-[28px]">{title}</p>
      <p className="mt-3 max-w-[44rem] text-[15.5px] leading-relaxed text-ink/80">{intro}</p>
      <ol className="mt-8 grid gap-3 lg:grid-cols-5 lg:gap-0">
        {steps.map((step, i) => {
          const paid = i === steps.length - 1;
          return (
            <li key={step.title} className="relative flex items-center gap-4 rounded-xl bg-white px-5 py-4 ring-1 ring-line lg:flex-col lg:justify-between lg:rounded-none lg:px-3 lg:py-7 lg:ring-0 lg:first:rounded-l-xl lg:last:rounded-r-xl lg:[&+li]:border-l lg:[&+li]:border-line">
              {i > 0 && <span aria-hidden="true" className="absolute -left-[8px] top-1/2 hidden size-4 -translate-y-1/2 rotate-45 border-r border-t border-line bg-white lg:block" />}
              <span className="font-display grid size-8 shrink-0 place-items-center rounded-full bg-sky text-[15px] text-navy lg:absolute lg:left-3 lg:top-3 lg:size-7 lg:text-[13px]">{i + 1}</span>
              <span className="flex-1 text-[16.5px] font-bold text-navy lg:min-h-[190px] lg:flex-none lg:pt-6 lg:text-[18px] lg:tracking-[0.12em] lg:[writing-mode:vertical-rl]">{step.title}</span>
              <span
                className={`grid size-[84px] shrink-0 place-items-center rounded-full text-center leading-tight lg:mt-6 lg:size-[92px] ${paid ? "bg-orange text-white shadow-[0_14px_30px_-12px_rgb(200_70_27/0.8)]" : "bg-navy text-white"}`}
              >
                <span>
                  <span className="block text-[11.5px] font-semibold opacity-85">{step.fee}</span>
                  <span className="block text-[20px] font-bold">{step.value}</span>
                </span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-5 inline-flex rounded-full bg-navy px-4 py-1.5 text-[14px] font-bold text-white">{client}</p>
    </div>
  );
}

/** When you pay (masouken.com/en fee table): one row per stage, one column per kind of client; the result row in orange. */
export function FeeTable({ title, cols, rows, note }: { title: string; cols: readonly string[]; rows: readonly { label: string; cells: readonly string[]; result?: boolean }[]; note: string }) {
  return (
    <div className="mt-12">
      <p className="font-display text-[26px] leading-tight text-navy sm:text-[30px]">{title}</p>
      <div className="mt-5 overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr>
              <td className="w-[26%] border-b border-line bg-sky px-5 py-4" />
              {cols.map((c) => (
                <th key={c} scope="col" className="border-b border-l border-line bg-navy px-5 py-4 text-center text-[15px] font-bold text-white">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="border-b border-line bg-sky px-5 py-4 text-[15px] font-bold text-navy last:border-b-0">
                  {row.label}
                </th>
                {row.cells.map((cell, i) => (
                  <td key={i} className={`border-b border-l border-line px-5 py-4 text-center text-[15px] leading-snug ${row.result ? "bg-orange/10 font-bold text-orange-deep" : "font-semibold text-navy"}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[14.5px] leading-relaxed text-mute">{note}</p>
    </div>
  );
}
