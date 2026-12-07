import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Countdown } from "@/components/hdph/Countdown";
import { H2, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { EU2027 } from "@/content/hdph-site";
import { SITE_URL, isLocale } from "@/lib/site";

// Regulation (EU) 2023/1230 applies from 20 January 2027 (Art. 54 as corrected, OJ L 169, 4.7.2023). Midnight, Brussels.
const TARGET = "2027-01-20T00:00:00+01:00";
export const revalidate = 3600;

export async function generateMetadata({ params }: PageProps<"/[lang]/eu-2027">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: EU2027.metaTitle,
    description: EU2027.metaDescription,
    alternates: { canonical: `${SITE_URL}/eu-2027` },
    openGraph: { type: "website", siteName: "Ittsui Works", url: `${SITE_URL}/eu-2027`, title: EU2027.metaTitle, description: EU2027.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/** EU 2027 (7 Dec 2026 blueprint): the countdown and the conformity boundary, with sources. No compliance claim. */
export default async function Eu2027({ params }: PageProps<"/[lang]/eu-2027">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/eu-2027");
  const t = getDictionary("en");
  const days = Math.max(0, Math.floor((new Date(TARGET).getTime() - Date.now()) / 86_400_000));
  return (
    <Shell lang="en" t={t} current="/eu-2027">
      <Paper label={EU2027.label} title={EU2027.title}>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Countdown target={TARGET} initialDays={days} label={EU2027.days} />
          <ol className="space-y-3">
            {EU2027.facts.map((f, i) => (
              <li key={f} className="flex gap-4 rounded-xl bg-white p-4 text-[15.5px] leading-relaxed ring-1 ring-[#121417]/10">
                <span className="font-mono text-[12px] text-[#121417]/45">0{i + 1}</span>
                <span>{f}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-10 max-w-[48rem] font-display text-[26px] leading-snug sm:text-[30px]">{EU2027.ours}</p>
        <p className="mt-4 max-w-[48rem] text-[15.5px] leading-relaxed text-[#121417]/75">{EU2027.claim}</p>

        <H2>{EU2027.sources}</H2>
        <ul className="mt-3 space-y-1.5 text-[14.5px]">
          {EU2027.sourceList.map((s) => (
            <li key={s.href}>
              <a href={s.href} rel="noopener" className="underline underline-offset-2 hover:text-black">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-[48rem] text-[13px] text-[#121417]/55">{EU2027.amended}</p>
      </Paper>
    </Shell>
  );
}
