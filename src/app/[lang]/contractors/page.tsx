import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { ContractorForm } from "@/components/jp/JpForms";
import { SideSteps } from "@/components/jp/SideSteps";
import { Card, PageHead, Shell } from "@/components/Shell";
import { jpMatchingOn } from "@/lib/jp/flags";
import { jpMeta, jpOnly } from "@/lib/jp/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/contractors">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return jpMeta("/contractors", JP.meta.contractorsTitle, JP.meta.contractorsDescription);
}

/** 協力会社登録 (28 Nov 2026): an independent Japanese business registers its capabilities, coverage and licences. */
export default async function Contractors({ params }: PageProps<"/[lang]/contractors">) {
  const { lang } = await params;
  jpOnly(lang);
  const t = getDictionary("ja");
  const c = JP.contractors;
  return (
    <Shell lang="ja" t={t} current="/contractors">
      <PageHead lang="ja" t={t} path="/japan" label={c.label} title={c.title} intro={c.intro} />
      <section className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_2fr] lg:gap-14 lg:py-16">
        <SideSteps title={c.asideTitle} steps={jpMatchingOn() ? c.steps : c.stepsNow}>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-navy/10">
            <p className="text-[14.5px] font-bold text-navy">{c.docsTitle}</p>
            <ul className="mt-3 space-y-1.5 text-[14px] text-ink/80">
              {c.docs.map((d) => (
                <li key={d}>・{d}</li>
              ))}
            </ul>
          </div>
        </SideSteps>
        <Card>
          <ContractorForm f={t.form} />
        </Card>
      </section>
    </Shell>
  );
}
