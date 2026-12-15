import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { ContactTool } from "@/components/test/ContactTool";
import { SimpleContact } from "@/components/test/SimpleContact";
import { Validation } from "@/components/test/Validation";
import { getDictionary } from "@/content";
import { TEST } from "@/content/test-site";
import { EXAMPLES, canonical, evaluate } from "@/lib/contact/engine";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/test">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: TEST.metaTitle,
    description: TEST.metaDescription,
    alternates: { canonical: `${SITE_URL}/test` },
    openGraph: { type: "website", siteName: "Ittsui Works", url: `${SITE_URL}/test`, title: TEST.metaTitle, description: TEST.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * Ittsui Test · Contact (9 Dec 2026): the first product of Ittsui Test, a self-serve evaluation of robot-to-body contact
 * with the robot's reaction in the loop. English only. The page opens on Example B, computed here with the same engine
 * the browser and the API use, so the first view needs no script and the hash matches the browser's. A plain-words
 * layer comes first (the founder, 15 Dec 2026): two sliders on example B, the force against the limit and the usual
 * estimate; the full tool follows unchanged.
 */
export default async function TestPage({ params }: PageProps<"/[lang]/test">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/test");
  const t = getDictionary("en");
  const { evaluation, trace } = evaluate(EXAMPLES[1]);
  const sha = createHash("sha256").update(canonical(evaluation)).digest("hex");
  return (
    <Shell lang="en" t={t} current="/test">
      <Paper label={TEST.label} title={TEST.title} intro={TEST.intro}>
        <div className="-mt-4">
          <SimpleContact />
        </div>
        <section id="tool" aria-labelledby="tool-title" className="mt-14 scroll-mt-20">
          <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">{TEST.label}</p>
          <h2 id="tool-title" className="font-display mt-2 text-[30px] leading-tight sm:text-[38px]">{TEST.simple.full}</h2>
          <p className="mb-8 mt-3 max-w-[46rem] text-[16px] leading-relaxed text-[#121417]/70">{TEST.fullIntro}</p>
          <ContactTool initial={{ evaluation, trace, sha }} />
        </section>
        <Validation />
      </Paper>
    </Shell>
  );
}
