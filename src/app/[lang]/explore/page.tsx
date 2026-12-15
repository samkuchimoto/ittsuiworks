import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Explorer } from "@/components/Explorer";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { ontology } from "@/content/ontology";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

const TEXT = {
  en: {
    label: "Explore",
    title: "The record, connected.",
    intro: "Every question, test, instrument, dataset and prior work, linked. Click any object. Check any hash in your browser.",
    api: "The same objects, by API and SDK",
    meta: "Ittsui Works record explorer: every question, frozen test, instrument, dataset and prior work, linked, with hashes you can check in the browser.",
  },
  ja: {
    label: "探索",
    title: "記録を、つながりで。",
    intro: "問い、試験、道具、データ、先行研究のすべてをつなげて示します。どれでもクリックでき、ハッシュ値はブラウザで確かめられます。",
    api: "同じ対象をAPIとSDKで",
    meta: "一対ワークスの記録エクスプローラー：問い、固定した試験、道具、データ、先行研究をつなげ、ハッシュ値をブラウザで確認できます。",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/explore">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const T = TEXT[lang];
  const title = `${T.title} | Ittsui Works`;
  return {
    title,
    description: T.meta,
    alternates: alternates(lang, "/explore"),
    openGraph: { type: "website", siteName: "Ittsui Works", title, description: T.meta, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/** The record as linked objects (15 Dec 2026), read from the same exports as /results. */
export default async function Explore({ params }: PageProps<"/[lang]/explore">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const T = TEXT[lang];
  return (
    <Shell lang={lang} t={t} current="/explore">
      <Paper lang={lang} path="/explore" label={T.label} title={T.title} intro={T.intro}>
        <Explorer data={ontology(lang)} lang={lang} />
        <p className="mt-6 text-[14px]">
          <a href={pathFor(lang, "/developers")} className="font-semibold underline decoration-[#c8461b] decoration-2 underline-offset-4">
            {T.api} →
          </a>
        </p>
      </Paper>
    </Shell>
  );
}
