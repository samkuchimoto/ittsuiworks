import type { CSSProperties } from "react";
import type { Dict } from "@/content";
import { JP, withJapanPlatform } from "@/content/jp-platform";
import { Footer } from "@/components/Footer";
import { NavBar, TopBar } from "@/components/Header";
import { ArrowIcon, PlusIcon } from "@/components/Icons";
import { LangSwitch } from "@/components/LangSwitch";
import { Photo } from "@/components/Photo";
import { Cta, Label, Title } from "@/components/Typo";
import { FloatCta } from "@/components/FloatCta";
import { FactsRow, FeeFlow, KeyFigures } from "@/components/HomeUI";
import { UI_JA } from "@/content/home-ui";
import { PhaseNotice } from "@/components/jp/JpNotice";
import { jpAiOn, jpMatchingOn } from "@/lib/jp/flags";
import { jpFooterLinks } from "@/lib/jp/page";
import { BRAND, EMAIL, SITE_URL } from "@/lib/site";

const delay = (i: number) => ({ "--delay": `${i * 90}ms` }) as CSSProperties;

/**
 * The Japanese home page: one problem, one solution, easy to use (Samuel, 30 Nov 2026). The problem: companies cannot
 * find workers (Japan's labour shortage). The solution: a contractor company whose licences and insurance we checked,
 * introduced within 10 business days, free for the client. Then the key figures, three steps, the fee, the FAQ and the
 * company. Everything else lives on its own page (/ja/process, /ja/disclosures, /ja/partner-program, /ja/human).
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
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqItems.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };
  const H = UI_JA.hero;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <TopBar lang="ja" t={t.header} />
      <NavBar lang="ja" items={t.nav} />
      <main id="top">
        {/* The problem and the solution, one action. */}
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
                <p className="inline-block bg-navy px-4 py-2 text-[14px] font-bold tracking-[0.12em] text-white sm:text-[15.5px]">{H.badge}</p>
                <h1 id="hero-title" className="font-display mt-5 text-[22px] leading-[1.25] text-navy min-[360px]:text-[26px] min-[400px]:text-[28px] sm:text-[42px] lg:text-[52px] lg:short:mt-3 lg:short:text-[44px]">
                  {H.title.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h1>
                <p className="mt-5 max-w-[580px] text-[16px] leading-[1.85] text-ink/85 lg:text-[17.5px] lg:short:mt-3 lg:short:leading-[1.7]">{H.lead}</p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center lg:short:mt-5">
                  <a
                    href={at("/consult")}
                    className="group flex items-center justify-between gap-6 rounded-lg bg-orange px-7 py-[19px] text-[18px] font-bold tracking-[0.04em] text-white shadow-[0_16px_36px_-14px_rgb(200_70_27/0.85)] transition hover:-translate-y-0.5 hover:bg-orange-deep sm:min-w-[320px]"
                  >
                    {H.cta}
                    <span className="grid size-8 place-items-center rounded-full bg-white/20">
                      <ArrowIcon />
                    </span>
                  </a>
                  <a href={at("/contractors")} className="inline-flex items-center gap-2 px-2 py-3 text-[15.5px] font-semibold text-navy underline underline-offset-4 hover:text-orange">
                    {H.register}
                    <ArrowIcon className="size-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <KeyFigures items={UI_JA.figures.items} notes={UI_JA.figures.notes}>
            <FactsRow facts={JP.facts} />
            {/* The purpose and the mission (Samuel, 30 Nov 2026), and his question, one quiet line. */}
            <p className="mt-4 px-1 text-[14.5px] leading-relaxed">
              <span className="font-semibold text-navy">{JP.hero.purpose}</span> <span className="font-bold text-orange-deep">{JP.hero.mission}</span>{" "}
              <a href={at("/human")} className="font-semibold text-navy underline underline-offset-4 hover:text-orange">
                {JP.human.cta} →
              </a>
            </p>
          </KeyFigures>
          <PhaseNotice row className="mt-10" />
        </section>

        {/* The problem, from published data. */}
        <section id="problem" aria-labelledby="problem-title" className="scroll-mt-16 pt-16 lg:pt-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <Label>{UI_JA.problem.label}</Label>
            <Title id="problem-title">{UI_JA.problem.title}</Title>
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {UI_JA.problem.items.map((p, i) => (
                <li key={p.label} data-reveal style={delay(i)} className="flex flex-col rounded-2xl bg-white p-7 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10">
                  <p className="text-[15px] font-bold text-navy">{p.label}</p>
                  <p className="font-display mt-3 flex items-baseline gap-1 text-navy">
                    <span className="text-[56px] leading-none">{p.value}</span>
                    <span className="text-[22px]">{p.unit}</span>
                  </p>
                  <p className="mt-4 text-[15px] leading-relaxed text-ink/85">{p.text}</p>
                  <p className="mt-auto pt-4 text-[12.5px] leading-relaxed text-mute">
                    {p.href ? (
                      <a href={p.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-navy">
                        {p.source}
                      </a>
                    ) : (
                      p.source
                    )}
                  </p>
                </li>
              ))}
            </ul>
            <p className="font-display mt-10 text-[22px] leading-relaxed text-navy sm:text-[26px]">{UI_JA.problem.answer}</p>
          </div>
        </section>

        {/* Three steps, then the one action again. */}
        <section id="steps" aria-labelledby="steps-title" className="scroll-mt-16 py-16 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <Label>{UI_JA.steps.label}</Label>
            <Title id="steps-title">{UI_JA.steps.title}</Title>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {UI_JA.steps.items.map((s, i) => (
                <li key={s.title} data-reveal style={delay(i)} className="flex flex-col rounded-2xl bg-white p-7 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10">
                  <p className="flex items-center gap-3">
                    <span className="font-display grid size-10 place-items-center rounded-full bg-navy text-[18px] text-white">{i + 1}</span>
                    <span className="font-display text-[24px] text-navy">{s.title}</span>
                    <span className="ml-auto rounded-full bg-sky px-3 py-1 text-[13px] font-bold text-orange">{s.tag}</span>
                  </p>
                  <p className="mt-4 text-[15.5px] leading-relaxed text-ink/85">{s.text}</p>
                </li>
              ))}
            </ol>
            <ul className="mt-6 space-y-2 text-[15px] leading-relaxed text-ink/85">
              {jpAiOn() && <li className="font-semibold text-navy">{UI_JA.steps.ai}</li>}
              <li>{UI_JA.steps.contract}</li>
            </ul>
            {/* Trust without a track record or an office in Japan: three rules the site keeps. */}
            <div className="mt-10 rounded-2xl bg-sky p-6 ring-1 ring-navy/10 sm:p-8">
              <p className="font-display text-[22px] leading-snug text-navy sm:text-[24px]">{UI_JA.trust.title}</p>
              <ul className="mt-5 grid gap-4 md:grid-cols-3">
                {UI_JA.trust.items.map((x) => (
                  <li key={x.title} className="rounded-xl bg-white p-5 ring-1 ring-navy/10">
                    <p className="text-[16px] font-bold text-navy">{x.title}</p>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-ink/85">{x.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Cta href={at("/consult")}>{H.cta}</Cta>
              <a href={at("/process")} className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-navy underline underline-offset-4 hover:text-orange">
                {UI_JA.steps.more} <ArrowIcon className="size-4" />
              </a>
            </div>
          </div>
        </section>

        {/* The fee: free for the client; for the contractor, only once it is paid. */}
        <section id="fees" aria-labelledby="fees-title" className="scroll-mt-16 bg-mist py-16 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <Label>{JP.fees.label}</Label>
            <Title id="fees-title">{JP.fees.title}</Title>
            <div className="mt-10">
              <FeeFlow {...UI_JA.feeFlow} />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 py-20 lg:py-28">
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
        <section id="company" aria-labelledby="company-title" className="bg-mist py-20 lg:py-24">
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
