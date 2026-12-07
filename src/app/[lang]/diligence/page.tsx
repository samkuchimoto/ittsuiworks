import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { H2, Hash, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { DILIGENCE } from "@/content/hdph-site";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/diligence">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: DILIGENCE.metaTitle,
    description: DILIGENCE.metaDescription,
    alternates: { canonical: `${SITE_URL}/diligence` },
    openGraph: { type: "website", siteName: "Ittsui Works", url: `${SITE_URL}/diligence`, title: DILIGENCE.metaTitle, description: DILIGENCE.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * Diligence (7 Dec 2026 blueprint: a protected portal to the data room). The data room is not online: access is by
 * request to the founder, after a signed NDA. The page lists what is in it.
 */
export default async function Diligence({ params }: PageProps<"/[lang]/diligence">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/diligence");
  const t = getDictionary("en");
  const mail = `mailto:${DILIGENCE.email}?subject=${encodeURIComponent(DILIGENCE.subject)}`;
  return (
    <Shell lang="en" t={t} current="/diligence">
      <Paper label={DILIGENCE.label} title={DILIGENCE.title} intro={DILIGENCE.intro}>
        {/* 8 Dec 2026: a reviewer sent to evaluate checks the public record first, on their own, before any NDA. */}
        <H2>{DILIGENCE.checkTitle}</H2>
        <ul className="mt-4 divide-y divide-[#121417]/10 rounded-2xl bg-white ring-1 ring-[#121417]/10">
          {DILIGENCE.checks.map((c) => (
            <li key={c.href} className="px-5 py-4 text-[15.5px]">
              <a href={c.href} className="font-semibold underline underline-offset-2">
                {c.label}
              </a>
              {c.text && <span className="text-[#121417]/65">: {c.text}</span>}
              {c.sha && (
                <p className="mt-1.5">
                  <span className="mr-2 text-[12.5px] text-[#121417]/55">SHA-256</span>
                  <Hash value={c.sha} />
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13.5px] text-[#121417]/65">{DILIGENCE.checkNote}</p>

        <H2>{DILIGENCE.ndaTitle}</H2>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <ol className="divide-y divide-[#121417]/10 rounded-2xl bg-white ring-1 ring-[#121417]/10">
            {DILIGENCE.contents.map((c, i) => (
              <li key={c} className="flex gap-4 px-5 py-4 text-[15.5px]">
                <span className="font-mono text-[12px] text-[#121417]/45">{String(i + 1).padStart(2, "0")}</span>
                <span>{c}</span>
              </li>
            ))}
          </ol>
          <div className="self-start rounded-2xl bg-[#121417] p-6 text-white sm:p-8">
            <a href={mail} className="inline-flex rounded-md bg-white px-6 py-4 text-[16px] font-semibold text-[#121417] transition hover:bg-white/85">
              {DILIGENCE.write}
            </a>
            <p className="mt-4 font-mono text-[14px] text-white/75 select-all">{DILIGENCE.email}</p>
            <p className="mt-6 text-[13px] leading-relaxed text-white/55">{DILIGENCE.note}</p>
          </div>
        </div>
      </Paper>
    </Shell>
  );
}
