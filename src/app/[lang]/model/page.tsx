import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModelOrderForm } from "@/components/ModelOrderForm";
import { ModelTool } from "@/components/ModelTool";
import { Card, PageHead, Shell } from "@/components/Shell";
import { getDictionary } from "@/content";
import { PRIOR_SOURCES, TOOL } from "@/content/model-site";
import { countryOptions } from "@/lib/countries";
import { alternates } from "@/lib/seo";
import { isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/model">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const L = TOOL[lang];
  return { title: L.metaTitle, description: L.metaDescription, alternates: alternates(lang, "/model"), openGraph: { title: L.metaTitle, description: L.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] } };
}

const API_EXAMPLE = `curl -X POST https://ittsuiworks.com/api/v1/model \
  -H "content-type: application/json" \
  -d '{
  "job": {
    "lines": [{ "task": "d-rack", "qty": 20 }, { "task": "d-cdu", "qty": 4 }],
    "crew": 4, "experience": "some",
    "conditions": { "access": "ground", "live": false, "congestion": "some",
                    "night": false, "week": 40, "outdoor": false, "inspection": true }
  },
  "seed": 1,
  "records": [{ "task": "d-rack", "qty": 18, "crew": 4, "experience": "some", "hours": 132,
                "job": "past-1", "conditions": { "access": "ground", "live": false,
                "congestion": "some", "night": false, "week": 40, "outdoor": false,
                "inspection": false } }]
}'`;

/** The task model (6 Dec 2026): the tool, its limits and sources, the API and the order form. */
export default async function ModelPage({ params }: PageProps<"/[lang]/model">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const L = TOOL[lang];
  const ja = lang === "ja";
  return (
    <Shell lang={lang} t={t} current="/model">
      <PageHead lang={lang} t={t} path="/model" label={L.label} title={L.title} intro={L.intro} />
      <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:py-14">
        <ModelTool lang={lang} />
      </section>

      <section className="mx-auto max-w-[1280px] px-4 pb-6 sm:px-8">
        <details className="rounded-xl border border-line bg-white p-5" id="limits">
          <summary className="cursor-pointer text-[17px] font-semibold text-navy">{L.limitsTitle}</summary>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink/85">
            {L.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </details>
        <details className="mt-3 rounded-xl border border-line bg-white p-5" id="sources">
          <summary className="cursor-pointer text-[17px] font-semibold text-navy">{L.sourcesTitle}</summary>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[14px] leading-relaxed">
              <tbody>
                {PRIOR_SOURCES.map((s) => (
                  <tr key={s.doi} className="border-t border-line align-top">
                    <td className="w-[28%] py-3 pr-4 font-semibold text-navy">{ja ? s.ours.ja : s.ours.en}</td>
                    <td className="w-[34%] py-3 pr-4">{ja ? s.found.ja : s.found.en}</td>
                    <td className="py-3 text-mute">
                      {s.cite}.{" "}
                      <a href={`https://doi.org/${s.doi}`} className="text-navy underline underline-offset-2" rel="noopener" target="_blank">
                        doi:{s.doi}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <section id="api" className="mx-auto max-w-[1280px] scroll-mt-24 px-4 py-10 sm:px-8">
        <h2 className="font-display text-[32px] text-navy sm:text-[40px]">{L.apiTitle}</h2>
        <p className="mt-3 max-w-[44rem] text-[16px] leading-relaxed text-ink/80">{L.apiIntro}</p>
        <pre className="mt-5 overflow-x-auto rounded-xl bg-navy-deep p-5 text-[12.5px] leading-relaxed text-white/90">{API_EXAMPLE}</pre>
        <ul className="mt-4 space-y-1.5 font-mono text-[13px] text-navy">
          <li>GET  /api/v1/model</li>
          <li>POST /api/v1/model</li>
          <li>GET  /api/v1/model/schema</li>
          <li>POST /api/v1/protocol/validate</li>
        </ul>
      </section>

      <section id="order" className="scroll-mt-24 bg-sky">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
          <h2 className="font-display text-[32px] text-navy sm:text-[40px]">{L.orderTitle}</h2>
          <Card className="mt-6">
            <ModelOrderForm lang={lang} countries={countryOptions(lang)} />
          </Card>
        </div>
      </section>
    </Shell>
  );
}
