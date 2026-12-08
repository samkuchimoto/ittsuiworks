import type { ReactNode } from "react";
import { LangSwitch } from "@/components/LangSwitch";
import type { Locale } from "@/lib/site";

/**
 * The paper page of the research pages (#FAFAF8 prose, graphite #121417 for data). An optional figure (a credited
 * photograph, components/Plate) sits beside the title on wide screens and under it on phones.
 */
export function Paper({ label, title, intro, children, lang = "en", path = "/", figure }: { label: string; title: string; intro?: string; children: ReactNode; lang?: Locale; path?: string; figure?: ReactNode }) {
  return (
    <div className="bg-[#FAFAF8] text-[#121417]">
      <section className="mx-auto max-w-[1280px] px-4 pb-10 pt-8 sm:px-8 lg:pb-14 lg:pt-12">
        <div className="flex justify-end">
          <LangSwitch lang={lang} path={path} label={lang === "ja" ? "言語" : "Language"} />
        </div>
        <div className={figure ? "grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-14" : ""}>
          <div className="mt-2 max-w-[860px]">
            <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">{label}</p>
            <h1 className="font-display mt-3 text-[40px] leading-[1.05] [word-break:auto-phrase] sm:text-[54px] lg:text-[64px]">{title}</h1>
            {intro && <p className="mt-5 max-w-[42rem] text-[17.5px] leading-relaxed text-[#121417]/75 [word-break:auto-phrase]">{intro}</p>}
          </div>
          {figure}
        </div>
      </section>
      <div className="mx-auto max-w-[1280px] px-4 pb-20 sm:px-8">{children}</div>
    </div>
  );
}

export function H2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mt-14 font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
      {children}
    </h2>
  );
}

/** A SHA-256 in full, breakable, selectable. */
export function Hash({ value }: { value: string }) {
  return <code className="break-all font-mono text-[12.5px] text-[#121417]/80 select-all">{value}</code>;
}
