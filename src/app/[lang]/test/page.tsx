import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { ContactTool } from "@/components/test/ContactTool";
import { SimpleContact } from "@/components/test/SimpleContact";
import { Validation } from "@/components/test/Validation";
import { getDictionary } from "@/content";
import { TEST } from "@/content/test-site";
import { TEST_JA } from "@/content/test-site-ja";
import { EXAMPLES, canonical, evaluate } from "@/lib/contact/engine";
import { alternates } from "@/lib/seo";
import { SITE_URL, isLocale, pathFor } from "@/lib/site";
import { appLd } from "@/lib/structured";

export async function generateMetadata({ params }: PageProps<"/[lang]/test">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const T = lang === "ja" ? TEST_JA : TEST;
  const url = `${SITE_URL}${pathFor(lang, "/test")}`;
  return {
    title: T.metaTitle,
    description: T.metaDescription,
    alternates: alternates(lang, "/test"),
    openGraph: { type: "website", siteName: "Ittsui Works", url, title: T.metaTitle, description: T.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * Ittsui Test · Contact (9 Dec 2026): the first product of Ittsui Test, a self-serve evaluation of robot-to-body contact
 * with the robot's reaction in the loop. English and Japanese (16 Dec 2026), the same tool. The page opens on Example B, computed here with the same engine
 * the browser and the API use, so the first view needs no script and the hash matches the browser's. A plain-words
 * layer comes first (the founder, 15 Dec 2026): two sliders on example B, the force against the limit and the usual
 * estimate; the full tool follows unchanged.
 */
export default async function TestPage({ params }: PageProps<"/[lang]/test">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const T = lang === "ja" ? TEST_JA : TEST;
  const t = getDictionary(lang);
  const { evaluation, trace } = evaluate(EXAMPLES[1]);
  const sha = createHash("sha256").update(canonical(evaluation)).digest("hex");
  return (
    <Shell lang={lang} t={t} current="/test">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd(lang, T.metaTitle, T.metaDescription, "/test", "/api/v1/contact")) }} />
      <Paper label={T.label} title={T.title} intro={T.intro}>
        <div className="-mt-4">
          <SimpleContact lang={lang} />
        </div>
        <section id="tool" aria-labelledby="tool-title" className="mt-14 scroll-mt-20">
          <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">{T.label}</p>
          <h2 id="tool-title" className="font-display mt-2 text-[30px] leading-tight sm:text-[38px]">{T.simple.full}</h2>
          <p className="mb-8 mt-3 max-w-[46rem] text-[16px] leading-relaxed text-[#121417]/70">{T.fullIntro}</p>
          <ContactTool initial={{ evaluation, trace, sha }} lang={lang} />
        </section>
        <Validation lang={lang} />
      </Paper>
    </Shell>
  );
}
