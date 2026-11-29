import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DealOrder } from "@/components/DealOrder";
import { CheckIcon, ShieldIcon } from "@/components/Icons";
import { Rich } from "@/components/Rich";
import { Shell } from "@/components/Shell";
import { Cta, Label } from "@/components/Typo";
import { getDictionary } from "@/content";
import { DEAL } from "@/content/deal";
import { JAPAN_EN as J } from "@/content/japan-en";
import { COUNTRY_CODES, countryName } from "@/lib/countries";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/japan">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: J.metaTitle,
    description: J.metaDescription,
    alternates: { canonical: `${SITE_URL}/japan` },
    openGraph: { type: "website", siteName: "Ittsui Works", url: `${SITE_URL}/japan`, title: J.metaTitle, description: J.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * Ittsui Works Japan for companies outside Japan (Samuel, 30 Nov 2026: a page a non-Japanese company would pay on
 * today). The problem, the offer, what is delivered and when, how payment works, then the same verified order form as
 * /deal. English only: /ja/japan sends visitors here, and the proxy never sends /japan to Japanese. The language switch
 * on the Japan-only Japanese pages leads here.
 */
export default async function Japan({ params }: PageProps<"/[lang]/japan">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/japan");
  const t = getDictionary("en");
  const countries: [string, string][] = [
    ["US", "United States"],
    ...COUNTRY_CODES.filter((c) => c !== "US")
      .map((c) => [c, countryName(c, "en")] as [string, string])
      .sort((a, b) => a[1].localeCompare(b[1], "en")),
  ];
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: J.faq.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };

  return (
    <Shell lang="en" t={t} current="/japan">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />

      {/* 1. The promise */}
      <section className="relative overflow-hidden bg-sky">
        <div aria-hidden="true" className="blueprint absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_35%,transparent_80%)]" />
        <div className="relative mx-auto max-w-[1280px] px-4 pb-10 pt-10 sm:px-8 lg:pb-14 lg:pt-14">
          <div className="flex justify-end">
            <a href={J.japanese.link} lang="ja" hrefLang="ja" className="rounded-full bg-white/95 px-4 py-2 text-[14px] font-semibold text-navy ring-1 ring-navy/10 hover:ring-navy">
              {J.japanese.label}
            </a>
          </div>
          <div className="mt-4 max-w-[960px]">
            <Label>{J.eyebrow}</Label>
            <h1 className="font-display mt-4 text-[34px] leading-[1.08] text-navy sm:text-[44px] lg:text-[54px]">{J.title}</h1>
            <p className="mt-5 max-w-[46rem] text-[17.5px] leading-relaxed text-ink/80">{J.intro}</p>
            <p className="mt-3 max-w-[46rem] text-[15.5px] font-bold leading-snug text-orange-deep">{J.mission}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <Cta href="#order" className="self-start sm:self-auto">
                {DEAL.cta}
              </Cta>
              <a href="#how" className="text-[15px] font-semibold text-navy underline underline-offset-4 hover:text-orange-deep">
                {J.steps.label}
              </a>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
              {J.facts.map((fact) => (
                <li key={fact} className="flex items-center gap-2 text-[14.5px] font-semibold text-navy">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white text-navy ring-1 ring-navy/10">
                    <CheckIcon className="size-3" />
                  </span>
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. The problem */}
      <section aria-labelledby="problem-title" className="bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
          <Label>{J.problem.label}</Label>
          <h2 id="problem-title" className="font-display mt-4 max-w-[900px] text-[30px] leading-[1.1] text-navy sm:text-[38px]">
            {J.problem.title}
          </h2>
          <ul className="mt-8 grid gap-4 lg:grid-cols-3">
            {J.problem.items.map((item) => (
              <li key={item.title} className="rounded-2xl bg-mist p-6 ring-1 ring-navy/10">
                <p className="text-[17px] font-bold text-navy">{item.title}</p>
                <p className="mt-2 text-[15.5px] leading-relaxed text-ink/80">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. The offer and what is delivered */}
      <section aria-label={J.offer.tag} className="bg-mist">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-4 py-12 sm:px-8 lg:grid-cols-2 lg:py-16">
          <article aria-labelledby="offer-title" className="rounded-2xl bg-white p-6 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="offer-title" className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-orange">
                {J.offer.tag}
              </h2>
              <span className="rounded-full bg-sky px-3 py-1 text-[12.5px] font-semibold text-navy ring-1 ring-navy/10">{J.offer.badge}</span>
            </div>
            <p className="font-display mt-5 text-[46px] leading-none text-navy lg:text-[54px]">{J.offer.big}</p>
            <p className="mt-2 text-[15.5px] font-semibold text-navy">{J.offer.sub}</p>
            <span aria-hidden="true" className="mt-5 block h-0.5 w-10 bg-orange" />
            <dl className="mt-4">
              {J.offer.rows.map((row) => (
                <div
                  key={row.label}
                  className={`grid gap-1 py-3.5 sm:grid-cols-[9rem_1fr] sm:gap-5 ${"deal" in row && row.deal ? "my-1 rounded-xl bg-sky px-4 ring-1 ring-navy/10" : "border-b border-line last:border-0"}`}
                >
                  <dt className="text-[12px] font-bold uppercase tracking-[0.12em] text-mute sm:pt-[3px]">{row.label}</dt>
                  <dd className="text-[15.5px] leading-relaxed text-ink/85">
                    <Rich text={row.text} />
                  </dd>
                </div>
              ))}
            </dl>
          </article>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-navy/10 sm:p-8">
            <Label>{J.report.label}</Label>
            <h2 className="font-display mt-4 text-[28px] leading-tight text-navy sm:text-[32px]">{J.report.title}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink/80">{J.report.intro}</p>
            <ul className="mt-5 space-y-3">
              {J.report.items.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-relaxed">
                  <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-sky text-navy">
                    <CheckIcon className="size-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. How it works, and the order */}
      <section id="how" aria-labelledby="how-title" className="relative scroll-mt-16 overflow-hidden bg-navy text-white">
        <div aria-hidden="true" className="blueprint-dark absolute inset-0" />
        <div className="relative mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
          <Label light>{J.steps.label}</Label>
          <h2 id="how-title" className="font-display mt-4 text-[30px] leading-[1.1] sm:text-[38px]">
            {J.steps.title}
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 min-[1100px]:grid-cols-3">
            {J.steps.items.map((step, i) => (
              <li key={step.title} className="rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/15">
                <p className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-amber text-[15px] font-bold text-navy-deep">{i + 1}</span>
                  <span className="text-[17px] font-semibold">{step.title}</span>
                </p>
                <p className="mt-2 text-[13px] font-bold uppercase tracking-[0.12em] text-amber">{step.when}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-white/80">{step.text}</p>
              </li>
            ))}
          </ol>
          <DealOrder countries={countries} only="japan" />
        </div>
      </section>

      {/* 5. Honesty, limits, questions */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-4 py-12 sm:px-8 lg:grid-cols-2 lg:py-16">
          <div className="space-y-6">
            <div className="rounded-2xl bg-sky p-6 ring-1 ring-navy/10 sm:p-8">
              <p className="font-display text-[26px] leading-tight text-navy">{J.honest.title}</p>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink/85">{J.honest.text}</p>
            </div>
            <div className="rounded-2xl bg-white p-6 ring-1 ring-line sm:p-8">
              <p className="text-[17px] font-bold text-navy">{J.notDo.title}</p>
              <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink/80">
                {J.notDo.items.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <Label>FAQ</Label>
            <dl className="mt-5 space-y-5">
              {J.faq.map((item) => (
                <div key={item.q} className="rounded-2xl bg-mist p-5 ring-1 ring-navy/10">
                  <dt className="text-[16px] font-bold text-navy">{item.q}</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-ink/80">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 6. Who you pay */}
      <section aria-labelledby="who-title" className="bg-mist">
        <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:py-12">
          <h2 id="who-title" className="font-display text-[26px] text-navy">
            {J.company.title}
          </h2>
          <dl className="mt-5 overflow-hidden rounded-2xl bg-white ring-1 ring-line">
            {J.company.rows.map(([k, v]) => (
              <div key={k} className="grid border-b border-line last:border-b-0 sm:grid-cols-[200px_1fr]">
                <dt className="bg-sky px-6 pb-1 pt-4 text-[14.5px] font-bold text-navy sm:py-4">{k}</dt>
                <dd className="px-6 pb-4 pt-1 text-[15px] leading-relaxed sm:py-4">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex gap-4">
            <ShieldIcon className="mt-0.5 size-6 shrink-0 text-navy" />
            <p className="text-[14px] leading-relaxed text-mute">
              {DEAL.safety}{" "}
              <a href={DEAL.verify.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline underline-offset-2">
                {DEAL.verify.text}
              </a>
            </p>
          </div>
          <p lang="ja" className="mt-6 text-[15px] text-navy">
            {J.japanese.text}{" "}
            <a href={J.japanese.link} className="font-semibold underline underline-offset-4">
              {J.japanese.label}
            </a>
          </p>
        </div>
      </section>
    </Shell>
  );
}
