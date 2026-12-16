import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Console } from "@/components/dev/Console";
import { H2, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { DEV, ENDPOINTS, MCP_CODE } from "@/content/dev-site";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/developers">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const D = DEV[lang];
  const title = `${D.title} | Ittsui Works`;
  return {
    title,
    description: D.meta,
    alternates: alternates(lang, "/developers"),
    openGraph: { type: "website", siteName: "Ittsui Works", title, description: D.meta, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

const FILES = [
  ["/sdk/ittsui.mjs", "ittsui.mjs", "JavaScript · TypeScript"],
  ["/sdk/ittsui.d.ts", "ittsui.d.ts", "types"],
  ["/sdk/ittsui.py", "ittsui.py", "Python 3.8+"],
] as const;

/** The record and the instruments for engineers and their agents (15 Dec 2026): SDK, API, MCP, docs. Self-serve and free. */
export default async function Developers({ params }: PageProps<"/[lang]/developers">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const D = DEV[lang];
  const pre = "overflow-x-auto rounded-xl bg-[#121417] p-4 font-mono text-[13px] leading-relaxed text-[#e8e6df]";
  return (
    <Shell lang={lang} t={t} current="/developers">
      <Paper lang={lang} path="/developers" label={D.label} title={D.title} intro={D.intro}>
        <nav className="-mt-4 mb-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-[#121417]/60">
          {D.jump.map(([href, label]) => (
            <a key={href} href={href} className="hover:text-[#121417]">
              {label}
            </a>
          ))}
        </nav>

        <section id="sdk" className="scroll-mt-24">
          <Console lang={lang} />
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[14px]">
            <span className="mr-1 font-mono text-[12px] uppercase tracking-[0.14em] text-[#121417]/50">{D.files}</span>
            {FILES.map(([href, name, what]) => (
              <a key={href} href={href} download className="rounded-full bg-white px-3.5 py-1.5 ring-1 ring-[#121417]/15 hover:ring-[#121417]/40">
                <span className="font-mono font-semibold">{name}</span> <span className="text-[#121417]/50">{what}</span>
              </a>
            ))}
          </div>
        </section>

        <section id="own" className="scroll-mt-24">
          <H2>{D.ownTitle}</H2>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {D.own.map(([h, p, href]) => (
              <li key={h}>
                <a href={pathFor(lang, href)} className="group block h-full rounded-2xl bg-[#121417] p-5 text-white transition hover:-translate-y-0.5">
                  <span className="font-display block text-[22px] leading-tight">{h}</span>
                  <span className="mt-2 block text-[15px] leading-relaxed text-white/70">{p}</span>
                  <span className="mt-4 block text-[14px] font-semibold text-[#ff8a6b]">→</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="modular" className="scroll-mt-24">
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {D.pillars.map(([h, p]) => (
              <div key={h} className="rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10">
                <h3 className="font-display text-[22px] leading-tight">{h}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#121417]/70">{p}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[14px]">
            <a href={pathFor(lang, "/explore")} className="font-semibold underline decoration-[#c8461b] decoration-2 underline-offset-4">
              {D.exploreLink} →
            </a>
          </p>
        </section>

        <section id="mcp" className="scroll-mt-24">
          <H2>{D.mcpTitle}</H2>
          <p className="mt-3 max-w-[44rem] text-[16px] leading-relaxed text-[#121417]/75">{D.mcpText}</p>
          <pre className={`mt-3 ${pre}`}>{MCP_CODE.cli}</pre>
          <p className="mt-4 text-[15px] text-[#121417]/70">{D.mcpOther}</p>
          <pre className={`mt-2 ${pre}`}>{MCP_CODE.json}</pre>
          <p className="mt-4 text-[15px] text-[#121417]/70">
            {D.mcpListed}{" "}
            <a href={MCP_CODE.registry} className="font-mono text-[14px] text-[#c8461b] underline-offset-4 hover:underline">
              {MCP_CODE.name}
            </a>
          </p>
        </section>

        <section id="docs" className="scroll-mt-24">
          <H2>{D.docsTitle}</H2>
          <div className="mt-4 overflow-x-auto rounded-2xl bg-white ring-1 ring-[#121417]/10">
            <table className="w-full text-left text-[14.5px]">
              <tbody className="divide-y divide-[#121417]/8">
                {ENDPOINTS.map((e) => (
                  <tr key={`${e.m} ${e.path}`}>
                    <td className="w-16 px-4 py-3 font-mono text-[12px] font-semibold text-[#c8461b]">{e.m}</td>
                    <td className="px-2 py-3">
                      <span className="whitespace-nowrap font-mono text-[13px]">{e.path}</span>
                      <span className="mt-1 block text-[13.5px] text-[#121417]/70 sm:hidden">{e.what[lang]}</span>
                    </td>
                    <td className="hidden px-4 py-3 text-[#121417]/70 sm:table-cell">{e.what[lang]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px]">
            <a href={pathFor(lang, "/docs")} className="rounded-full bg-[#c8461b] px-4 py-2 font-semibold text-white">
              {D.fullDocs} →
            </a>
            <a href="/api/v1/openapi.json" className="rounded-full bg-[#121417] px-4 py-2 font-semibold text-white">
              {D.openapi}
            </a>
          </p>
          <div className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10">
            <h3 className="font-display text-[22px] leading-tight">{D.limitsTitle}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#121417]/70">{D.limits}</p>
            <p className="mt-3">
              <a href={pathFor(lang, "/test#access")} className="font-semibold underline decoration-[#c8461b] decoration-2 underline-offset-4">
                {D.key} →
              </a>
            </p>
          </div>
          <p className="mt-6 max-w-[52rem] text-[13.5px] leading-relaxed text-[#121417]/55">{D.honest}</p>
        </section>
      </Paper>
    </Shell>
  );
}
