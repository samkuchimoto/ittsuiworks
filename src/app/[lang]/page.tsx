import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { ModelHome } from "@/components/ModelHome";
import { KernelHome } from "@/components/hdph/KernelHome";
import { withJapanPlatform } from "@/content/jp-platform";
import { SITE_MODEL, withModelSite } from "@/content/model-site";
import { jpSiteOn } from "@/lib/jp/flags";
import { alternates } from "@/lib/seo";
import { isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  // Japan platform (28 Nov 2026): the Japanese home page becomes the B2B platform while the Japanese site is on (JP_SITE).
  // Ittsui Works as a computational modelling company (6 Dec 2026): one home page for both languages.
  const M = SITE_MODEL[lang].meta;
  return {
    title: M.title,
    description: M.description,
    alternates: alternates(lang, "/"),
    openGraph: { title: M.title, description: M.description, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630, alt: getDictionary(lang).hero.images[0].alt }] },
    ...(lang === "ja" && jpSiteOn() ? { manifest: "/business.webmanifest" } : {}),
  };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  // English (7 Dec 2026): the HDPH-SE3 kernel landing (7 Dec 2026 blueprint). Japanese: the model company's home (6 Dec 2026).
  // The recruitment homes (EnglishHome, JapanHome) stay in the code, unused.
  if (lang === "en") return <KernelHome t={t} />;
  return <ModelHome t={lang === "ja" && jpSiteOn() ? withModelSite(withJapanPlatform(t), "ja") : t} lang={lang} />;
}
