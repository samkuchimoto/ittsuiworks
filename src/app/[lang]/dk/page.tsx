import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { DKTool } from "@/components/dk/DKTool";
import { DKValidation } from "@/components/dk/DKValidation";
import { getDictionary } from "@/content";
import { DKS } from "@/content/dk-site";
import { analyze, canonical, parseCSV, parseConfig } from "@/lib/dk/engine";
import { V1_EXAMPLE } from "@/lib/dk/examples";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/dk">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: DKS.metaTitle,
    description: DKS.metaDescription,
    alternates: { canonical: `${SITE_URL}/dk` },
    openGraph: { type: "website", siteName: "Ittsui Works", url: `${SITE_URL}/dk`, title: DKS.metaTitle, description: DKS.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * DK (10 Dec 2026): Discovering something new, Knowing when it is wrong. English only. The page opens on test V1's
 * measured collisions, analysed here with the same engine the browser and the API use, so the first view needs no
 * script and its hash matches the browser's.
 */
export default async function DKPage({ params }: PageProps<"/[lang]/dk">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/dk");
  const t = getDictionary("en");
  const parsed = parseCSV(readFileSync(path.join(process.cwd(), "public", V1_EXAMPLE.csv), "utf8"));
  if (!parsed.ok) throw new Error("V1 table");
  const cfg = parseConfig(V1_EXAMPLE.config, parsed.table);
  if (!cfg.ok) throw new Error(cfg.errors.join("; "));
  const report = analyze(parsed.table, cfg.config);
  const sha = createHash("sha256").update(canonical(report)).digest("hex");
  return (
    <Shell lang="en" t={t} current="/dk">
      <Paper label={DKS.label} title={DKS.title} intro={DKS.intro}>
        <DKTool initial={{ report, sha }} columns={parsed.table.columns} />
        <DKValidation />
      </Paper>
    </Shell>
  );
}
