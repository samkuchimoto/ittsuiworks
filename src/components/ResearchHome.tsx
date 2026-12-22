import type { Dict } from "@/content";
import { Footer } from "@/components/Footer";
import { ResearchBar } from "@/components/Header";
import { HeroFilm } from "@/components/HeroFilm";
import { Lineage, type LineageChain } from "@/components/Lineage";
import { Plate } from "@/components/Plate";
import { FIELD_PLATES } from "@/content/imagery";
import { HOME_UX, MAP } from "@/content/map-site";
import { ontology } from "@/content/ontology";
import { RESEARCH } from "@/content/research-site";
import { jpSiteOn } from "@/lib/jp/flags";
import { jpFooterLinks } from "@/lib/jp/page";
import { hrefFor } from "@/lib/links";
import { BRAND, EMAIL, SITE_URL, pathFor, type Locale } from "@/lib/site";

/**
 * The home page in both languages (the founder's directives, 8 Dec 2026): his mission word for word, the ambition
 * beside only what has been verified, with dates and where it was tested, then the four fields and where each stands.
 * No level labels or religious references on public pages. Imagery (8 Dec 2026): photographs by others, each credited
 * and marked not ours (components/Plate); the founder's Tokyo photos are on /archive.
 * The layout (16 Dec 2026, the site's own colours kept on 17 Dec): the mission in large type over our own simulation film, the
 * instruments as large rows, then ambition and verified results apart, the fields as image tiles, two ways in.
 */
export const FIELD_STATUS: Record<string, string> = {
  open: "bg-[#f1f1ee] text-[#55585e]",
  simulation: "bg-[#fff4e0] text-[#8a5a00]",
  failed: "bg-[#fde8e4] text-[#9b2c17]",
};

/** Each chain of tests in the order they ran, by field (the index in RESEARCH.fields). Engineering has none yet. */
const CHAINS: { field: number; key: "learn" | "robot" | "contact" | "dk" | "task"; ids: string[] }[] = [
  { field: 0, key: "learn", ids: ["l1", "l2", "l3", "l4", "l5"] },
  { field: 1, key: "robot", ids: ["day0", "r1", "r2", "t1", "hw"] },
  { field: 1, key: "contact", ids: ["v1"] },
  { field: 2, key: "dk", ids: ["dk1", "dk2", "dk3", "dk4"] },
  { field: 2, key: "task", ids: ["task"] },
];

function chains(lang: Locale): LineageChain[] {
  const { objs, ui } = ontology(lang);
  const H = RESEARCH[lang].home;
  return CHAINS.map((c) => ({
    field: c.field,
    caption: H.lineage[c.key],
    nodes: c.ids.map((id) => {
      const o = objs.find((x) => x.id === id)!;
      const [name, ...rest] = o.title.split(" · ");
      const met = o.dots ? o.dots.filter(Boolean).length : null;
      return {
        id,
        name: rest.length ? name : o.title,
        question: rest.length ? rest.join(" · ") : o.title,
        score: met !== null ? `${met}/${o.dots!.length}` : ui.status[o.status ?? "open"],
        status: o.status ?? "open",
        date: o.props.find(([k]) => k === (lang === "ja" ? "日付" : "Date"))?.[1] ?? null,
      };
    }),
  }));
}

export function ResearchHome({ t, lang }: { t: Dict; lang: Locale }) {
  const R = RESEARCH[lang];
  const H = R.home;
  const U = HOME_UX[lang];
  const M = MAP[lang];
  const at = (path: string) => pathFor(lang, path);
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND,
    alternateName: "一対ワークス",
    url: lang === "ja" ? `${SITE_URL}/ja` : SITE_URL,
    logo: `${SITE_URL}/apple-icon.png`,
    email: EMAIL,
    description: H.mission,
    parentOrganization: { "@type": "Organization", name: "Kuchimoto LLC" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <ResearchBar lang={lang} t={t.header} groups={R.groups} current="/" path="/" />
      <main id="top" className="bg-[#FAFAF8] text-[#121417]">
        {/* The opening: the mission, two ways on, our own film. */}
        <section aria-labelledby="hero-title" className="flex min-h-[calc(100svh-64px)] flex-col">
          <div className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-14 sm:px-8 lg:pb-14 lg:pt-20">
            <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#121417]/55">{H.kicker}</p>
            <h1 id="hero-title" className={`font-display mt-5 max-w-[1180px] [word-break:auto-phrase] ${lang === "ja" ? "text-[30px] leading-[1.3] sm:text-[42px] lg:text-[54px]" : "text-[36px] leading-[1.04] tracking-[-0.02em] sm:text-[52px] lg:text-[68px]"}`}>
              {H.mission}
            </h1>
            <p className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[17px] font-medium sm:text-[18px]">
              <a href={at("/results")} className="group inline-flex items-center gap-2 text-[#121417]">
                <span aria-hidden className="text-[#c8461b]">↳</span>
                <span className="underline decoration-[#121417]/30 underline-offset-[6px] transition group-hover:decoration-[#121417]">{H.primary}</span>
              </a>
              <a href={at("/research")} className="group inline-flex items-center gap-2 text-[#121417]/75">
                <span aria-hidden className="text-[#121417]/35">↳</span>
                <span className="underline decoration-[#121417]/20 underline-offset-[6px] transition group-hover:text-[#121417] group-hover:decoration-[#121417]">{H.secondary}</span>
              </a>
            </p>
          </div>
          <figure className="mx-auto mt-auto w-full max-w-[1440px] px-4 pb-10 sm:px-8 lg:pb-14">
            <HeroFilm src="/hdph/day0-side-by-side.mp4" poster="/media/sim-day0-poster.webp" label={U.film.caption} pause={U.film.label} play={U.film.play} />
            <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[12px] leading-snug text-[#121417]/55">
              <span className="max-w-[900px] [word-break:auto-phrase]">{U.film.caption}</span>
              <a href={at("/notes/00-day0-audit")} className="whitespace-nowrap text-[#121417]/75 underline underline-offset-2 hover:text-[#121417]">
                {U.film.more} →
              </a>
            </figcaption>
          </figure>
        </section>

        {/* The instruments, one large row each. */}
        <section aria-labelledby="rows-title" className="border-t border-[#121417]/10">
          <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-16 sm:px-8 lg:pb-24 lg:pt-24">
            <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#121417]/55">{U.rowsLabel}</p>
            <h2 id="rows-title" className="font-display mt-3 text-[32px] leading-tight [word-break:auto-phrase] sm:text-[44px]">
              {U.rowsTitle}
            </h2>
            <ul className="mt-10 border-b border-[#121417]/15">
              {U.rows.map((r) => (
                <li key={r.href} className="border-t border-[#121417]/15">
                  <a href={hrefFor(lang, r.href)} className="group grid gap-x-8 gap-y-2 py-7 sm:py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto] lg:items-center">
                    <span className="font-display flex items-center gap-3 text-[34px] leading-none sm:text-[48px] lg:text-[56px]">
                      <span aria-hidden className="text-[0.6em] text-[#121417]/30 transition group-hover:text-[#c8461b]">↳</span>
                      {r.name}
                    </span>
                    <span>
                      <span className="block text-[17px] leading-snug text-[#121417]/80 [word-break:auto-phrase] sm:text-[19px]">{r.line}</span>
                      <span className="mt-1.5 block font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#121417]/45">{r.tag}</span>
                    </span>
                    <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#121417]/70 transition group-hover:text-[#121417]">
                      {U.open} <span aria-hidden className="transition group-hover:translate-x-1">→</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Ambition and verified results, one above the other and never mixed. */}
        <section aria-label={`${H.ambitionLabel} / ${H.verifiedLabel}`} className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-8 lg:pt-24">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#121417]/55">{H.ambitionLabel}</p>
              <p className="font-display mt-4 text-[44px] leading-[1.02] tracking-[-0.01em] [word-break:auto-phrase] sm:text-[64px] lg:text-[80px]">{H.ambitionTitle}</p>
              <p className="mt-6 max-w-[620px] text-[17px] leading-[1.7] text-[#121417]/80 [word-break:auto-phrase] lg:text-[18px]">{H.pursue}</p>
              <p className="mt-4 text-[15px] text-[#121417]/60">
                {H.ambitionText}{" "}
                <a href={at("/research")} className="font-semibold text-[#121417] underline underline-offset-2">
                  {H.levelsLink} →
                </a>
              </p>
            </div>
            <Plate id="nanolattice" lang={lang} sizes="(min-width: 1024px) 40vw, 100vw" imgClassName="aspect-[1600/1381] w-full bg-[#e9e9e5] object-cover" />
          </div>
          <div className="mt-16 border-t border-[#121417] pt-8 lg:mt-24">
            <p className="flex flex-wrap items-center gap-3 font-mono text-[12px] uppercase tracking-[0.2em] text-[#121417]/55">
              {H.verifiedLabel}
              <span className="bg-[#fff4e0] px-2.5 py-1 font-sans text-[12px] font-semibold normal-case tracking-normal text-[#8a5a00]">{H.verifiedTag}</span>
            </p>
            <div className="mt-6">
              <Lineage lang={lang} fields={R.fields.map((f) => f.name)} chains={chains(lang)} all={H.lineageAll} none={H.lineageNone} open={H.openIn} />
            </div>
            <p className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[#121417]/60">
              {H.noHardware}
              <a href={at("/results")} className="font-semibold text-[#121417] underline underline-offset-2">
                {H.all} →
              </a>
            </p>
          </div>
        </section>

        {/* The fields, as image tiles. */}
        <section aria-labelledby="fields" className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:py-24">
          <h2 id="fields" className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#121417]/55">{H.fieldsLabel}</h2>
          <p className="font-display mt-3 max-w-[980px] text-[24px] leading-snug [word-break:auto-phrase] sm:text-[32px]">{H.fieldsLine}</p>
          <ul className="mt-10 grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {R.fields.map((f, i) => (
              <li key={f.name} className="group relative">
                <Plate id={FIELD_PLATES[i]} lang={lang} short sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw" className="flex h-full flex-col" imgClassName="aspect-[4/3] w-full object-cover transition duration-500 group-hover:opacity-90">
                  <span className={`mt-4 self-start px-2 py-0.5 text-[12px] font-semibold ${FIELD_STATUS[f.status]}`}>{R.status[f.status]}</span>
                  <a href={at("/research")} className="font-display mt-2 text-[24px] leading-tight [word-break:auto-phrase] after:absolute after:inset-0">
                    {f.name}
                  </a>
                  <span className="mt-2 text-[14px] font-semibold text-[#121417]/70 transition group-hover:text-[#121417]">
                    <span aria-hidden className="text-[#c8461b]">↳</span> {U.more}
                  </span>
                </Plate>
              </li>
            ))}
          </ul>
        </section>

        {/* Two ways in. */}
        <section aria-labelledby="ways" className="border-t border-[#121417]/10">
          <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:py-24">
            <h2 id="ways" className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#121417]/55">{U.waysLabel}</h2>
            <div className="mt-8 grid gap-px bg-[#121417]/15 md:grid-cols-2">
              {M.tracks.map((tr) => (
                <div key={tr.name} className="bg-[#FAFAF8] py-6 md:px-8 md:first:pl-0">
                  <p className="font-display text-[34px] leading-tight sm:text-[44px]">{tr.name}</p>
                  <p className="mt-3 max-w-[520px] text-[16px] leading-relaxed text-[#121417]/65 [word-break:auto-phrase]">{tr.who}</p>
                  <ul className="mt-6 space-y-3">
                    {tr.links.map(([label, href]) => (
                      <li key={href}>
                        <a href={hrefFor(lang, href)} className="group inline-flex items-center gap-2 text-[17px] font-medium">
                          <span aria-hidden className="text-[#c8461b]">↳</span>
                          <span className="underline decoration-[#121417]/25 underline-offset-[6px] transition group-hover:decoration-[#121417]">{label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer lang={lang} t={t.footer} nav={t.nav} service={R.footerService} extra={[...R.footerLinks, ...(lang === "ja" && jpSiteOn() ? jpFooterLinks() : [])]} />
    </>
  );
}
