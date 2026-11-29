import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { ProjectForm } from "@/components/jp/JpForms";
import { SideSteps } from "@/components/jp/SideSteps";
import { Card, PageHead, Shell } from "@/components/Shell";
import { jpMatchingOn } from "@/lib/jp/flags";
import { jpMeta, jpOnly } from "@/lib/jp/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/consult">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return jpMeta("/consult", JP.meta.consultTitle, JP.meta.consultDescription);
}

/** 案件のご相談 (28 Nov 2026): a Japanese company describes commercial work; no account, no budget required. */
export default async function Consult({ params }: PageProps<"/[lang]/consult">) {
  const { lang } = await params;
  jpOnly(lang);
  const t = getDictionary("ja");
  const c = JP.consult;
  return (
    <Shell lang="ja" t={t} current="/consult">
      <PageHead lang="ja" t={t} path="/japan" label={c.label} title={c.title} intro={jpMatchingOn() ? c.intro : c.introNow} />
      <section className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_2fr] lg:gap-14 lg:py-16">
        <SideSteps title={c.asideTitle} steps={jpMatchingOn() ? c.steps : c.stepsNow}>
          <div className="rounded-2xl bg-orange/10 p-6 text-[14.5px] leading-relaxed text-orange-deep">
            <p className="font-bold">{c.refuseTitle}</p>
            <p className="mt-2">{c.refuse}</p>
          </div>
        </SideSteps>
        <Card>
          <ProjectForm f={t.form} listing={jpMatchingOn()} />
        </Card>
      </section>
    </Shell>
  );
}
