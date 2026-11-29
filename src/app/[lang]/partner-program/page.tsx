import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { AgentForm } from "@/components/jp/JpForms";
import { SideSteps } from "@/components/jp/SideSteps";
import { Card, PageHead, Shell } from "@/components/Shell";
import { COUNTRY_CODES, countryName } from "@/lib/countries";
import { PARTNER_RULES } from "@/lib/jp/copy";
import { jpMatchingOn } from "@/lib/jp/flags";
import { jpMeta, jpOnly } from "@/lib/jp/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/partner-program">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return jpMeta("/partner-program", JP.meta.partnersTitle, JP.meta.partnersDescription);
}

/** 紹介・代理店パートナー (28 Nov 2026): Japanese agencies, consultants and business-development partners apply. */
export default async function PartnerProgram({ params }: PageProps<"/[lang]/partner-program">) {
  const { lang } = await params;
  jpOnly(lang);
  const t = getDictionary("ja");
  const c = JP.partners;
  // Every country but Japan, for partners abroad (international commercial partnerships, 29 Nov 2026).
  const countries = COUNTRY_CODES.filter((code) => code !== "JP")
    .map((code) => [code, countryName(code, "ja")] as [string, string])
    .sort((a, b) => a[1].localeCompare(b[1], "ja"));
  return (
    <Shell lang="ja" t={t} current="/partner-program">
      <PageHead lang="ja" t={t} path="/japan" label={c.label} title={c.title} intro={c.intro} />
      <section className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_2fr] lg:gap-14 lg:py-16">
        <SideSteps title={c.asideTitle} steps={jpMatchingOn() ? c.steps : c.stepsNow}>
          <div className="rounded-2xl bg-white p-6 text-[14px] leading-relaxed text-ink/80 ring-1 ring-navy/10">
            <p>{c.honest}</p>
            <p className="mt-3 font-semibold text-navy">{c.overseas}</p>
            <p lang="en" className="mt-1">{c.overseasEn}</p>
            <a href={c.overseasLink.href} lang="en" hrefLang="en" className="mt-2 inline-flex font-semibold text-navy underline underline-offset-4 hover:text-orange">
              {c.overseasLink.label} →
            </a>
            <ul className="mt-3 space-y-1.5">
              {PARTNER_RULES.map((r) => (
                <li key={r}>・{r}</li>
              ))}
            </ul>
          </div>
        </SideSteps>
        <Card>
          <AgentForm f={t.form} countries={countries} />
        </Card>
      </section>
    </Shell>
  );
}
