import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocsFrame, More, PRE, TONE } from "@/components/docs/DocsFrame";
import { H2 } from "@/components/hdph/Paper";
import { DOCS, updates } from "@/content/docs-site";
import { hrefFor } from "@/lib/links";
import { alternates } from "@/lib/seo";
import { isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/docs">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const D = DOCS[lang];
  const title = `${D.paper} | Ittsui Works`;
  return { title, description: D.intro, alternates: alternates(lang, "/docs"), openGraph: { type: "website", siteName: "Ittsui Works", title, description: D.intro, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] } };
}

/** Docs home (16 Dec 2026): three steps, the capabilities, the reference, the latest updates, what we keep. */
export default async function Docs({ params }: PageProps<"/[lang]/docs">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const D = DOCS[lang];
  const latest = updates(lang).slice(0, 6);
  return (
    <DocsFrame lang={lang} slug={null} title={D.title} intro={D.intro}>
      <ol className="grid gap-6 lg:grid-cols-3">
        {D.steps.map((s, i) => (
          <li key={s.t} className="flex min-w-0 flex-col">
            <p className="font-mono text-[12.5px] text-[#c8461b]">0{i + 1}</p>
            <h3 className="font-display mt-1 text-[24px] leading-tight">{s.t}</h3>
            <pre className={`mt-3 flex-1 whitespace-pre-wrap break-all ${PRE}`}>{s.code}</pre>
            <p className="mt-2 text-[14px] leading-relaxed text-[#121417]/65">{s.note}</p>
            <p className="mt-2 text-[14px]">
              <More lang={lang} href={s.web[1]}>
                {s.web[0]}
              </More>
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-[15px]">
        <More lang={lang} href={D.sdkLine[1]}>
          {D.sdkLine[0]}
        </More>
      </p>

      <H2>{D.capTitle}</H2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {D.caps.map((c) => (
          <li key={c.name} className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10">
            <h3 className="font-display text-[22px] leading-tight">{c.name}</h3>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[#121417]/70">{c.text}</p>
            <p className="mt-4 flex flex-wrap gap-2 text-[13.5px]">
              {c.links.map(([label, href]) => (
                <a key={href} href={hrefFor(lang, href)} className="rounded-full px-3 py-1 font-semibold ring-1 ring-[#121417]/15 hover:ring-[#121417]/40">
                  {label}
                </a>
              ))}
            </p>
          </li>
        ))}
      </ul>

      <div className="grid gap-x-12 lg:grid-cols-2">
        <section>
          <H2>{D.refTitle}</H2>
          <ul className="mt-4 divide-y divide-[#121417]/10 border-y border-[#121417]/10">
            {D.refs.map(([label, href, note]) => (
              <li key={href}>
                <a href={hrefFor(lang, href)} className="flex items-baseline justify-between gap-4 py-3 hover:text-[#c8461b]">
                  <span className="font-semibold">{label}</span>
                  <span className="text-right text-[13.5px] text-[#121417]/55">{note}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <H2>{D.updatesTitle}</H2>
          <ul className="mt-4 divide-y divide-[#121417]/10 border-y border-[#121417]/10">
            {latest.map((u) => (
              <li key={`${u.date}${u.title}`}>
                <a href={hrefFor(lang, u.href)} className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 py-3 hover:text-[#c8461b]">
                  <span className="font-mono text-[12.5px] text-[#121417]/50">{u.date}</span>
                  <span className="text-[14.5px] leading-snug">
                    {u.title}
                    {u.result && (
                      <span className="mt-0.5 block text-[13px] font-semibold" style={{ color: TONE[u.status ?? "open"] }}>
                        {u.result}
                      </span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[14px]">
            <More lang={lang} href="/docs/updates">
              {D.updatesAll}
            </More>
          </p>
        </section>
      </div>

      <div className="mt-14 rounded-2xl bg-[#121417] p-6 text-white">
        <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-white/50">{D.keepTitle}</p>
        <p className="font-display mt-2 text-[26px] leading-tight">{D.keepLine}</p>
        <p className="mt-4 text-[14px]">
          <a href={hrefFor(lang, "/docs/data")} className="font-semibold text-[#ff8a6b] underline-offset-4 hover:underline">
            {D.keepMore} →
          </a>
        </p>
      </div>
    </DocsFrame>
  );
}
