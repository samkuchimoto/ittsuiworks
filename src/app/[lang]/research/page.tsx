import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { FIELD_STATUS } from "@/components/ResearchHome";
import { H2, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { RESEARCH } from "@/content/research-site";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/research">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const R = RESEARCH[lang].research;
  return {
    title: R.metaTitle,
    description: R.metaDescription,
    alternates: alternates(lang, "/research"),
    openGraph: { type: "website", siteName: "Ittsui Works", title: R.metaTitle, description: R.metaDescription, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * Research (the founder's directive, 8 Dec 2026, CLAUDE.md): his mission paragraph, his five levels with Level 5 marked
 * as the ambition, then where each field stands, the demonstrations and how results are kept.
 */
export default async function Research({ params }: PageProps<"/[lang]/research">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const R = RESEARCH[lang];
  const P = R.research;
  return (
    <Shell lang={lang} t={t} current="/research">
      <Paper lang={lang} path="/research" label={P.label} title={P.title} intro={P.intro}>
        <section id="levels" aria-labelledby="levels-title" className="scroll-mt-20">
          <h2 id="levels-title" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
            {P.levelsTitle}
          </h2>
          <ol className="mt-4 flex flex-col-reverse gap-2">
            {P.levels.map((text, i) => {
              const top = i === P.levels.length - 1;
              return (
                <li
                  key={text}
                  className={`grid gap-1 rounded-2xl px-5 py-4 sm:grid-cols-[7rem_1fr_auto] sm:items-baseline sm:gap-4 ${top ? "bg-[#121417] text-white" : "bg-white ring-1 ring-[#121417]/10"}`}
                >
                  <span className={`font-mono text-[13px] ${top ? "text-white/60" : "text-[#121417]/50"}`}>
                    {P.level} {i + 1}
                  </span>
                  <span className={`text-[15.5px] leading-relaxed [word-break:auto-phrase] ${top ? "font-semibold" : "text-[#121417]/75"}`}>{text}</span>
                  {top && <span className="self-start justify-self-start rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-semibold text-[#ffb08a]">{P.ours}</span>}
                </li>
              );
            })}
          </ol>
          <p className="mt-3 max-w-[46rem] text-[14.5px] leading-relaxed text-[#121417]/65">{R.home.pursue}</p>
        </section>

        <H2>{P.fieldsTitle}</H2>
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {R.fields.map((f) => (
            <li key={f.name} className="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-[#121417]/10 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-[22px] leading-tight [word-break:auto-phrase] sm:text-[26px]">{f.name}</h3>
                <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${FIELD_STATUS[f.status]}`}>{R.status[f.status]}</span>
              </div>
              <p className="mt-4 flex-1 text-[15.5px] leading-relaxed text-[#121417]/75">{f.now}</p>
              {f.links.length > 0 && (
                <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold">
                  {f.links.map((l) => (
                    <a key={l.href} href={pathFor(lang, l.href)} className="underline underline-offset-2">
                      {l.label} →
                    </a>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>

        <H2>{P.demosTitle}</H2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {P.demos.map((d) => (
            <li key={d.href}>
              <a href={pathFor(lang, d.href)} className="group flex h-full flex-col rounded-2xl bg-[#121417] p-6 text-white transition hover:-translate-y-0.5 hover:bg-black">
                <span className="font-display text-[24px] leading-tight">{d.label}</span>
                <span className="mt-2 flex-1 text-[15px] leading-relaxed text-white/70">{d.text}</span>
                <span className="mt-4 text-[#ff7a45] transition group-hover:translate-x-1">→</span>
              </a>
            </li>
          ))}
        </ul>

        <H2>{P.rulesTitle}</H2>
        <ul className="mt-4 max-w-[46rem] space-y-2 text-[15.5px] leading-relaxed text-[#121417]/80">
          {P.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-6 text-[15px] font-semibold">
          <a href={pathFor(lang, "/results")} className="underline underline-offset-2">
            {R.home.primary} →
          </a>
        </p>
      </Paper>
    </Shell>
  );
}
