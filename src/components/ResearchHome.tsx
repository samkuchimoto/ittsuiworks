import type { Dict } from "@/content";
import { Footer } from "@/components/Footer";
import { NavBar, TopBar } from "@/components/Header";
import { ArrowIcon } from "@/components/Icons";
import { LangSwitch } from "@/components/LangSwitch";
import { Photo } from "@/components/Photo";
import { RESEARCH } from "@/content/research-site";
import { jpSiteOn } from "@/lib/jp/flags";
import { jpFooterLinks } from "@/lib/jp/page";
import { BRAND, EMAIL, SITE_URL, pathFor, type Locale } from "@/lib/site";

/**
 * The home page in both languages (the founder's directive, 8 Dec 2026, CLAUDE.md): his mission word for word, Level 5
 * as the ambition, and beside it only what has been verified, with dates and where it was tested. Then the four fields
 * and where each stands. His Tokyo photos stay.
 */
export const FIELD_STATUS: Record<string, string> = {
  open: "bg-[#f1f1ee] text-[#55585e]",
  simulation: "bg-[#fff4e0] text-[#8a5a00]",
  failed: "bg-[#fde8e4] text-[#9b2c17]",
};

export function ResearchHome({ t, lang }: { t: Dict; lang: Locale }) {
  const R = RESEARCH[lang];
  const H = R.home;
  const [heroA, heroB] = t.hero.images;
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
      <NavBar lang={lang} items={t.nav} current="/" />
      <main id="top" className="bg-[#FAFAF8] text-[#121417]">
        <section aria-labelledby="hero-title" className="relative">
          <div className="relative overflow-hidden lg:flex lg:min-h-[clamp(540px,calc(100svh-250px),680px)] lg:flex-col">
            <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[16/8] lg:absolute lg:inset-0 lg:aspect-auto">
              <Photo name={heroA.name} alt={heroA.alt} priority sizes="100vw" className="hero-a absolute inset-0 size-full object-cover object-[72%_center]" />
              <Photo name={heroB.name} alt="" sizes="100vw" className="hero-b absolute inset-0 size-full object-cover object-[72%_center]" />
              <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,#FAFAF8_0%,rgba(250,250,248,0.96)_36%,rgba(250,250,248,0.65)_54%,rgba(250,250,248,0)_72%)] lg:block" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FAFAF8] to-transparent lg:hidden" />
            </div>
            <LangSwitch lang={lang} label={t.hero.language} className="absolute right-4 top-4 z-10 sm:right-8 lg:top-7" />
            <div className="relative mx-auto max-w-[1280px] px-4 pb-10 sm:px-8 lg:flex lg:w-full lg:flex-1 lg:items-center lg:pb-40 lg:pt-12">
              <div className="max-w-[720px]">
                <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/60">{H.kicker}</p>
                <h1 id="hero-title" className={`font-display mt-4 leading-[1.12] tracking-[-0.01em] [word-break:auto-phrase] ${lang === "ja" ? "text-[26px] leading-[1.35] sm:text-[32px] lg:text-[36px]" : "text-[28px] sm:text-[38px] lg:text-[42px]"}`}>
                  {H.mission}
                </h1>
                <p className="mt-6 max-w-[580px] text-[17px] leading-[1.7] text-[#121417]/80 [word-break:auto-phrase] lg:text-[18px]">{H.pursue}</p>
                <p className="mt-3 max-w-[580px] text-[13.5px] leading-relaxed text-[#121417]/55">{H.level5}</p>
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
            </div>
          </div>
        </section>

        {/* Ambition and verified results, side by side and never mixed. */}
        <section aria-label={`${H.ambitionLabel} / ${H.verifiedLabel}`} className="relative z-10 mx-auto grid max-w-[1280px] gap-4 px-4 sm:px-8 lg:-mt-28 lg:grid-cols-[1fr_1.6fr]">
          <div className="flex flex-col rounded-2xl bg-[#121417] p-6 text-white sm:p-8">
            <p className="flex flex-wrap items-center gap-3 font-mono text-[12.5px] uppercase tracking-[0.18em] text-white/60">
              {H.ambitionLabel}
              <span className="rounded-full bg-white/10 px-2.5 py-1 font-sans text-[12px] font-semibold normal-case tracking-normal text-[#ffb08a]">{H.ambitionTag}</span>
            </p>
            <p className="font-display mt-5 text-[52px] leading-none">{H.ambitionTitle}</p>
            <p className="mt-4 text-[15.5px] leading-relaxed text-white/75">{H.ambitionText}</p>
            <a href={at("/research#levels")} className="mt-auto pt-6 text-[14.5px] font-semibold text-white underline underline-offset-2">
              {H.levelsLink} →
            </a>
          </div>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-[#121417]/10 sm:p-8">
            <p className="flex flex-wrap items-center gap-3 font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
              {H.verifiedLabel}
              <span className="rounded-full bg-[#fff4e0] px-2.5 py-1 font-sans text-[12px] font-semibold normal-case tracking-normal text-[#8a5a00]">{H.verifiedTag}</span>
            </p>
            <ul className="mt-4 divide-y divide-[#121417]/10">
              {R.verified.map((v) => (
                <li key={v.href}>
                  <a href={at(v.href)} className="group grid gap-1 py-3.5 sm:grid-cols-[8.5rem_1fr_auto] sm:items-baseline sm:gap-4">
                    <span className="font-mono text-[12.5px] text-[#121417]/55">{v.date}</span>
                    <span className="text-[15.5px]">
                      <span className="font-semibold">{v.what}</span>
                      <span className="text-[#121417]/70"> · {v.result}</span>
                    </span>
                    <span className="text-[13px] text-[#121417]/55 group-hover:text-[#121417]">{v.where} →</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[#121417]/60">
              {H.noHardware}
              <a href={at("/results")} className="font-semibold text-[#121417] underline underline-offset-2">
                {H.all} →
              </a>
            </p>
          </div>
        </section>

        <section aria-labelledby="fields" className="mx-auto max-w-[1280px] px-4 py-14 sm:px-8 lg:py-20">
          <h2 id="fields" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">{H.fieldsLabel}</h2>
          <p className="font-display mt-3 max-w-[860px] text-[22px] leading-snug [word-break:auto-phrase] sm:text-[26px]">{H.fieldsLine}</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {R.fields.map((f) => (
              <li key={f.name}>
                <a href={at("/research")} className="flex h-full flex-col rounded-2xl bg-white p-4 ring-1 ring-[#121417]/10 transition hover:-translate-y-0.5 sm:p-6">
                  <span className="font-display text-[18px] leading-tight [word-break:auto-phrase] sm:text-[22px]">{f.name}</span>
                  <span className={`mt-3 self-start rounded-full px-2.5 py-1 text-[12px] font-semibold ${FIELD_STATUS[f.status]}`}>{R.status[f.status]}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer lang={lang} t={t.footer} nav={t.nav} extra={[...R.footerLinks, ...(lang === "ja" && jpSiteOn() ? jpFooterLinks() : [])]} />
    </>
  );
}
