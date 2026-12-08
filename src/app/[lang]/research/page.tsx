import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { FIELD_STATUS } from "@/components/ResearchHome";
import { H2, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { RESEARCH } from "@/content/research-site";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/research">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const R = RESEARCH[lang].research;
  return {
    title: R.metaTitle,
    description: R.metaDescription,
    alternates: alternates(lang, "/research"),
    openGraph: { type: "website", siteName: "Ittsui Works", title: R.metaTitle, description: R.metaDescription, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/** The four fields (Samuel, 8 Dec 2026), what we pursue and, apart, where each one stands today. */
export default async function Research({ params }: PageProps<"/[lang]/research">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const R = RESEARCH[lang];
  return (
    <Shell lang={lang} t={t} current="/research">
      <Paper lang={lang} path="/research" label={R.research.label} title={R.research.title} intro={R.home.pursue}>
        <p className="-mt-6 mb-10 max-w-[42rem] text-[13.5px] leading-relaxed text-[#121417]/55">{R.home.level5}</p>
        <ul className="grid gap-4 lg:grid-cols-2">
          {R.fields.map((f) => (
            <li key={f.name} className="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-[#121417]/10 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-[26px] leading-tight">{f.name}</h2>
                <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${FIELD_STATUS[f.status]}`}>{R.status[f.status]}</span>
              </div>
              <p className="mt-4 flex-1 text-[15.5px] leading-relaxed text-[#121417]/75">{f.now}</p>
              {f.links.length > 0 && (
                <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold">
                  {f.links.map((l) => (
                    <a key={l.href} href={pathFor(lang, l.href)} className="underline underline-offset-2">
                      {l.label} →
                    </a>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>

        <H2>{R.research.rulesTitle}</H2>
        <ul className="mt-4 max-w-[46rem] space-y-2 text-[15.5px] leading-relaxed text-[#121417]/80">
          {R.research.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-6 text-[15px] font-semibold">
          <a href={pathFor(lang, "/results")} className="underline underline-offset-2">
            {R.home.primary} →
          </a>
        </p>
      </Paper>
    </Shell>
  );
}
