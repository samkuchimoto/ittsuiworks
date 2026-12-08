import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { H2, Hash, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { KERNEL, NOTE00, NOTE00_JA, SIM, SIM_JA } from "@/content/hdph-site";
import { L1, R1, RESEARCH, shown } from "@/content/research-site";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/results">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const R = RESEARCH[lang].results;
  return {
    title: R.metaTitle,
    description: R.metaDescription,
    alternates: alternates(lang, "/results"),
    openGraph: { type: "website", siteName: "Ittsui Works", title: R.metaTitle, description: R.metaDescription, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/**
 * Every pre-registered result (8 Dec 2026), newest first, failures kept: L1 and R1 in full with its hashes and per-run data,
 * then Day 0 and the task model by link. What has not been achieved comes first. Outcomes only, no method detail.
 */
export default async function Results({ params }: PageProps<"/[lang]/results">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const R = RESEARCH[lang].results;
  const ja = lang === "ja";
  const tests = [
    { key: "t0" as const, test: R1.t0, runs: R1.runs.t0 },
    { key: "t0b" as const, test: R1.t0b, runs: R1.runs.t0b },
  ];
  return (
    <Shell lang={lang} t={t} current="/results">
      <Paper lang={lang} path="/results" label={R.label} title={R.title} intro={R.intro}>
        <div className="rounded-2xl bg-[#121417] p-6 text-white sm:p-8">
          <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-white/60">{R.notTitle}</p>
          <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-[17px]">
            {R.not.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>

        <section id="l1" aria-labelledby="l1-title" className="scroll-mt-20">
          <H2>{R.l1Label}</H2>
          <h2 id="l1-title" className="font-display mt-3 max-w-[860px] text-[28px] leading-tight sm:text-[34px]">
            {R.l1Title}
          </h2>
          <p className="mt-3 max-w-[46rem] text-[15.5px] leading-relaxed text-[#121417]/70">{R.l1Intro}</p>
          <div className="mt-6 overflow-hidden rounded-2xl bg-white ring-1 ring-[#121417]/10">
            <table className="w-full text-left text-[14.5px]">
              <thead className="text-[12.5px] text-[#121417]/55">
                <tr>
                  <th className="px-5 pb-1 pt-3 font-normal">{R.criterion}</th>
                  <th className="px-3 pb-1 pt-3 font-normal">{R.result}</th>
                  <th className="whitespace-nowrap px-5 pb-1 pt-3 text-right font-normal">{R.met}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#121417]/10">
                {L1.marks.map((c) => (
                  <tr key={c.key}>
                    <td className="px-5 py-3 leading-snug">{ja ? c.ja : c.en}</td>
                    <td className="px-3 py-3 font-mono text-[13.5px] sm:whitespace-nowrap">{c.value}</td>
                    <td className={`px-5 py-3 text-right font-semibold ${c.pass ? "text-[#1e6b3a]" : "text-[#9b2c17]"}`}>{c.pass ? "✓" : "✗"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-6 max-w-[56rem] list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#121417]/80">
            {R.l1Notes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="mt-4 max-w-[56rem] text-[13.5px] leading-relaxed text-[#121417]/60">{R.l1Credit}</p>
          <ul className="mt-6 divide-y divide-[#121417]/10 rounded-2xl bg-white ring-1 ring-[#121417]/10">
            <li className="px-5 py-4 text-[15px]">
              <p className="text-[#121417]/65">{R.lock}</p>
              <p className="mt-1">
                <Hash value={L1.lockSha} />
              </p>
            </li>
            {(["heldout", "agreement"] as const).map((k) => (
              <li key={k} className="px-5 py-4 text-[15px]">
                <a href={L1.csv[k].path} className="font-semibold underline underline-offset-2">
                  {R.l1Data[k]}
                </a>
                <p className="mt-1">
                  <Hash value={L1.csv[k].sha256} />
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section id="r1" aria-labelledby="r1-title" className="scroll-mt-20">
          <H2>{R.r1Label}</H2>
          <h2 id="r1-title" className="font-display mt-3 max-w-[860px] text-[28px] leading-tight sm:text-[34px]">
            {R.r1Title}
          </h2>
          <p className="mt-3 max-w-[46rem] text-[15.5px] leading-relaxed text-[#121417]/70">{R.r1Intro}</p>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {tests.map(({ key, test, runs }) => (
              <div key={key} className="overflow-hidden rounded-2xl bg-white ring-1 ring-[#121417]/10">
                <p className="border-b border-[#121417]/10 px-5 py-4 font-semibold">
                  {R.tests[key]} <span className="font-normal text-[#121417]/55">· {ja ? `${runs}回` : `${runs} runs`}</span>
                </p>
                <table className="w-full text-left text-[14.5px]">
                  <thead className="text-[12.5px] text-[#121417]/55">
                    <tr>
                      <th className="px-5 pb-1 pt-3 font-normal">{R.criterion}</th>
                      <th className="px-3 pb-1 pt-3 font-normal">{R.result}</th>
                      <th className="px-5 pb-1 pt-3 text-right font-normal">{R.met}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#121417]/10">
                    {test.criteria.map((c) => (
                      <tr key={c.en}>
                        <td className="px-5 py-3 leading-snug">{ja ? c.ja : c.en}</td>
                        <td className="whitespace-nowrap px-3 py-3 font-mono text-[13.5px]">{shown(c, runs, lang)}</td>
                        <td className={`px-5 py-3 text-right font-semibold ${c.pass ? "text-[#1e6b3a]" : "text-[#9b2c17]"}`}>{c.pass ? "✓" : "✗"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
          <ul className="mt-6 max-w-[56rem] list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#121417]/80">
            {R.notes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="mt-4 max-w-[56rem] text-[13.5px] leading-relaxed text-[#121417]/60">
            {ja ? SIM_JA : SIM} {ja ? NOTE00_JA.limitList[4] : KERNEL.scope} {ja ? NOTE00_JA.limitList[5] : NOTE00.limitList[5]}
          </p>

          <H2>{R.hashes}</H2>
          <ul className="mt-4 divide-y divide-[#121417]/10 rounded-2xl bg-white ring-1 ring-[#121417]/10">
            <li className="px-5 py-4 text-[15px]">
              <p className="text-[#121417]/65">{R.lock}</p>
              <p className="mt-1">
                <Hash value={R1.lockSha} />
              </p>
            </li>
            {tests.map(({ key, test }) => (
              <li key={`${key}-report`} className="px-5 py-4 text-[15px]">
                <p className="text-[#121417]/65">{R.report(test.protocol, test.started_tokyo)}</p>
                <p className="mt-1">
                  <Hash value={test.report_sha256} />
                </p>
              </li>
            ))}
            {tests.map(({ key, test }) => (
              <li key={`${key}-csv`} className="px-5 py-4 text-[15px]">
                <a href={test.csv.path} className="font-semibold underline underline-offset-2">
                  {R.data(test.protocol)}
                </a>
                <p className="mt-1">
                  <Hash value={test.csv.sha256} />
                </p>
              </li>
            ))}
          </ul>
        </section>

        <H2>{R.earlierTitle}</H2>
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {R.earlier.map((e) => (
            <li key={e.href} className="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-[#121417]/10">
              <span className="font-mono text-[12.5px] text-[#121417]/55">{e.label}</span>
              <span className="mt-2 flex-1 text-[15.5px] leading-relaxed">{e.text}</span>
              <a href={pathFor(lang, e.href)} className="mt-4 text-[15px] font-semibold underline underline-offset-2">
                {e.link} →
              </a>
            </li>
          ))}
        </ul>

        <H2>{R.notRunTitle}</H2>
        <ul className="mt-4 max-w-[56rem] list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#121417]/80">
          {R.notRun.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Paper>
    </Shell>
  );
}
