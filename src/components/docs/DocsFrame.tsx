import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { DOCS, type DocSlug } from "@/content/docs-site";
import { hrefFor } from "@/lib/links";
import type { Locale } from "@/lib/site";

export const PRE = "overflow-x-auto rounded-xl bg-[#121417] p-4 font-mono text-[13px] leading-relaxed text-[#e8e6df]";
export const TONE: Record<string, string> = { met: "#1e6b3a", partial: "#b07a12", failed: "#9b2c17", next: "#c8461b", notrun: "#8a8f98", open: "#121417" };

/** Every docs page: the site's shell, the page head, and one row to move between the docs (16 Dec 2026). */
export function DocsFrame({ lang, slug, title, intro, children }: { lang: Locale; slug: DocSlug | null; title: string; intro?: string; children: ReactNode }) {
  const D = DOCS[lang];
  const path = slug ? `/docs/${slug}` : "/docs";
  const tabs: [DocSlug | null, string][] = [
    [null, lang === "ja" ? "始め方" : "Start"],
    ["api", D.pages.api.title],
    ["mcp", D.pages.mcp.title],
    ["sdk", D.pages.sdk.title],
    ["starter", D.pages.starter.title],
    ["updates", D.pages.updates.title],
    ["data", D.pages.data.title],
  ];
  return (
    <Shell lang={lang} t={getDictionary(lang)} current={path}>
      <Paper lang={lang} path={path} label={D.paper} title={title} intro={intro}>
        <nav aria-label={D.paper} className="no-scrollbar -mt-4 mb-10 flex gap-1 overflow-x-auto border-b border-[#121417]/10">
          {tabs.map(([s, label]) => (
            <a
              key={label}
              href={hrefFor(lang, s ? `/docs/${s}` : "/docs")}
              aria-current={s === slug ? "page" : undefined}
              className="flex h-[42px] shrink-0 items-center whitespace-nowrap px-3 text-[14px] text-[#121417]/60 hover:text-[#121417] aria-[current=page]:font-semibold aria-[current=page]:text-[#121417] aria-[current=page]:shadow-[inset_0_-2px_0_#c8461b]"
            >
              {label}
            </a>
          ))}
        </nav>
        {children}
      </Paper>
    </Shell>
  );
}

export function More({ href, children, lang }: { href: string; children: ReactNode; lang: Locale }) {
  return (
    <a href={hrefFor(lang, href)} className="font-semibold underline decoration-[#c8461b] decoration-2 underline-offset-4">
      {children} →
    </a>
  );
}
