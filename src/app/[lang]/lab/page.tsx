import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { H2, Hash, Paper } from "@/components/hdph/Paper";
import { DeployLab } from "@/components/lab/DeployLab";
import { ImpactLab } from "@/components/lab/ImpactLab";
import { Stage } from "@/components/lab/Stage";
import { getDictionary } from "@/content";
import { IMPACT_LAB } from "@/content/impact-lab";
import { L1, L3 } from "@/content/research-site";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/lab">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const T = IMPACT_LAB[lang];
  return {
    title: T.metaTitle,
    description: T.metaDescription,
    alternates: alternates(lang, "/lab"),
    openGraph: { type: "website", siteName: "Ittsui Works", title: T.metaTitle, description: T.metaDescription, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * Impact lab (8 Dec 2026): a working instrument. Open physics runs in the browser; the learned materials are
 * outcomes of the private L1 method; the second instrument shows the same pad adapting in new jobs (L3). Method (at a level that protects the mechanism), evidence, limits and uses.
 * 15 Dec 2026 (the founder: further in UX, visuals, immersion, live testing): the stage (aim on the pad, live force,
 * slow motion, full screen) and the public record "Find where it fails" open the page.
 */
export default async function Lab({ params }: PageProps<"/[lang]/lab">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const T = IMPACT_LAB[lang];
  const list = (items: string[]) => (
    <ul className="mt-4 max-w-[56rem] list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#121417]/80">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
  return (
    <Shell lang={lang} t={t} current="/lab">
      <Paper lang={lang} path="/lab" label={T.label} title={T.title} intro={T.intro}>
        <div className="-mt-4">
          <Stage lang={lang} />
        </div>
        <div className="mt-10">
          <ImpactLab lang={lang} />
        </div>
        <DeployLab lang={lang} />

        <H2>{T.methodTitle}</H2>
        {list(T.method)}

        <H2>{T.evidenceTitle}</H2>
        <ul className="mt-4 max-w-[56rem] space-y-3 text-[15px] leading-relaxed text-[#121417]/80">
          {T.evidence.map((e) => (
            <li key={e.text}>
              {e.text}{" "}
              {e.href && (
                <a href={pathFor(lang, e.href)} className="font-semibold underline underline-offset-2">
                  {e.link} →
                </a>
              )}
            </li>
          ))}
          <li className="pt-1">
            <span className="text-[13.5px] text-[#121417]/60">L1 lock (SHA-256) </span>
            <Hash value={L1.lockSha} />
          </li>
          <li>
            <span className="text-[13.5px] text-[#121417]/60">L3 lock (SHA-256) </span>
            <Hash value={L3.lockSha} />
          </li>
        </ul>

        <H2>{T.limitsTitle}</H2>
        {list(T.limits)}

        <H2>{T.usesTitle}</H2>
        {list(T.uses)}
      </Paper>
    </Shell>
  );
}
