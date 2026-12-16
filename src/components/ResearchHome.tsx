import type { Dict } from "@/content";
import { Footer } from "@/components/Footer";
import { NavBar, TopBar } from "@/components/Header";
import { ArrowIcon } from "@/components/Icons";
import { Lineage, type LineageChain } from "@/components/Lineage";
import { LangSwitch } from "@/components/LangSwitch";
import { Plate } from "@/components/Plate";
import { SystemMap } from "@/components/SystemMap";
import { FIELD_PLATES } from "@/content/imagery";
import { ontology } from "@/content/ontology";
import { RESEARCH } from "@/content/research-site";
import { jpSiteOn } from "@/lib/jp/flags";
import { jpFooterLinks } from "@/lib/jp/page";
import { BRAND, EMAIL, SITE_URL, pathFor, type Locale } from "@/lib/site";

/**
 * The home page in both languages (the founder's directives, 8 Dec 2026): his mission word for word, the ambition
 * beside only what has been verified, with dates and where it was tested, then the four fields and where each stands.
 * No level labels or religious references on public pages. Imagery (8 Dec 2026): photographs by others, each credited
 * and marked not ours (components/Plate); the founder's Tokyo photos are on /archive.
 */
export const FIELD_STATUS: Record<string, string> = {
  open: "bg-[#f1f1ee] text-[#55585e]",
  simulation: "bg-[#fff4e0] text-[#8a5a00]",
  failed: "bg-[#fde8e4] text-[#9b2c17]",
};

/** Each chain of tests in the order they ran, by field (the index in RESEARCH.fields). Engineering has none yet. */
const CHAINS: { field: number; key: "learn" | "robot" | "contact" | "dk" | "task"; ids: string[] }[] = [
  { field: 0, key: "learn", ids: ["l1", "l2", "l3", "l4", "l5"] },
  { field: 1, key: "robot", ids: ["day0", "r1", "t1", "hw"] },
  { field: 1, key: "contact", ids: ["v1"] },
  { field: 2, key: "dk", ids: ["dk1", "dk2", "dk3"] },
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
      <TopBar lang={lang} t={t.header} />
      <NavBar lang={lang} items={t.nav} current="/" groups={R.groups} />
      <main id="top" className="bg-[#FAFAF8] text-[#121417]">
        <section aria-labelledby="hero-title" className="relative">
          <div className="mx-auto max-w-[1280px] px-4 pb-12 pt-6 sm:px-8 lg:pb-16 lg:pt-8">
            <div className="flex justify-end">
              <LangSwitch lang={lang} label={t.hero.language} />
            </div>
            <div className="mt-4 grid gap-10 lg:mt-2 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-16">
              <div className="max-w-[720px]">
                <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/60">{H.kicker}</p>
                <h1 id="hero-title" className={`font-display mt-4 leading-[1.12] tracking-[-0.01em] [word-break:auto-phrase] ${lang === "ja" ? "text-[26px] leading-[1.35] sm:text-[32px] lg:text-[36px]" : "text-[28px] sm:text-[38px] lg:text-[42px]"}`}>
                  {H.mission}
                </h1>
                <p className="mt-6 max-w-[580px] text-[17px] leading-[1.7] text-[#121417]/80 [word-break:auto-phrase] lg:text-[18px]">{H.pursue}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href={at("/results")} className="group flex items-center justify-between gap-6 rounded-lg bg-[#121417] px-6 py-[18px] text-[17px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-black">
                    {H.primary}
                    <span className="grid size-8 place-items-center rounded-full bg-white/15">
                      <ArrowIcon />
                    </span>
                  </a>
                  <a href={at("/research")} className="group flex items-center justify-between gap-6 rounded-lg bg-white px-6 py-[18px] text-[17px] font-semibold ring-1 ring-[#121417]/20 transition hover:-translate-y-0.5">
                    {H.secondary}
                    <span className="grid size-8 place-items-center rounded-full bg-[#121417]/5">
                      <ArrowIcon />
                    </span>
                  </a>
                </div>
              </div>
              <Plate id="nanolattice" lang={lang} priority sizes="(min-width: 1024px) 34vw, 100vw" imgClassName="aspect-[1600/1381] w-full rounded-2xl bg-[#e9e9e5] object-cover" />
            </div>
          </div>
        </section>

        {/* Ambition and verified results, one above the other and never mixed. */}
        <section aria-label={`${H.ambitionLabel} / ${H.verifiedLabel}`} className="mx-auto grid max-w-[1280px] gap-4 px-4 sm:px-8">
          <div className="grid gap-4 rounded-2xl bg-[#121417] p-6 text-white sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-10">
            <div>
              <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-white/60">{H.ambitionLabel}</p>
              <p className="font-display mt-4 text-[38px] leading-none [word-break:auto-phrase] sm:text-[48px]">{H.ambitionTitle}</p>
            </div>
            <div>
              <p className="text-[15.5px] leading-relaxed text-white/75">{H.ambitionText}</p>
              <a href={at("/research")} className="mt-3 inline-block text-[14.5px] font-semibold text-white underline underline-offset-2">
                {H.levelsLink} →
              </a>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-[#121417]/10 sm:p-8">
            <p className="flex flex-wrap items-center gap-3 font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
              {H.verifiedLabel}
              <span className="rounded-full bg-[#fff4e0] px-2.5 py-1 font-sans text-[12px] font-semibold normal-case tracking-normal text-[#8a5a00]">{H.verifiedTag}</span>
            </p>
            <div className="mt-5">
              <Lineage lang={lang} fields={R.fields.map((f) => f.name)} chains={chains(lang)} all={H.lineageAll} none={H.lineageNone} open={H.openIn} />
            </div>
            <p className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[#121417]/60">
              {H.noHardware}
              <a href={at("/results")} className="font-semibold text-[#121417] underline underline-offset-2">
                {H.all} →
              </a>
            </p>
          </div>
        </section>

        {/* How the parts fit, and two ways in (16 Dec 2026). */}
        <div className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-8 lg:pt-20">
          <SystemMap lang={lang} />
        </div>

        <section aria-labelledby="fields" className="mx-auto max-w-[1280px] px-4 py-14 sm:px-8 lg:py-20">
          <h2 id="fields" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">{H.fieldsLabel}</h2>
          <p className="font-display mt-3 max-w-[860px] text-[22px] leading-snug [word-break:auto-phrase] sm:text-[26px]">{H.fieldsLine}</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {R.fields.map((f, i) => (
              <li key={f.name} className="relative rounded-2xl bg-white p-3 ring-1 ring-[#121417]/10 transition hover:-translate-y-0.5 sm:p-4">
                <Plate id={FIELD_PLATES[i]} lang={lang} short sizes="(min-width: 1024px) 22vw, 46vw" className="flex h-full flex-col" imgClassName="aspect-[4/3] w-full rounded-xl object-cover">
                  <a href={at("/research")} className="font-display mt-3 text-[18px] leading-tight [word-break:auto-phrase] after:absolute after:inset-0 after:rounded-2xl sm:text-[22px]">
                    {f.name}
                  </a>
                  <span className={`mt-3 self-start rounded-full px-2.5 py-1 text-[12px] font-semibold ${FIELD_STATUS[f.status]}`}>{R.status[f.status]}</span>
                </Plate>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer lang={lang} t={t.footer} nav={t.nav} service={R.footerService} extra={[...R.footerLinks, ...(lang === "ja" && jpSiteOn() ? jpFooterLinks() : [])]} />
    </>
  );
}
