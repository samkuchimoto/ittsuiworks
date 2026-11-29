import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HumanCheck } from "@/components/HumanCheck";
import { PageHead, Shell } from "@/components/Shell";
import { getDictionary } from "@/content";
import { CHECK } from "@/content/human-check";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/human">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en" && lang !== "ja") return {};
  const L = CHECK[lang];
  const url = `${SITE_URL}${lang === "ja" ? "/ja" : ""}/human`;
  return {
    title: L.metaTitle,
    description: L.metaDescription,
    alternates: { canonical: url, languages: { en: `${SITE_URL}/human`, ja: `${SITE_URL}/ja/human` } },
    openGraph: { type: "website", siteName: "Ittsui Works", url, title: L.metaTitle, description: L.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * The Human Capability Check (Samuel, 30 Nov 2026: "action speaks louder than words ... enable it, technically now").
 * The working tool behind "what do we do with the human capabilities that are left?", in English and Japanese.
 */
export default async function Human({ params }: PageProps<"/[lang]/human">) {
  const { lang } = await params;
  if (!isLocale(lang) || (lang !== "en" && lang !== "ja")) notFound();
  const t = getDictionary(lang);
  const L = CHECK[lang];
  return (
    <Shell lang={lang} t={t} current="/human">
      <PageHead lang={lang} t={t} path="/human" label={L.label} title={L.title} intro={L.intro} />
      <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:py-14">
        <HumanCheck lang={lang} />
      </section>
    </Shell>
  );
}
