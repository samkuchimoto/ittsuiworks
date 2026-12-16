import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { DKTool } from "@/components/dk/DKTool";
import { DKValidation } from "@/components/dk/DKValidation";
import { PlantFlaw } from "@/components/dk/PlantFlaw";
import { getDictionary } from "@/content";
import { DKS } from "@/content/dk-site";
import { DKS_JA } from "@/content/dk-site-ja";
import { analyze, canonical, parseCSV, parseConfig } from "@/lib/dk/engine";
import { V1_EXAMPLE } from "@/lib/dk/examples";
import { alternates } from "@/lib/seo";
import { SITE_URL, isLocale, pathFor } from "@/lib/site";
import { appLd } from "@/lib/structured";

export async function generateMetadata({ params }: PageProps<"/[lang]/dk">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const D = lang === "ja" ? DKS_JA : DKS;
  const url = `${SITE_URL}${pathFor(lang, "/dk")}`;
  return {
    title: D.metaTitle,
    description: D.metaDescription,
    alternates: alternates(lang, "/dk"),
    openGraph: { type: "website", siteName: "Ittsui Works", url, title: D.metaTitle, description: D.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * DK (10 Dec 2026): Discovering something new, Knowing when it is wrong. English and Japanese (16 Dec 2026), the same tool. The page opens on test V1's
 * measured collisions, analysed here with the same engine the browser and the API use, so the first view needs no
 * script and its hash matches the browser's. It opens on "Plant a flaw" (15 Dec 2026): the visitor knows the answer and
 * sees whether DK finds it.
 */
export default async function DKPage({ params }: PageProps<"/[lang]/dk">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const D = lang === "ja" ? DKS_JA : DKS;
  const t = getDictionary(lang);
  const parsed = parseCSV(readFileSync(path.join(process.cwd(), "public", V1_EXAMPLE.csv), "utf8"));
  if (!parsed.ok) throw new Error("V1 table");
  const cfg = parseConfig(V1_EXAMPLE.config, parsed.table);
  if (!cfg.ok) throw new Error(cfg.errors.join("; "));
  const report = analyze(parsed.table, cfg.config);
  const sha = createHash("sha256").update(canonical(report)).digest("hex");
  return (
    <Shell lang={lang} t={t} current="/dk">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd(lang, D.metaTitle, D.metaDescription, "/dk", "/api/v1/dk")) }} />
      <Paper label={D.label} title={D.title} intro={D.intro}>
        <div className="-mt-4">
          <PlantFlaw lang={lang} />
        </div>
        <h2 id="own" className="font-display mb-6 mt-16 scroll-mt-20 text-[30px] leading-tight sm:text-[38px]">{D.plant.own}</h2>
        <DKTool initial={{ report, sha }} columns={parsed.table.columns} lang={lang} />
        <DKValidation lang={lang} />
      </Paper>
    </Shell>
  );
}
