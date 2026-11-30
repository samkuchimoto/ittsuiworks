import type { CSSProperties } from "react";
import type { Dict } from "@/content";
import { JP, withJapanPlatform } from "@/content/jp-platform";
import { Footer } from "@/components/Footer";
import { NavBar, TopBar } from "@/components/Header";
import { ArrowIcon, CheckIcon, PlusIcon } from "@/components/Icons";
import { LangSwitch } from "@/components/LangSwitch";
import { Mark } from "@/components/Logo";
import { Photo } from "@/components/Photo";
import { Cta, Label, Title } from "@/components/Typo";
import { FloatCta } from "@/components/FloatCta";
import { FactsRow, FeeFlow, KeyFigures } from "@/components/HomeUI";
import { UI_JA } from "@/content/home-ui";
import { JpFees } from "@/components/jp/JpFees";
import { PhaseNotice } from "@/components/jp/JpNotice";
import { jpMatchingOn } from "@/lib/jp/flags";
import { jpFooterLinks } from "@/lib/jp/page";
import { BRAND, EMAIL, SITE_URL } from "@/lib/site";

const delay = (i: number) => ({ "--delay": `${i * 90}ms` }) as CSSProperties;

/**
 * The Japanese home page of the Japan commercial platform (28 Nov 2026), in the site's own components and colours:
 * hero, the three ways in, sectors, verification, AI and people, the deal flow, payments, what we do not do, FAQ,
 * company. Every statement is one the code makes true (no figures, partners or licences we do not have).
 */
export function JapanHome({ base }: { base: Dict }) {
  const t = withJapanPlatform(base);
  const [heroA, heroB] = base.hero.images;
  const at = (p: string) => `/ja${p}`;
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND,
    alternateName: "一対ワークス",
    url: `${SITE_URL}/ja`,
    logo: `${SITE_URL}/apple-icon.png`,
    email: EMAIL,
    description: JP.meta.description,
    areaServed: ["JP", "US"],
    knowsLanguage: ["ja", "en"],
    parentOrganization: { "@type": "Organization", name: "Kuchimoto LLC", address: { "@type": "PostalAddress", streetAddress: "30 N Gould St, Ste R", addressLocality: "Sheridan", addressRegion: "WY", postalCode: "82801", addressCountry: "US" } },
  };
  // While introductions are made by a person, some answers differ, and two questions are added (jp-platform.ts).
  const matching = jpMatchingOn();
  const faqItems = [...JP.faq.items.map((i) => (!matching && JP.faqNow[i.q] ? { ...i, a: JP.faqNow[i.q] } : i)), ...JP.faqMore];
  const flowSteps = matching ? JP.flow.steps : JP.flow.stepsNow;
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqItems.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <TopBar lang="ja" t={t.header} />
      <NavBar lang="ja" items={t.nav} />
      <main id="top">
        {/* Hero */}
        <section aria-labelledby="hero-title" className="relative bg-white">
          <div className="relative overflow-hidden lg:flex lg:min-h-[clamp(560px,calc(100svh-250px),720px)] lg:flex-col">
            <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[16/8] lg:absolute lg:inset-0 lg:aspect-auto">
              <Photo name={heroA.name} alt={heroA.alt} priority sizes="100vw" className="hero-a absolute inset-0 size-full object-cover object-[72%_center]" />
              <Photo name={heroB.name} alt="" sizes="100vw" className="hero-b absolute inset-0 size-full object-cover object-[72%_center]" />
              <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,#ffffff_0%,rgba(255,255,255,0.93)_30%,rgba(255,255,255,0.6)_48%,rgba(255,255,255,0)_66%)] lg:block" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent lg:hidden" />
            </div>
            <LangSwitch lang="ja" label={base.hero.language} className="absolute right-4 top-4 z-10 sm:right-8 lg:top-7" />
            <div className="relative mx-auto max-w-[1280px] px-4 pb-10 sm:px-8 lg:flex lg:w-full lg:flex-1 lg:items-center lg:pb-32 lg:pt-12 lg:short:pb-28 lg:short:pt-6">
              <div className="max-w-[760px]">
                {/* masouken.com: one navy badge over the title; toyota.jp: one title, one line, then the actions. */}
                <p className="inline-block bg-navy px-4 py-2 text-[14px] font-bold tracking-[0.12em] text-white sm:text-[15.5px]">{JP.hero.badge}</p>
                <h1 id="hero-title" className="font-display mt-5 text-[32px] leading-[1.15] text-navy sm:text-[44px] lg:text-[54px] lg:short:mt-3 lg:short:text-[46px]">
                  {JP.hero.title.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h1>
                <p className="mt-5 max-w-[560px] text-[16px] leading-[1.85] text-ink/85 lg:text-[17.5px] lg:short:mt-3 lg:short:leading-[1.7]">
                  {JP.hero.lead}
                  {jpMatchingOn() && JP.hero.leadMore}
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:max-w-[600px] sm:flex-row lg:short:mt-5">
                  {[
                    { href: at("/consult"), label: JP.hero.consult, tone: "bg-orange text-white shadow-[0_16px_36px_-14px_rgb(200_70_27/0.85)] hover:bg-orange-deep", dot: "bg-white/20" },
                    { href: at("/contractors"), label: JP.hero.register, tone: "bg-navy text-white shadow-[0_16px_36px_-16px_rgb(15_39_71/0.9)] hover:bg-navy-deep", dot: "bg-white/15" },
                  ].map((b) => (
                    <a key={b.href} href={b.href} className={`group flex flex-1 items-center justify-between gap-4 rounded-lg px-6 py-[18px] text-[17px] font-bold tracking-[0.04em] transition hover:-translate-y-0.5 ${b.tone}`}>
                      {b.label}
                      <span className={`grid size-8 place-items-center rounded-full ${b.dot}`}>
                        <ArrowIcon />
                      </span>
                    </a>
                  ))}
                </div>
                <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[14.5px] font-semibold text-navy/85">
                  {[
                    { href: at("/partner-program"), label: JP.hero.partner },
                    { href: at("/business"), label: JP.hero.signin },
                  ].map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-orange">
                        {l.label}
                        <ArrowIcon className="size-4" />
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="/japan" lang="en" hrefLang="en" className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-orange">
                      {JP.hero.overseas}
                      <ArrowIcon className="size-4 shrink-0" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          {/* masouken.com: the key figures in a white card over the photo, each with its condition below. */}
          <KeyFigures items={UI_JA.figures.items} notes={UI_JA.figures.notes}>
            <FactsRow facts={JP.facts} />
          </KeyFigures>
          {/* toyota.jp: what is open today, as one notice row. */}
          <PhaseNotice row className="mt-10" />
        </section>

        {/* The problems we solve (30 Nov 2026): one per audience, each answered by a promise the site keeps */}
        <section id="problems" aria-labelledby="problems-title" className="scroll-mt-16 pt-16 lg:pt-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <Label>{JP.problems.label}</Label>
            <Title id="problems-title">{JP.problems.title}</Title>
            <ul className="mt-10 grid gap-5 md:grid-cols-2">
              {JP.problems.items.map((item, i) => (
                <li key={item.problem} data-reveal style={delay(i)} className="flex flex-col rounded-2xl bg-white p-7 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10">
                  <span className="self-start rounded-full bg-sky px-3 py-1 text-[12.5px] font-bold tracking-[0.1em] text-orange">{item.who}</span>
                  <p className="mt-4 text-[18px] font-bold leading-snug text-navy">{item.problem}</p>
                  <p className="mt-3 flex gap-2.5 border-t border-line pt-3 text-[15px] leading-relaxed text-ink/85">
                    <span aria-hidden="true" className="font-bold text-orange">→</span>
                    <span>{item.answer}</span>
                  </p>
                  {"link" in item && item.link && (
                    <a href={item.link.href} lang="en" hrefLang="en" className="mt-4 inline-flex items-center gap-2 self-start text-[15px] font-semibold text-navy underline underline-offset-4 hover:text-orange">
                      {item.link.label} <ArrowIcon className="size-4" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* What remains human (Samuel, 30 Nov 2026: the human response to physical AI) */}
        <section id="human" aria-labelledby="human-title" className="scroll-mt-16 pt-16 lg:pt-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <div className="max-w-[900px]">
              <Label>{JP.human.label}</Label>
              <Title id="human-title">{JP.human.title}</Title>
              <p className="mt-5 text-[16.5px] leading-relaxed text-mute">{JP.human.intro}</p>
              <p className="mt-4 text-[15.5px] font-semibold leading-relaxed text-navy">{JP.hero.purpose}</p>
              <p className="mt-1 text-[15.5px] font-bold leading-relaxed text-orange-deep">{JP.hero.mission}</p>
              <div className="mt-6">
                <Cta href={at("/human")} tone="navy">
                  {JP.human.cta}
                </Cta>
              </div>
            </div>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {JP.human.items.map((item, i) => (
                <li key={item.tag} data-reveal style={delay(i)} className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10">
                  <p className="flex items-center gap-2 text-[13px] font-bold tracking-[0.1em] text-orange">
                    <span className="grid size-6 place-items-center rounded-full bg-navy text-[12px] tracking-normal text-white">{i + 1}</span>
                    {item.tag}
                  </p>
                  <p className="mt-3 text-[17px] font-bold leading-snug text-navy">{item.title}</p>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink/80">{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* The three ways in */}
        <section id="how" aria-labelledby="how-title" className="relative mt-16 scroll-mt-16 overflow-hidden bg-sky py-20 lg:py-28">
          <div aria-hidden="true" className="blueprint absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
          <div className="relative mx-auto max-w-[1280px] px-4 sm:px-8">
            <div className="mx-auto max-w-[820px] text-center">
              <Label center>{JP.how.label}</Label>
              <Title id="how-title">{JP.how.title}</Title>
              <p className="mx-auto mt-5 max-w-[44rem] text-[16.5px] leading-relaxed text-mute">{JP.how.intro}</p>
            </div>
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {JP.how.roles.map((role, n) => {
                const dark = n === 0;
                return (
                  <div key={role.title} data-reveal style={delay(n)} className={`flex flex-col rounded-2xl p-8 ${dark ? "bg-navy text-white shadow-[0_40px_80px_-40px_rgb(10_27_51/0.9)]" : "bg-white shadow-[0_40px_80px_-50px_rgb(15_39_71/0.6)] ring-1 ring-navy/10"}`}>
                    <span className={`self-start rounded-full px-3 py-1 text-[12.5px] font-bold tracking-[0.1em] ${dark ? "bg-white/10 text-amber" : "bg-sky text-orange"}`}>{role.tag}</span>
                    <h3 className={`font-display mt-5 text-[28px] leading-tight ${dark ? "" : "text-navy"}`}>{role.title}</h3>
                    <ol className="mt-6 space-y-5">
                      {role.steps.map((step, i) => (
                        <li key={step.title} className="flex gap-4">
                          <span className={`font-display grid size-9 shrink-0 place-items-center rounded-full text-[17px] ${dark ? "bg-white/10 text-amber" : "bg-sky text-navy"}`}>{i + 1}</span>
                          <div>
                            <p className={`text-[16px] font-bold ${dark ? "" : "text-navy"}`}>{step.title}</p>
                            <p className={`mt-1 text-[14.5px] leading-relaxed ${dark ? "text-white/80" : "text-ink/80"}`}>{step.text}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                    <div className="mt-auto pt-8">
                      <Cta href={at(role.href)} tone={dark ? "orange" : "navy"}>
                        {role.cta}
                      </Cta>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 flex justify-center">
              <div className="grid size-20 place-items-center rounded-full bg-white shadow-[0_20px_40px_-20px_rgb(15_39_71/0.6)] ring-1 ring-navy/10" aria-hidden="true">
                <Mark className="size-12" />
              </div>
            </div>
          </div>
        </section>

        {/* Sectors */}
        <section id="sectors" aria-labelledby="sectors-title" className="scroll-mt-16 bg-mist py-20 lg:py-28">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
              <div>
                <Label>{JP.sectors.label}</Label>
                <Title id="sectors-title">{JP.sectors.title}</Title>
              </div>
              <p className="max-w-[34rem] text-[16.5px] leading-relaxed text-mute lg:justify-self-end">{JP.sectors.intro}</p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {JP.sectors.items.map((s, i) => (
                <article key={s.title} data-reveal style={delay(i % 3)} className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-42px_rgb(15_39_71/0.55)] ring-1 ring-navy/8">
                  <div className="aspect-[16/10] overflow-hidden">
                    <Photo name={s.image} alt={s.alt} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 50vw, 100vw" className="size-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <h3 className="font-display text-[25px] leading-tight text-navy">{s.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink/85">{s.text}</p>
                    <p className="mt-auto border-t border-line pt-4 text-[13px] leading-relaxed text-mute">
                      <span className="font-bold text-navy">{JP.sectors.needsLabel}：</span>
                      {s.needs}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            {/* The public board exists only once the transaction workflows are on (lib/jp/flags.ts). */}
            {jpMatchingOn() && (
              <a href={at("/projects")} className="mt-10 inline-flex items-center gap-2 text-[16px] font-semibold text-navy underline underline-offset-4">
                公開案件一覧を見る <ArrowIcon className="size-4" />
              </a>
            )}
          </div>
        </section>

        {/* Verification */}
        <section id="trust" aria-labelledby="trust-title" className="relative overflow-hidden bg-navy-deep py-20 text-white lg:py-28">
          <div aria-hidden="true" className="blueprint-dark absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-[1280px] px-4 sm:px-8">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
              <div>
                <Label light>{JP.trust.label}</Label>
                <Title id="trust-title" light>
                  {JP.trust.title}
                </Title>
              </div>
              <p className="max-w-[36rem] text-[16.5px] leading-relaxed text-white/75">{JP.trust.intro}</p>
            </div>
            <ol className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {JP.trust.items.map((item, i) => (
                <li key={item.title} data-reveal style={delay(i % 3)} className="border-t border-white/15 pt-6">
                  <span className="font-display text-[36px] leading-none text-amber">0{i + 1}</span>
                  <h3 className="mt-3 text-[18px] font-bold">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/75">{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* AI and people */}
        <section id="ai" aria-labelledby="ai-title" className="py-20 lg:py-28">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <div className="max-w-[820px]">
              <Label>{JP.ai.label}</Label>
              <Title id="ai-title">{JP.ai.title}</Title>
              <p className="mt-5 text-[16.5px] leading-relaxed text-mute">{JP.ai.intro}</p>
            </div>
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              {[JP.ai.machine, JP.ai.people].map((col, n) => (
                <div key={col.title} className={`rounded-2xl p-8 ${n === 0 ? "bg-sky ring-1 ring-navy/10" : "bg-navy text-white"}`}>
                  <p className={`font-display text-[24px] ${n === 0 ? "text-navy" : ""}`}>{col.title}</p>
                  <ul className="mt-5 space-y-3">
                    {col.items.map((item) => (
                      <li key={item} className="flex gap-3 text-[15.5px] leading-relaxed">
                        <span className={`mt-1 grid size-5 shrink-0 place-items-center rounded-full ${n === 0 ? "bg-white text-navy" : "bg-white/15 text-amber"}`}>
                          <CheckIcon className="size-3" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[15px] font-semibold text-navy">{JP.ai.note}</p>
          </div>
        </section>

        {/* Deal flow */}
        <section id="flow" aria-labelledby="flow-title" className="bg-mist py-20 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <Label>{JP.flow.label}</Label>
            <Title id="flow-title">{JP.flow.title}</Title>
            <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {flowSteps.map((s, i) => (
                <li key={s.title} data-reveal style={delay(i)} className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-navy/10">
                  <span className="font-display text-[28px] leading-none text-orange">{i + 1}</span>
                  <p className="mt-3 text-[16.5px] font-bold text-navy">{s.title}</p>
                  <p className="mt-1 text-[12.5px] font-semibold text-mute">{s.who}</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink/80">{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <p className="inline-flex rounded-full bg-navy px-4 py-1.5 text-[13.5px] font-bold text-white">{JP.flow.free}</p>
              <a href={at("/process")} className="inline-flex items-center gap-2 text-[16px] font-semibold text-navy underline underline-offset-4">
                {JP.flow.more} <ArrowIcon className="size-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Fees (30 Nov 2026) */}
        <section id="fees" aria-labelledby="fees-title" className="scroll-mt-16 py-20 lg:py-28">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <div className="max-w-[860px]">
              <Label>{JP.fees.label}</Label>
              <Title id="fees-title">{JP.fees.title}</Title>
              <p className="mt-5 text-[16.5px] leading-relaxed text-mute">{JP.fees.intro}</p>
            </div>
            <div className="mt-10">
              <FeeFlow {...UI_JA.feeFlow} />
            </div>
            <div className="mt-8">
              <JpFees />
            </div>
          </div>
        </section>

        {/* Payment + compliance */}
        <section id="payment" aria-labelledby="payment-title" className="py-20 lg:py-28">
          <div className="mx-auto grid max-w-[1280px] gap-12 px-4 sm:px-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>{JP.payment.label}</Label>
              <Title id="payment-title">{JP.payment.title}</Title>
              <p className="mt-5 text-[16px] leading-relaxed text-ink/80">{JP.payment.text}</p>
              <ul className="mt-6 space-y-3">
                {JP.payment.items.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-relaxed">
                    <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-sky text-navy">
                      <CheckIcon className="size-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div id="compliance" className="scroll-mt-24 rounded-2xl bg-sky p-8 ring-1 ring-navy/10 lg:p-10">
              <Label>{JP.compliance.label}</Label>
              <p className="font-display mt-4 text-[30px] leading-tight text-navy">{JP.compliance.title}</p>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/80">{JP.compliance.intro}</p>
              <dl className="mt-6 space-y-4">
                {JP.compliance.items.map((item) => (
                  <div key={item.title}>
                    <dt className="text-[15.5px] font-bold text-navy">{item.title}</dt>
                    <dd className="mt-1 text-[14.5px] leading-relaxed text-ink/80">{item.text}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 border-t border-navy/10 pt-5 text-[14px] leading-relaxed text-mute">
                {JP.compliance.us}{" "}
                <a href={at("/request")} className="font-semibold text-navy underline underline-offset-4">
                  {JP.compliance.usCta}
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 bg-mist py-20 lg:py-28">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Label>{JP.faq.label}</Label>
              <Title id="faq-title">{JP.faq.title}</Title>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {faqItems.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-[16.5px] font-semibold text-navy">
                    <span className="flex gap-4">
                      <span aria-hidden="true" className="font-display text-[20px] leading-none text-orange">
                        Q
                      </span>
                      {item.q}
                    </span>
                    <span className="faq-plus grid size-9 shrink-0 place-items-center rounded-full ring-1 ring-line transition group-hover:ring-navy">
                      <PlusIcon />
                    </span>
                  </summary>
                  <p className="flex gap-4 pb-7 pr-12 text-[15.5px] leading-relaxed text-ink/80">
                    <span aria-hidden="true" className="font-display text-[20px] leading-none text-navy">
                      A
                    </span>
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Company */}
        <section id="company" aria-labelledby="company-title" className="py-20 lg:py-24">
          <div className="mx-auto grid max-w-[1280px] gap-12 px-4 sm:px-8 lg:grid-cols-[2fr_1fr] lg:gap-14">
            <div>
              <Label>{JP.company.label}</Label>
              <Title id="company-title">{JP.company.title}</Title>
              <dl className="mt-10 overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                {JP.company.rows.map(([key, value]) => (
                  <div key={key} className="grid border-b border-line last:border-b-0 sm:grid-cols-[200px_1fr]">
                    <dt className="bg-sky px-6 pb-1 pt-4 text-[14.5px] font-bold text-navy sm:py-5">{key}</dt>
                    <dd className="px-6 pb-4 pt-1 text-[15px] leading-relaxed sm:py-5">
                      {value === EMAIL ? (
                        <a href={`mailto:${EMAIL}`} className="font-semibold text-navy underline underline-offset-4">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <a href={at("/disclosures")} className="mt-5 inline-flex items-center gap-2 text-[15px] font-semibold text-navy underline underline-offset-4">
                {JP.company.disclosures} <ArrowIcon className="size-4" />
              </a>
            </div>
            <div id="contact" className="scroll-mt-24 lg:pt-[92px]">
              <div className="rounded-2xl bg-navy p-8 text-white">
                <Label light>{JP.contact.label}</Label>
                <p className="font-display mt-4 text-[26px] leading-tight">{JP.contact.title}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-white/80">
                  {JP.contact.text.split(EMAIL)[0]}
                  <a href={`mailto:${EMAIL}`} className="break-all font-semibold text-amber underline underline-offset-4">
                    {EMAIL}
                  </a>
                  {JP.contact.text.split(EMAIL)[1] ?? ""}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer lang="ja" t={t.footer} nav={t.nav} extra={jpFooterLinks()} />
      <FloatCta {...UI_JA.float} />
    </>
  );
}
