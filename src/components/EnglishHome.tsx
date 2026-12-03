import type { CSSProperties } from "react";
import type { Dict } from "@/content";
import { Footer } from "@/components/Footer";
import { NavBar, TopBar } from "@/components/Header";
import { ArrowIcon } from "@/components/Icons";
import { LangSwitch } from "@/components/LangSwitch";
import { Photo } from "@/components/Photo";
import { Cta, Label, Title } from "@/components/Typo";
import { FloatCta } from "@/components/FloatCta";
import { Film } from "@/components/Film";
import { KeyFigures, ToolStrip } from "@/components/HomeUI";
import { UI_EN } from "@/content/home-ui";
import { BRAND, EMAIL, SITE_URL } from "@/lib/site";

const delay = (i: number) => ({ "--delay": `${i * 90}ms` }) as CSSProperties;

/**
 * The English home page in a seventh of the words (Samuel, 1 Dec 2026). His title and mission stay word for word.
 * What a buyer needs in ten seconds: the promise, two buttons, three figures with their condition, four shortcuts,
 * three steps and the fee in one line. The fees and terms live on /deal, the FAQ and the company on /faq, the trades
 * on /technicians, the jobs on /jobs.
 * Samuel, 3 Dec 2026: "text yes, images and videos keep for now". The two films and the four photos stay, each with
 * its title only.
 */
export function EnglishHome({ t }: { t: Dict }) {
  const [heroA, heroB] = t.hero.images;
  const H = UI_EN.home;
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND,
    alternateName: "一対ワークス",
    url: SITE_URL,
    logo: `${SITE_URL}/apple-icon.png`,
    email: EMAIL,
    description: t.meta.description,
    parentOrganization: { "@type": "Organization", name: "Kuchimoto LLC" },
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND,
    url: SITE_URL,
    potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/jobs?q={search_term_string}`, "query-input": "required name=search_term_string" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
      <TopBar lang="en" t={t.header} />
      <NavBar lang="en" items={t.nav} />
      <main id="top">
        <section aria-labelledby="hero-title" className="relative bg-white">
          <div className="relative overflow-hidden lg:flex lg:min-h-[clamp(560px,calc(100svh-250px),720px)] lg:flex-col">
            <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[16/8] lg:absolute lg:inset-0 lg:aspect-auto">
              <Photo name={heroA.name} alt={heroA.alt} priority sizes="100vw" className="hero-a absolute inset-0 size-full object-cover object-[72%_center]" />
              <Photo name={heroB.name} alt="" sizes="100vw" className="hero-b absolute inset-0 size-full object-cover object-[72%_center]" />
              <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,#ffffff_0%,rgba(255,255,255,0.93)_28%,rgba(255,255,255,0.6)_46%,rgba(255,255,255,0)_64%)] lg:block" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent lg:hidden" />
            </div>
            <LangSwitch lang="en" label={t.hero.language} className="absolute right-4 top-4 z-10 sm:right-8 lg:top-7" />
            <div className="relative mx-auto max-w-[1280px] px-4 pb-10 sm:px-8 lg:flex lg:w-full lg:flex-1 lg:items-center lg:pb-32 lg:pt-14 lg:short:pb-28 lg:short:pt-6">
              <div className="max-w-[800px]">
                <h1 id="hero-title" className="font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-navy sm:text-[48px] lg:text-[56px] lg:short:text-[48px]">
                  {t.hero.title.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h1>
                <p className="mt-6 max-w-[560px] text-[17px] leading-[1.7] text-ink/85 lg:text-[18px] lg:short:mt-4">{H.lead}</p>
                <div className="mt-8 flex flex-col gap-3 md:max-w-[700px] md:flex-row lg:short:mt-6">
                  <a
                    href="/request"
                    className="group flex flex-1 items-center justify-between gap-4 rounded-lg bg-orange px-6 py-[18px] text-[17px] font-semibold text-white shadow-[0_16px_36px_-14px_rgb(200_70_27/0.85)] transition hover:-translate-y-0.5 hover:bg-orange-deep md:whitespace-nowrap"
                  >
                    {t.hero.primary}
                    <span className="grid size-8 place-items-center rounded-full bg-white/20 transition group-hover:bg-white/30">
                      <ArrowIcon />
                    </span>
                  </a>
                  <a
                    href="/post-project"
                    className="group flex flex-1 items-center justify-between gap-4 rounded-lg bg-navy px-6 py-[18px] text-[17px] font-semibold text-white shadow-[0_16px_36px_-16px_rgb(15_39_71/0.9)] transition hover:-translate-y-0.5 hover:bg-navy-deep md:whitespace-nowrap"
                  >
                    {t.hero.secondary}
                    <span className="grid size-8 place-items-center rounded-full bg-white/15 transition group-hover:bg-white/25">
                      <ArrowIcon />
                    </span>
                  </a>
                </div>
                <a href="/join" className="mt-5 inline-flex items-center gap-2 text-[15px] font-semibold text-navy/80 underline underline-offset-4 hover:text-orange">
                  {H.join}
                  <ArrowIcon className="size-4" />
                </a>
              </div>
            </div>
          </div>
          <KeyFigures items={UI_EN.figures.items.map((f) => ({ ...f, note: f.unit === "days" ? "*" : "" }))} notes={[`* ${H.note}`]}>
            <ToolStrip tools={H.tools} label="Start here" />
            {/* The mission (Samuel, 30 Nov 2026), word for word. */}
            <p className="mt-4 px-1 text-[15px] font-bold leading-relaxed text-orange-deep sm:text-[15.5px]">{t.hero.mission}</p>
          </KeyFigures>
        </section>

        <section aria-labelledby="bottleneck-title" className="relative mt-16 overflow-hidden bg-navy-deep text-white lg:mt-24">
          <div className="relative h-[64svh] max-h-[760px] min-h-[420px]">
            <Film name="film-thermal" />
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,27,51,0.25)_0%,rgba(10,27,51,0.1)_40%,rgba(10,27,51,0.85)_100%)]" />
            <div className="absolute inset-x-0 bottom-0">
              <div className="mx-auto max-w-[1280px] px-4 pb-12 sm:px-8 lg:pb-16">
                <Label light>{t.bottleneck.label}</Label>
                <Title id="bottleneck-title" light className="lg:text-[58px]">
                  {t.bottleneck.title}
                </Title>
              </div>
            </div>
          </div>
        </section>

        <section id="talent" aria-labelledby="sectors-title" className="scroll-mt-16 bg-mist py-16 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <Label>{t.sectors.label}</Label>
            <Title id="sectors-title">{t.sectors.title}</Title>
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {t.sectors.items.map((sector, i) => (
                <article key={sector.id} id={sector.id} data-reveal style={delay(i)} className="group flex scroll-mt-24 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-42px_rgb(15_39_71/0.55)] ring-1 ring-navy/8">
                  <div className="aspect-[16/10] overflow-hidden">
                    <Photo name={sector.image.name} alt={sector.image.alt} sizes="(min-width: 1024px) 30vw, 100vw" className="size-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                  </div>
                  <div className="flex flex-1 flex-col p-6 lg:p-7">
                    <h3 className="font-display text-[26px] leading-tight text-navy">{sector.title}</h3>
                    <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6">
                      <a href={`/request?trade=${sector.id}`} className="inline-flex items-center gap-2 rounded-md bg-orange px-4 py-2.5 text-[14.5px] font-semibold text-white transition hover:bg-orange-deep">
                        {t.sectors.request}
                        <ArrowIcon className="size-4" />
                      </a>
                      <a href={`/jobs?trade=${sector.id}`} className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-navy/80 underline-offset-4 hover:underline">
                        {t.sectors.jobs}
                        <ArrowIcon className="size-4" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how" aria-labelledby="how-title" className="scroll-mt-16 py-16 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <Label>{H.stepsLabel}</Label>
            <Title id="how-title">{H.stepsTitle}</Title>
            <ol className="mt-8 grid gap-5 md:grid-cols-3">
              {H.steps.map((s, i) => (
                <li key={s.title} data-reveal style={delay(i)} className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10">
                  <p className="flex items-center gap-3">
                    <span className="font-display grid size-10 shrink-0 place-items-center rounded-full bg-navy text-[18px] text-white">{i + 1}</span>
                    <span className="font-display text-[22px] leading-tight text-navy">{s.title}</span>
                  </p>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-ink/85">{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-[15.5px] leading-relaxed text-ink/85">{H.projects}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Cta href="/request">{t.hero.primary}</Cta>
              <a href="/deal" className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-navy underline underline-offset-4 hover:text-orange">
                {H.deal} <ArrowIcon className="size-4" />
              </a>
              <a href="/faq" className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-navy underline underline-offset-4 hover:text-orange">
                {H.faq} <ArrowIcon className="size-4" />
              </a>
            </div>
          </div>
        </section>

        <section aria-labelledby="film-title" className="relative bg-navy-deep text-white">
          <div className="relative h-[72svh] max-h-[800px] min-h-[460px] overflow-hidden">
            <Film name="film-story" alt={t.film.alt} play={t.film.play} />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,27,51,0.15)_0%,rgba(10,27,51,0)_35%,rgba(10,27,51,0.88)_100%)]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0">
              <div className="mx-auto max-w-[1280px] px-4 pb-12 sm:px-8 lg:pb-16">
                <h2 id="film-title" className="font-display max-w-[20ch] text-[34px] leading-[1.06] sm:text-[48px] lg:text-[60px]">
                  {t.film.title}
                </h2>
              </div>
            </div>
          </div>
        </section>

        <section id="technicians" aria-labelledby="tech-title" className="scroll-mt-16 bg-navy py-16 text-white lg:py-24">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <Label light>{t.technicians.label}</Label>
              <Title id="tech-title" light>
                {t.technicians.title}
              </Title>
              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                <a href="/join" className="inline-flex items-center gap-2 text-[16px] font-semibold text-amber underline-offset-4 hover:underline">
                  {t.technicians.join}
                  <ArrowIcon className="size-4" />
                </a>
                <a href="/jobs" className="inline-flex items-center gap-2 text-[16px] font-semibold text-white underline-offset-4 hover:underline">
                  {t.technicians.browse}
                  <ArrowIcon className="size-4" />
                </a>
              </div>
            </div>
            <Photo name={t.technicians.image.name} alt={t.technicians.image.alt} sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[16/10] w-full rounded-xl object-cover" />
          </div>
        </section>
      </main>
      <Footer lang="en" t={t.footer} nav={t.nav} />
      <FloatCta {...UI_EN.float} />
    </>
  );
}
