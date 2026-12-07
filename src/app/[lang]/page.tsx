import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { ModelHome } from "@/components/ModelHome";
import { JapanHome } from "@/components/jp/JapanHome";
import { KernelHome } from "@/components/hdph/KernelHome";
import { JP } from "@/content/jp-platform";
import { SITE_MODEL } from "@/content/model-site";
import { jpSiteOn } from "@/lib/jp/flags";
import { alternates } from "@/lib/seo";
import { isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  // Japan platform (28 Nov 2026): the Japanese home page is the B2B platform while the Japanese site is on (JP_SITE);
  // again from 7 Dec 2026. Otherwise the model company's title.
  const M = lang === "ja" && jpSiteOn() ? JP.meta : SITE_MODEL[lang].meta;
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
  // English (7 Dec 2026): the HDPH-SE3 kernel landing. Japanese (7 Dec 2026): the partner-company platform's home again
  // (reviewed copy, live 30 Nov to 6 Dec), with a research section; the model company's home if JP_SITE is off.
  if (lang === "en") return <KernelHome t={t} />;
  if (jpSiteOn()) return <JapanHome base={t} />;
  return <ModelHome t={t} lang={lang} />;
}
