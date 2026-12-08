import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { JapanHome } from "@/components/jp/JapanHome";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { RESEARCH } from "@/content/research-site";
import { jpSiteOn } from "@/lib/jp/flags";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const jp = lang === "ja" && jpSiteOn();
  const S = RESEARCH[lang].services;
  const title = jp ? JP.meta.title : S.metaTitle;
  const description = jp ? JP.meta.description : S.metaDescription;
  return {
    title,
    description,
    alternates: alternates(lang, "/services"),
    openGraph: { type: "website", siteName: "Ittsui Works", title, description, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
    ...(jp ? { manifest: "/business.webmanifest" } : {}),
  };
}

/**
 * The services, kept live and kept apart from the research (Samuel, 8 Dec 2026: "Neither recruitment, labour
 * shortages nor the existing robotic kernel defines our future"). In Japanese, the partner-company platform's home
 * (formerly /ja) while the Japanese site is on (JP_SITE).
 */
export default async function Services({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  if (lang === "ja" && jpSiteOn()) return <JapanHome base={t} />;
  const S = RESEARCH[lang].services;
  return (
    <Shell lang={lang} t={t} current="/services">
      <Paper lang={lang} path="/services" label={S.label} title={S.title} intro={S.intro}>
        <ul className="divide-y divide-[#121417]/10 rounded-2xl bg-white ring-1 ring-[#121417]/10">
          {S.list.map((s) => (
            <li key={s.href}>
              <a href={pathFor(lang, s.href)} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4 transition hover:bg-[#121417]/[0.03]">
                <span className="text-[16.5px] font-semibold">{s.label} →</span>
                <span className="text-[14.5px] text-[#121417]/60">{s.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </Paper>
    </Shell>
  );
}
