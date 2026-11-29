import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CheckIcon } from "@/components/Icons";
import { PhysicalAiForm } from "@/components/PhysicalAiForm";
import { Shell } from "@/components/Shell";
import { Cta, Label } from "@/components/Typo";
import { getDictionary } from "@/content";
import { PHYSICAL_AI as P } from "@/content/physical-ai";
import { COUNTRY_CODES, countryName } from "@/lib/countries";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/physical-ai">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: P.metaTitle,
    description: P.metaDescription,
    alternates: { canonical: `${SITE_URL}/physical-ai` },
    openGraph: { type: "website", siteName: "Ittsui Works", url: `${SITE_URL}/physical-ai`, title: P.metaTitle, description: P.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * The human force of physical AI (Samuel, 30 Nov 2026): the direction, the four kinds of work, the four ways to order
 * today in the two test markets, and the Field Data pilot with its form. English only; the proxy never sends it to /ja.
 */
export default async function PhysicalAi({ params }: PageProps<"/[lang]/physical-ai">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/physical-ai");
  const t = getDictionary("en");
  const countries: [string, string][] = [
    ["US", "United States"],
    ["JP", "Japan"],
    ...COUNTRY_CODES.filter((c) => c !== "US" && c !== "JP")
      .map((c) => [c, countryName(c, "en")] as [string, string])
      .sort((a, b) => a[1].localeCompare(b[1], "en")),
  ];

  return (
    <Shell lang="en" t={t} current="/physical-ai">
      {/* 1. The direction */}
      <section className="relative overflow-hidden bg-navy-deep text-white">
        <div aria-hidden="true" className="blueprint-dark absolute inset-0" />
        <div className="relative mx-auto max-w-[1280px] px-4 pb-12 pt-12 sm:px-8 lg:pb-16 lg:pt-16">
          <Label light>{P.eyebrow}</Label>
          <h1 className="font-display mt-4 max-w-[1000px] text-[36px] leading-[1.08] sm:text-[50px] lg:text-[64px]">{P.title}</h1>
          <p className="font-display mt-5 max-w-[900px] text-[24px] leading-snug text-amber sm:text-[30px]">{P.answer}</p>
          <p className="mt-6 max-w-[48rem] text-[17.5px] leading-relaxed text-white/80">{P.intro}</p>
          <p className="mt-4 max-w-[48rem] text-[16px] font-bold leading-snug text-amber">{P.mission}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <Cta href="#order" className="self-start sm:self-auto">
              {P.cta}
            </Cta>
            <Cta href="/human" tone="white" className="self-start sm:self-auto">
              {P.check}
            </Cta>
            <a href="#pilot" className="text-[15px] font-semibold text-white underline underline-offset-4 hover:text-amber">
              {P.pilot.label}
            </a>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {P.facts.map((f) => (
              <li key={f.big} className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/15">
                <p className="font-display text-[40px] leading-none text-amber">{f.big}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-white/85">{f.text}</p>
                <a href={f.href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[13px] text-white/60 underline underline-offset-2 hover:text-white">
                  {f.source}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. What remains human (Samuel, 30 Nov 2026: the human response to physical AI) */}
      <section aria-labelledby="human-title" className="bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
          <Label>{P.human.label}</Label>
          <h2 id="human-title" className="font-display mt-4 max-w-[900px] text-[30px] leading-[1.1] text-navy sm:text-[38px]">
            {P.human.title}
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {P.human.items.map((item, i) => (
              <li key={item.tag} className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10">
                <p className="flex items-center gap-2 text-[12px] font-bold tracking-[0.14em] text-orange">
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

      {/* 3. The force */}
      <section aria-labelledby="force-title" className="bg-mist">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
          <Label>{P.force.label}</Label>
          <h2 id="force-title" className="font-display mt-4 max-w-[900px] text-[30px] leading-[1.1] text-navy sm:text-[38px]">
            {P.force.title}
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {P.force.items.map((item) => (
              <li key={item.tag} className="rounded-2xl bg-mist p-6 ring-1 ring-navy/10">
                <p className="text-[12.5px] font-bold tracking-[0.14em] text-orange">{item.tag}</p>
                <p className="mt-3 text-[18px] font-bold leading-snug text-navy">{item.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Order today */}
      <section id="order" aria-labelledby="order-title" className="scroll-mt-16 bg-mist">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
          <Label>{P.order.label}</Label>
          <h2 id="order-title" className="font-display mt-4 text-[30px] leading-[1.1] text-navy sm:text-[38px]">
            {P.order.title}
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {P.order.items.map((item) => (
              <li key={item.title} className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10">
                <p className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-mute">{item.market}</p>
                <p className="mt-2 text-[18px] font-bold text-navy">{item.title}</p>
                <p className="font-display mt-4 text-[40px] leading-none text-navy">{item.price}</p>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink/80">{item.unit}</p>
                <div className="mt-auto pt-6">
                  <Cta href={item.href} tone="navy">
                    {item.cta}
                  </Cta>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. People whose work is changing */}
      <section aria-labelledby="people-title" className="bg-navy text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
          <Label light>{P.people.label}</Label>
          <h2 id="people-title" className="font-display mt-4 text-[30px] leading-[1.1] sm:text-[38px]">
            {P.people.title}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {P.people.items.map((item) => (
              <li key={item.title} className="flex flex-col rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/15">
                <p className="text-[18px] font-bold">{item.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-white/80">{item.text}</p>
                <div className="mt-auto pt-6">
                  <Cta href={item.href} tone="orange">
                    {item.cta}
                  </Cta>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. The Field Data pilot and the form */}
      <section id="pilot" aria-labelledby="pilot-title" className="scroll-mt-16 bg-white">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:py-16">
          <div>
            <Label>{P.pilot.label}</Label>
            <h2 id="pilot-title" className="font-display mt-4 text-[30px] leading-[1.1] text-navy sm:text-[38px]">
              {P.pilot.title}
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink/80">{P.pilot.intro}</p>
            {[P.pilot.companies, P.pilot.technicians].map((col) => (
              <div key={col.title} className="mt-6 rounded-2xl bg-mist p-6 ring-1 ring-navy/10">
                <p className="text-[17px] font-bold text-navy">{col.title}</p>
                <ul className="mt-3 space-y-2">
                  {col.points.map((point) => (
                    <li key={point} className="flex gap-2.5 text-[15px] leading-relaxed">
                      <span className="mt-1 grid size-4 shrink-0 place-items-center rounded-full bg-sky text-navy">
                        <CheckIcon className="size-2.5" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="mt-6 rounded-xl bg-sky px-5 py-4 text-[15px] font-semibold leading-relaxed text-navy ring-1 ring-navy/10">{P.pilot.honest}</p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10 sm:p-9">
            <h2 className="font-display text-[28px] leading-tight text-navy sm:text-[32px]">{P.form.title}</h2>
            <p className="mt-2 text-[15.5px] text-mute">{P.form.intro}</p>
            <div className="mt-6">
              <PhysicalAiForm countries={countries} />
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
