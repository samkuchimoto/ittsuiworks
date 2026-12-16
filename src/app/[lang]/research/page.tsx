import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Plate } from "@/components/Plate";
import { SystemMap } from "@/components/SystemMap";
import { ScoreCard } from "@/components/Board";
import { LivePad } from "@/components/lab/LivePad";
import { FIELD_STATUS } from "@/components/ResearchHome";
import { H2, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { FIELD_PLATES } from "@/content/imagery";
import { BOARD } from "@/content/board";
import { RESEARCH } from "@/content/research-site";
import { alternates } from "@/lib/seo";
import { hrefFor } from "@/lib/links";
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
 * Research (focus and demonstration, the founder, 15 Dec 2026): the question we work on now, running live in the
 * browser; how its answer moved, test by test, with the next one; then the other lines, the tools built from the work
 * and his mission paragraph, word for word. The internal framework stays off public pages.
 */
export default async function Research({ params }: PageProps<"/[lang]/research">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const R = RESEARCH[lang];
  const P = R.research;
  const path = ["l1", "l2", "l3", "l4"].map((id) => BOARD[lang].find((c) => c.id === id)!);
  return (
    <Shell lang={lang} t={t} current="/research">
      <Paper lang={lang} path="/research" label={P.label} title={P.title} intro={P.intro}>
        <div className="-mt-4">
          <LivePad lang={lang} />
        </div>

        <H2>{P.pathTitle}</H2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {path.map((c) => (
            <li key={c.id}>
              <ScoreCard c={c} lang={lang} />
            </li>
          ))}
          <li className="flex flex-col rounded-2xl border border-dashed border-[#121417]/30 p-5">
            <span className="flex items-baseline justify-between gap-3 font-mono text-[12px] text-[#121417]/55">
              <span className="font-semibold text-[#121417]">{P.next.name}</span>
              <span className="uppercase tracking-[0.14em] text-[#c8461b]">{P.next.date}</span>
            </span>
            <span className="mt-3 text-[14.5px] leading-snug text-[#121417]/65">{P.next.question}</span>
            <span className="mt-1.5 flex-1 text-[15px] font-semibold leading-snug">{P.next.answer}</span>
          </li>
        </ol>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
          <a href={pathFor(lang, "/lab")} className="underline underline-offset-2">
            {P.demos.find((d) => d.href === "/lab")!.label} →
          </a>
          <a href={pathFor(lang, "/results")} className="underline underline-offset-2">
            {R.home.all} →
          </a>
        </p>

        <H2>{P.otherTitle}</H2>
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {R.fields.map((f, i) => (
            <li key={f.name} className="grid gap-5 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:grid-cols-[0.8fr_1.2fr] sm:p-6">
              <Plate id={FIELD_PLATES[i]} lang={lang} short sizes="(min-width: 1024px) 18vw, (min-width: 640px) 36vw, 100vw" imgClassName="aspect-[4/3] w-full rounded-xl object-cover" />
              <div className="flex flex-col">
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
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-14">
          <SystemMap lang={lang} tracks={false} />
        </div>

        <H2>{P.demosTitle}</H2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {P.demos.map((d) => (
            <li key={d.href}>
              <a href={hrefFor(lang, d.href)} className="group flex h-full flex-col rounded-2xl bg-[#121417] p-6 text-white transition hover:-translate-y-0.5 hover:bg-black">
                <span className="font-display text-[24px] leading-tight">{d.label}</span>
                <span className="mt-2 flex-1 text-[15px] leading-relaxed text-white/70">{d.text}</span>
                <span className="mt-4 text-[#ff7a45] transition group-hover:translate-x-1">→</span>
              </a>
            </li>
          ))}
        </ul>

        <H2>{P.missionTitle}</H2>
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
          <div>
            <p className="max-w-[46rem] text-[17px] leading-relaxed text-[#121417]/80 [word-break:auto-phrase]">{P.mission}</p>
            <p className="mt-4 max-w-[46rem] text-[15px] leading-relaxed text-[#121417]/65">{R.home.pursue}</p>
            <p className="mt-6 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#121417]/50">{P.rulesTitle}</p>
            <ul className="mt-2 max-w-[46rem] space-y-1.5 text-[15px] leading-relaxed text-[#121417]/75">
              {P.rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <Plate id="optics" lang={lang} sizes="(min-width: 1024px) 30vw, 100vw" imgClassName="aspect-[3/2] w-full rounded-2xl object-cover" />
        </div>
      </Paper>
    </Shell>
  );
}
