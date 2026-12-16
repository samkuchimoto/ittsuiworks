import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocsFrame, More, PRE, TONE } from "@/components/docs/DocsFrame";
import { H2 } from "@/components/hdph/Paper";
import { MCP_CODE } from "@/content/dev-site";
import { DOC_SLUGS, DOCS, isDocSlug, updates } from "@/content/docs-site";
import { TOOLS } from "@/lib/dev/mcp-tools";
import { SPEC } from "@/lib/dev/openapi";
import { hrefFor } from "@/lib/links";
import { alternates } from "@/lib/seo";
import { isLocale, locales, type Locale } from "@/lib/site";

export function generateStaticParams() {
  return locales.flatMap((lang) => DOC_SLUGS.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/docs/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang) || !isDocSlug(slug)) return {};
  const P = DOCS[lang].pages[slug];
  const title = `${P.title} | ${DOCS[lang].paper} | Ittsui Works`;
  return { title, description: P.intro, alternates: alternates(lang, `/docs/${slug}`), openGraph: { type: "website", siteName: "Ittsui Works", title, description: P.intro, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] } };
}

export default async function DocPage({ params }: PageProps<"/[lang]/docs/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang) || !isDocSlug(slug)) notFound();
  const P = DOCS[lang].pages[slug];
  return (
    <DocsFrame lang={lang} slug={slug} title={P.title} intro={P.intro}>
      {slug === "api" && <Api lang={lang} />}
      {slug === "mcp" && <Mcp lang={lang} />}
      {slug === "sdk" && <Sdk lang={lang} />}
      {slug === "starter" && <Starter lang={lang} />}
      {slug === "updates" && <Updates lang={lang} />}
      {slug === "data" && <Data lang={lang} />}
    </DocsFrame>
  );
}

type Schema = { type?: string; enum?: string[]; description?: string; properties?: Record<string, Schema>; items?: Schema };
type Param = { name: string; in: string; required?: boolean; schema?: Schema };
type Op = { operationId: string; summary: string; description?: string; parameters?: Param[]; requestBody?: { description?: string }; responses: Record<string, { description: string }> };

const GROUPS: [string, string, (path: string) => boolean][] = [
  ["record", "Record", (p) => p.startsWith("/api/v1/record")],
  ["contact", "Contact", (p) => p.startsWith("/api/v1/contact")],
  ["dk", "DK", (p) => p.startsWith("/api/v1/dk")],
  ["impact", "Impact lab", (p) => p.startsWith("/api/v1/impact")],
  ["mcp", "MCP", (p) => p === "/api/mcp"],
];
const typeOf = (s?: Schema) => (s?.enum ? s.enum.join(" | ") : s?.type ?? "");

/** The API reference, rendered from the same SPEC object /api/v1/openapi.json serves. */
function Api({ lang }: { lang: Locale }) {
  const P = DOCS[lang].pages.api;
  const ops = Object.entries(SPEC.paths as Record<string, Record<string, Op>>).flatMap(([path, methods]) => Object.entries(methods).map(([m, op]) => ({ path, m: m.toUpperCase(), op })));
  return (
    <>
      <div className="rounded-2xl bg-white p-5 text-[15px] leading-relaxed ring-1 ring-[#121417]/10">
        <p>{P.limits}</p>
        <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          <More lang={lang} href={P.key[1]}>
            {P.key[0]}
          </More>
          <More lang={lang} href={P.file[1]}>
            {P.file[0]}
          </More>
        </p>
      </div>
      <nav className="mt-6 flex flex-wrap gap-2 text-[13.5px]">
        {GROUPS.map(([id, name]) => (
          <a key={id} href={`#${id}`} className="rounded-full px-3 py-1 font-semibold ring-1 ring-[#121417]/15 hover:ring-[#121417]/40">
            {name}
          </a>
        ))}
      </nav>
      {GROUPS.map(([id, name, match]) => (
        <section key={id} id={id} className="scroll-mt-28">
          <H2>{name}</H2>
          <div className="mt-4 space-y-4">
            {ops
              .filter((o) => match(o.path))
              .map(({ path, m, op }) => (
                <article key={op.operationId} id={op.operationId} className="scroll-mt-28 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10">
                  <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-[12px] font-bold text-[#c8461b]">{m}</span>
                    <code className="break-all font-mono text-[14px] font-semibold">{path}</code>
                  </p>
                  <h3 className="mt-2 text-[17px] font-semibold leading-snug">{op.summary}</h3>
                  {op.description && <p className="mt-1 text-[14px] leading-relaxed text-[#121417]/65">{op.description}</p>}
                  {op.parameters && op.parameters.length > 0 && (
                    <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[13.5px]">
                      <dt className="col-span-2 font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#121417]/45">{P.params}</dt>
                      {op.parameters.map((p) => (
                        <div key={p.name} className="contents">
                          <dt className="font-mono font-semibold">
                            {p.name}
                            {p.required ? "*" : ""} <span className="font-normal text-[#121417]/45">{p.in}</span>
                          </dt>
                          <dd className="break-words font-mono text-[#121417]/65">{typeOf(p.schema)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {op.requestBody?.description && (
                    <p className="mt-4 text-[13.5px]">
                      <span className="mr-2 font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#121417]/45">{P.request}</span>
                      <code className="font-mono text-[#121417]/75">{op.requestBody.description}</code>
                    </p>
                  )}
                  <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
                    <span className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#121417]/45">{P.responses}</span>
                    {Object.entries(op.responses).map(([code, r]) => (
                      <span key={code}>
                        <span className={`font-mono font-semibold ${code.startsWith("2") ? "text-[#1e6b3a]" : "text-[#9b2c17]"}`}>{code}</span> <span className="text-[#121417]/65">{r.description}</span>
                      </span>
                    ))}
                  </p>
                  {m === "GET" && !path.includes("{") && <pre className={`mt-4 ${PRE}`}>{`curl https://ittsuiworks.com${path}`}</pre>}
                </article>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}

/** The MCP tools, from the list /api/mcp answers tools/list with. */
function Mcp({ lang }: { lang: Locale }) {
  const P = DOCS[lang].pages.mcp;
  return (
    <>
      <pre className={PRE}>{MCP_CODE.cli}</pre>
      <pre className={`mt-3 ${PRE}`}>{MCP_CODE.json}</pre>
      <p className="mt-4 text-[15px] text-[#121417]/70">
        {P.listed}{" "}
        <a href={MCP_CODE.registry} className="font-mono text-[14px] text-[#c8461b] underline-offset-4 hover:underline">
          {MCP_CODE.name}
        </a>
      </p>
      <div className="mt-8 space-y-4">
        {TOOLS.map((t) => {
          const props = Object.entries((t.inputSchema as Schema).properties ?? {});
          const required = (t.inputSchema as { required?: string[] }).required ?? [];
          return (
            <article key={t.name} id={t.name} className="scroll-mt-28 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10">
              <code className="font-mono text-[15px] font-bold text-[#c8461b]">{t.name}</code>
              <h3 className="mt-1 text-[17px] font-semibold leading-snug">{t.title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-[#121417]/65">{t.description}</p>
              <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[13.5px]">
                <dt className="col-span-2 font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#121417]/45">{P.inputs}</dt>
                {props.length === 0 && <dd className="col-span-2 text-[#121417]/65">{P.free}</dd>}
                {props.map(([name, s]) => (
                  <div key={name} className="contents">
                    <dt className="font-mono font-semibold">
                      {name}
                      {required.includes(name) ? "*" : ""}
                    </dt>
                    <dd className="break-words text-[#121417]/65">
                      <span className="font-mono">{typeOf(s)}</span>
                      {s.description ? ` · ${s.description}` : ""}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          );
        })}
      </div>
    </>
  );
}

const SDK_ROWS: [js: string, py: string, returns: string][] = [
  ['new Ittsui({ key, base, lang })', 'Ittsui(key=None, base="https://ittsuiworks.com", lang="en")', "client"],
  ["record.list({ kind, status, q })", "record.list(kind=None, status=None, q=None)", "objects"],
  ["record.links({ kind, status, q })", "record.links(kind=None, status=None, q=None)", "links"],
  ["record.get(id)", "record.get(id)", "{ object, links }"],
  ["record.verify(id)", "record.verify(id)", "{ id, file, published, computed, same }"],
  ["contact.schema()", "contact.schema()", "fields, examples, limitations, self-check"],
  ["contact.evaluate(scenario | scenarios, options)", "contact.evaluate(scenario_or_list, **options)", "results, each with pass and evidence_sha256"],
  ["dk.schema()", "dk.schema()", "fields, metrics, limits, self-check"],
  ["dk.analyze({ config, csv | columns + rows, marks, lock })", "dk.analyze(config, csv=None, columns=None, rows=None, marks=None, lock=None)", "report, pass, evidence_sha256"],
  ["impact.schema()", "impact.schema()", "pads, impact range, units"],
  ["impact.strike({ xc, v0, M } | impacts)", "impact.strike(impact_or_list)", "results: each pad's peak, learned_vs_best_uniform"],
];

/** Starter packs (16 Dec 2026): each pack's files, the commands to run it and the output they gave against the live API. */
function Starter({ lang }: { lang: Locale }) {
  const P = DOCS[lang].pages.starter;
  return (
    <>
      {P.packs.map((p) => (
        <section key={p.id} id={p.id} className="mt-2 scroll-mt-24 border-t border-[#121417]/10 pb-10 pt-8 first:border-t-0 first:pt-0">
          <h2 className="font-display text-[28px] leading-tight sm:text-[32px]">{p.name}</h2>
          <p className="mt-2 max-w-[760px] text-[16px] leading-relaxed text-[#121417]/75">{p.text}</p>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-[13.5px]">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#121417]/45">{P.files}</span>
            {p.files.map((f) => (
              <a key={f} href={`/starter/v1/${f}`} download className="rounded-full bg-white px-3 py-1 font-mono text-[12.5px] ring-1 ring-[#121417]/15 hover:ring-[#121417]/40">
                {f}
              </a>
            ))}
          </p>
          <p className="mt-5 font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#121417]/45">{P.run}</p>
          <pre className={`mt-2 ${PRE}`}>{p.code}</pre>
          {p.out && <pre className="mt-2 overflow-x-auto rounded-xl bg-white p-4 font-mono text-[12.5px] leading-relaxed text-[#121417]/80 ring-1 ring-[#121417]/10">{p.out}</pre>}
          {p.note && <p className="mt-3 max-w-[760px] text-[14.5px] leading-relaxed text-[#121417]/70">{p.note}</p>}
        </section>
      ))}
      <p className="text-[14.5px]">
        <a href={P.sums[1]} className="font-mono underline underline-offset-4">
          {P.sums[0]}
        </a>
      </p>
    </>
  );
}

function Sdk({ lang }: { lang: Locale }) {
  const P = DOCS[lang].pages.sdk;
  return (
    <>
      <H2>{P.get}</H2>
      <pre className={`mt-4 ${PRE}`}>{`curl -O https://ittsuiworks.com/sdk/ittsui.mjs   # JavaScript, TypeScript
curl -O https://ittsuiworks.com/sdk/ittsui.d.ts  # types
curl -O https://ittsuiworks.com/sdk/ittsui.py    # Python`}</pre>
      <H2>{P.methods}</H2>
      <div className="mt-4 overflow-x-auto rounded-2xl bg-white ring-1 ring-[#121417]/10">
        <table className="w-full min-w-[720px] text-left text-[13.5px]">
          <thead className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-[#121417]/45">
            <tr>
              <th className="px-4 py-3 font-normal">JavaScript · TypeScript</th>
              <th className="px-4 py-3 font-normal">Python</th>
              <th className="px-4 py-3 font-normal">{P.head[1]}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#121417]/8">
            {SDK_ROWS.map(([js, py, r]) => (
              <tr key={js}>
                <td className="px-4 py-2.5 font-mono text-[12.5px]">{js}</td>
                <td className="px-4 py-2.5 font-mono text-[12.5px]">{py}</td>
                <td className="px-4 py-2.5 text-[#121417]/65">{r}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-[14.5px] text-[#121417]/70">{P.errors}</p>
      <p className="mt-6 text-[15px]">
        <More lang={lang} href={DOCS[lang].sdkLine[1]}>
          {DOCS[lang].sdkLine[0]}
        </More>
      </p>
    </>
  );
}

function Updates({ lang }: { lang: Locale }) {
  return (
    <ul className="divide-y divide-[#121417]/10 border-y border-[#121417]/10">
      {updates(lang).map((u) => (
        <li key={`${u.date}${u.title}`}>
          <a href={hrefFor(lang, u.href)} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 py-3.5 hover:text-[#c8461b] sm:grid-cols-[120px_minmax(0,1fr)]">
            <span className="font-mono text-[13px] text-[#121417]/50">{u.date}</span>
            <span className="text-[15px] leading-snug">
              {u.title}
              {u.result && (
                <span className="mt-0.5 block text-[13.5px] font-semibold" style={{ color: TONE[u.status ?? "open"] }}>
                  {u.result}
                </span>
              )}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Data({ lang }: { lang: Locale }) {
  const P = DOCS[lang].pages.data;
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-[#121417]/10">
      <table className="w-full text-left text-[14.5px]">
        <thead className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-[#121417]/45">
          <tr>
            <th className="w-[38%] px-5 py-3 font-normal">{P.head[0]}</th>
            <th className="px-5 py-3 font-normal">{P.head[1]}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#121417]/8 align-top">
          {P.rows.map(([when, keep]) => (
            <tr key={when}>
              <td className="px-5 py-3.5 font-semibold leading-snug">{when}</td>
              <td className="px-5 py-3.5 leading-relaxed text-[#121417]/75">{keep}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
