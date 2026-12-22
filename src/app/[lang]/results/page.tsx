import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Board } from "@/components/Board";
import { Shell } from "@/components/Shell";
import { H2, Hash, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { KERNEL, NOTE00, NOTE00_JA, SIM, SIM_JA } from "@/content/hdph-site";
import { L1, L2, L3, L4, R1, R2, RESEARCH, shown } from "@/content/research-site";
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
 * Every pre-registered result, newest first, failures kept. Results first (the founder, 15 Dec 2026): the board of every
 * frozen test opens the page; each section then shows its tables before its text. R2, L4, L3, L2, L1 and R1 in full with
 * their hashes and per-run data, Day 0 and the task model by link. Outcomes only, no method detail.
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
      <Paper lang={lang} path="/results" label={R.label} title={R.title}>
        <div className="-mt-4">
          <Board lang={lang} />
          <p className="mt-4 max-w-[56rem] text-[13.5px] leading-relaxed text-[#121417]/60">{R.boardNote}</p>
        </div>

        <div className="mt-10 rounded-2xl bg-[#121417] p-6 text-white sm:p-8">
          <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-white/60">{R.notTitle}</p>
          <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-[17px]">
            {R.not.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>

        <LabResult
          id="r2"
          label={R.r2Label}
          title={R.r2Title}
          intro={R.r2Intro}
          head={[R.criterion, R.result, R.met]}
          rows={R2.rows(ja)}
          notes={R.r2Notes}
          credit={R.r2Credit}
          lockLabel={R.lock}
          asked={R.asked}
          lockSha={R2.lockSha}
          data={[{ href: R2.csv.path, label: R.r2Data, sha: R2.csv.sha256 }]}
        />
        <LabResult
          id="l4"
          label={R.l4Label}
          title={R.l4Title}
          intro={R.l4Intro}
          head={[R.rule, R.result, R.holds]}
          rows={L4.rules.map((c) => ({ key: c.key, text: ja ? c.ja : c.en, value: c.value, pass: c.pass }))}
          notes={R.l4Notes}
          credit={R.l4Credit}
          lockLabel={R.lock}
          asked={R.asked}
          lockSha={L4.lockSha}
          data={(["learning", "error_structure"] as const).map((k) => ({ href: L4.csv[k].path, label: R.l4Data[k], sha: L4.csv[k].sha256 }))}
          before={
            <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-[#121417]/10">
              <table className="w-full min-w-[520px] text-left text-[14.5px]">
                <thead className="text-[12.5px] text-[#121417]/55">
                  <tr>
                    <th className="px-5 pb-1 pt-3 font-normal">{R.l4MatrixHead}</th>
                    {L4.nets.map((n) => (
                      <th key={n} className="whitespace-nowrap px-3 pb-1 pt-3 text-right font-normal">{R.l4Nets[n]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#121417]/10">
                  {L4.matrix.map((m) => (
                    <tr key={m.key}>
                      <td className="px-5 py-3 leading-snug">{ja ? m.ja : m.en}</td>
                      {m.cells.map((c, i) => (
                        <td key={i} className="whitespace-nowrap px-3 py-3 text-right font-mono text-[13.5px]">
                          {c.value} <span className={`ml-1 font-sans font-semibold ${c.holds ? "text-[#1e6b3a]" : "text-[#9b2c17]"}`}>{c.holds ? "✓" : "✗"}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
        />

        <LabResult
          id="l3"
          label={R.l3Label}
          title={R.l3Title}
          intro={R.l3Intro}
          head={[R.rule, R.result, R.holds]}
          rows={L3.rules.map((c) => ({ key: c.key, text: ja ? c.ja : c.en, value: c.value, pass: c.pass }))}
          notes={R.l3Notes}
          credit={R.l3Credit}
          lockLabel={R.lock}
          asked={R.asked}
          lockSha={L3.lockSha}
          data={(["new_job", "original_range", "error_structure", "learning"] as const).map((k) => ({ href: L3.csv[k].path, label: R.l3Data[k], sha: L3.csv[k].sha256 }))}
          before={
            <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-[#121417]/10">
              <table className="w-full min-w-[560px] text-left text-[14.5px]">
                <thead className="text-[12.5px] text-[#121417]/55">
                  <tr>
                    <th className="px-5 pb-1 pt-3 font-normal">{R.l3MatrixHead}</th>
                    {L3.jobs.map((j) => (
                      <th key={j} className="whitespace-nowrap px-3 pb-1 pt-3 text-right font-normal">{R.l3Jobs[j]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#121417]/10">
                  {L3.matrix.map((m) => (
                    <tr key={m.key}>
                      <td className="px-5 py-3 leading-snug">{ja ? m.ja : m.en}</td>
                      {m.cells.map((c, i) => (
                        <td key={i} className="whitespace-nowrap px-3 py-3 text-right font-mono text-[13.5px]">
                          {c.ratio.toFixed(2)}× <span className={`ml-1 font-sans font-semibold ${c.holds ? "text-[#1e6b3a]" : "text-[#9b2c17]"}`}>{c.holds ? "✓" : "✗"}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
        />

        <LabResult
          id="l2"
          label={R.l2Label}
          title={R.l2Title}
          intro={R.l2Intro}
          head={[R.rule, R.result, R.holds]}
          rows={L2.rules.map((c) => ({ key: c.key, text: ja ? c.ja : c.en, value: c.value, pass: c.pass }))}
          notes={R.l2Notes}
          credit={R.l2Credit}
          lockLabel={R.lock}
          asked={R.asked}
          lockSha={L2.lockSha}
          data={(["heldout", "agreement", "perturbation"] as const).map((k) => ({ href: L2.csv[k].path, label: R.l2Data[k], sha: L2.csv[k].sha256 }))}
        />

        <LabResult
          id="l1"
          label={R.l1Label}
          title={R.l1Title}
          intro={R.l1Intro}
          head={[R.criterion, R.result, R.met]}
          rows={L1.marks.map((c) => ({ key: c.key, text: ja ? c.ja : c.en, value: c.value, pass: c.pass }))}
          notes={R.l1Notes}
          credit={R.l1Credit}
          lockLabel={R.lock}
          asked={R.asked}
          lockSha={L1.lockSha}
          data={(["heldout", "agreement"] as const).map((k) => ({ href: L1.csv[k].path, label: R.l1Data[k], sha: L1.csv[k].sha256 }))}
        />

        <section id="r1" aria-labelledby="r1-title" className="scroll-mt-20">
          <H2>{R.r1Label}</H2>
          <h2 id="r1-title" className="font-display mt-3 max-w-[860px] text-[28px] leading-tight sm:text-[34px]">
            {R.r1Title}
          </h2>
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
          <p className="mt-6 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#121417]/50">{R.asked}</p>
          <p className="mt-2 max-w-[46rem] text-[15px] leading-relaxed text-[#121417]/70">{R.r1Intro}</p>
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

type Row = { key: string; text: string; value: string; pass: boolean };

/** One lab investigation: frozen rules and their outcomes, notes, credit, lock and per-run data with hashes. */
function LabResult(p: { id: string; label: string; title: string; intro: string; asked: string; before?: ReactNode; head: string[]; rows: Row[]; notes: string[]; credit: string; lockLabel: string; lockSha: string; data: { href: string; label: string; sha: string }[] }) {
  return (
    <section id={p.id} aria-labelledby={`${p.id}-title`} className="scroll-mt-20">
      <H2>{p.label}</H2>
      <h2 id={`${p.id}-title`} className="font-display mt-3 max-w-[860px] text-[28px] leading-tight sm:text-[34px]">
        {p.title}
      </h2>
      {p.before}
      <div className="mt-6 overflow-hidden rounded-2xl bg-white ring-1 ring-[#121417]/10">
        <table className="w-full text-left text-[14.5px]">
          <thead className="text-[12.5px] text-[#121417]/55">
            <tr>
              <th className="px-5 pb-1 pt-3 font-normal">{p.head[0]}</th>
              <th className="px-3 pb-1 pt-3 font-normal">{p.head[1]}</th>
              <th className="whitespace-nowrap px-5 pb-1 pt-3 text-right font-normal">{p.head[2]}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#121417]/10">
            {p.rows.map((c) => (
              <tr key={c.key}>
                <td className="px-5 py-3 leading-snug">{c.text}</td>
                <td className="px-3 py-3 font-mono text-[13.5px] sm:whitespace-nowrap">{c.value}</td>
                <td className={`px-5 py-3 text-right font-semibold ${c.pass ? "text-[#1e6b3a]" : "text-[#9b2c17]"}`}>{c.pass ? "✓" : "✗"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-6 max-w-[56rem] list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#121417]/80">
        {p.notes.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <p className="mt-6 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#121417]/50">{p.asked}</p>
      <p className="mt-2 max-w-[46rem] text-[15px] leading-relaxed text-[#121417]/70">{p.intro}</p>
      <p className="mt-4 max-w-[56rem] text-[13.5px] leading-relaxed text-[#121417]/60">{p.credit}</p>
      <ul className="mt-6 divide-y divide-[#121417]/10 rounded-2xl bg-white ring-1 ring-[#121417]/10">
        <li className="px-5 py-4 text-[15px]">
          <p className="text-[#121417]/65">{p.lockLabel}</p>
          <p className="mt-1">
            <Hash value={p.lockSha} />
          </p>
        </li>
        {p.data.map((d) => (
          <li key={d.href} className="px-5 py-4 text-[15px]">
            <a href={d.href} className="font-semibold underline underline-offset-2">
              {d.label}
            </a>
            <p className="mt-1">
              <Hash value={d.sha} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
