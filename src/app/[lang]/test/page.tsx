import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { ContactTool } from "@/components/test/ContactTool";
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
 * the browser and the API use, so the first view needs no script and the hash matches the browser's.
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
        <ContactTool initial={{ evaluation, trace, sha }} />
        <Validation />
      </Paper>
    </Shell>
  );
}
