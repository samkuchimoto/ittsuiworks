import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { IMAGERY, PLATES } from "@/content/imagery";
import { alternates } from "@/lib/seo";
import { isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/credits">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const C = IMAGERY[lang].creditsPage;
  return { title: C.metaTitle, description: C.metaDescription, alternates: alternates(lang, "/credits") };
}

/** Every photograph by others on the site, with its author, licence, source and the changes made (8 Dec 2026). */
export default async function Credits({ params }: PageProps<"/[lang]/credits">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const I = IMAGERY[lang];
  const C = I.creditsPage;
  return (
    <Shell lang={lang} t={getDictionary(lang)} current="/credits">
      <Paper lang={lang} path="/credits" label={C.label} title={C.title} intro={C.intro}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(PLATES).map((p) => (
            <li key={p.name} className="flex flex-col rounded-2xl bg-white p-4 ring-1 ring-[#121417]/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${p.name}-720.webp`} alt={p.what[lang]} width={p.w} height={p.h} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl object-cover" />
              <p className="mt-3 text-[14.5px] leading-snug [word-break:auto-phrase]">{p.what[lang]}</p>
              <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1 text-[13px] text-[#121417]/70">
                <dt className="text-[#121417]/50">{C.by}</dt>
                <dd>{p.credit}</dd>
                <dt className="text-[#121417]/50">{C.license}</dt>
                <dd>{"licenseUrl" in p && p.licenseUrl ? <a href={p.licenseUrl} rel="license noopener" className="underline underline-offset-2">{p.license}</a> : p.license}</dd>
                <dt className="text-[#121417]/50">{C.source}</dt>
                <dd className="break-all">
                  <a href={p.source} rel="noopener" className="underline underline-offset-2">{p.source.replace(/^https:\/\//, "")}</a>
                </dd>
                <dt className="text-[#121417]/50">{C.changes}</dt>
                <dd>{p.changes[lang]}</dd>
              </dl>
              <p className="mt-3 text-[13px] font-semibold">{I.notOurs}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[46rem] text-[14.5px] leading-relaxed text-[#121417]/70">{C.ours}</p>
      </Paper>
    </Shell>
  );
}
