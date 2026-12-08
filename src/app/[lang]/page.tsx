import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResearchHome } from "@/components/ResearchHome";
import { getDictionary } from "@/content";
import { IMAGERY } from "@/content/imagery";
import { RESEARCH } from "@/content/research-site";
import { alternates } from "@/lib/seo";
import { isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const M = RESEARCH[lang].meta;
  return {
    title: M.title,
    description: M.description,
    alternates: alternates(lang, "/"),
    openGraph: { title: M.title, description: M.description, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630, alt: IMAGERY[lang].ogAlt }] },
  };
}

/**
 * Both languages (Samuel, 8 Dec 2026, founder-approved): the research and invention mission. Before: the HDPH-SE3
 * kernel landing (English, now /kernel) and the partner-company platform (Japanese, now /ja/services).
 */
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <ResearchHome t={getDictionary(lang)} lang={lang} />;
}
