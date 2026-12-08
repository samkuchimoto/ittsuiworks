import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { H2, Hash, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { DAY0, NOTE00, NOTE00_JA, SIM, SIM_JA } from "@/content/hdph-site";
import { R1 } from "@/content/research-site";
import day0 from "@/lib/hdph/day0.json";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor, type Locale } from "@/lib/site";

const PATH = "/notes/00-day0-audit";

/** One shape for both languages. Japanese (7 Dec 2026): results and limits only, the same numbers, no method detail. */
const TX = {
  en: {
    metaTitle: NOTE00.metaTitle,
    metaDescription: NOTE00.metaDescription,
    label: NOTE00.label,
    title: NOTE00.title,
    intro: NOTE00.intro,
    limit: SIM,
    passedOf: "frozen pass marks met",
    lock: NOTE00.lock,
    lockNote: NOTE00.lockNote,
    tests: NOTE00.tests,
    criteria: "",
    compare: NOTE00.compare,
    passed: NOTE00.passed,
    failed: NOTE00.failed,
    failedTitle: NOTE00.lessons,
    failedList: NOTE00.lessonList,
    predicted: NOTE00.predicted,
    predictions: NOTE00.predictions,
    notRunTitle: NOTE00.notRun,
    notRunText: NOTE00.notRunText,
    figures: "Figures",
    playground: (
      <>
        T0:{" "}
        <a href="/playground" className="font-semibold underline underline-offset-2">
          the playground
        </a>{" "}
        replays episode 1 for all four controllers.
      </>
    ) as ReactNode,
    data: NOTE00.data,
    dataNote: NOTE00.dataNote,
    limits: NOTE00.limits,
    limitList: NOTE00.limitList,
    run: (when: string) => `Run ${when} Tokyo · report SHA-256`,
    labels: DAY0.labels,
    cols: { disc: "Sampled balance, worst run (J)", cont: "Continuous check, worst run (J)", nonzero: "Runs > 0 (continuous)", speed: "Top speed after loss (m/s)", p99: "Step time P99 (ms)", err: "Final error, median (mm)", lat: "Lateral, median (mm)", noTank: "no tank" },
    figAlt: "T0b: final error and lateral error per run for four controllers, median marked",
  },
  ja: {
    metaTitle: NOTE00_JA.metaTitle,
    metaDescription: NOTE00_JA.metaDescription,
    label: NOTE00_JA.label,
    title: NOTE00_JA.title,
    intro: NOTE00_JA.intro,
    limit: SIM_JA,
    passedOf: NOTE00_JA.passedOf,
    lock: NOTE00_JA.lock,
    lockNote: NOTE00_JA.lockNote,
    tests: NOTE00_JA.tests,
    criteria: NOTE00_JA.criteria,
    compare: NOTE00_JA.compare,
    passed: NOTE00_JA.passed,
    failed: NOTE00_JA.failed,
    failedTitle: NOTE00_JA.failedTitle,
    failedList: NOTE00_JA.failedList,
    predicted: NOTE00_JA.predicted,
    predictions: NOTE00_JA.predictions,
    notRunTitle: NOTE00_JA.notRunTitle,
    notRunText: NOTE00_JA.notRunText,
    figures: NOTE00_JA.figures,
    playground: (
      <a href="/playground" hrefLang="en" className="underline underline-offset-2">
        {NOTE00_JA.playground}
      </a>
    ) as ReactNode,
    data: NOTE00_JA.data,
    dataNote: NOTE00_JA.dataNote,
    limits: NOTE00_JA.limits,
    limitList: NOTE00_JA.limitList,
    run: (when: string) => `${NOTE00_JA.run} ${when}・報告書 SHA-256`,
    labels: NOTE00_JA.labels,
    cols: NOTE00_JA.cols,
    figAlt: "T0b：4つの制御器の試行ごとの最終誤差と横方向の誤差（線は中央値）",
  },
} satisfies Record<Locale, unknown>;

export async function generateMetadata({ params }: PageProps<"/[lang]/notes/00-day0-audit">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const T = TX[lang];
  const url = pathFor(lang, PATH);
  return {
    title: T.metaTitle,
    description: T.metaDescription,
    alternates: alternates(lang, PATH),
    openGraph: { type: "article", siteName: lang === "ja" ? "一対ワークス" : "Ittsui Works", url, title: T.metaTitle, description: T.metaDescription, locale: lang === "ja" ? "ja_JP" : "en_US", images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

const g = (x: unknown, d = 3) => (typeof x === "number" ? (x === 0 ? "0" : Math.abs(x) < 1e-3 ? x.toExponential(1) : Number(x.toPrecision(d)).toString()) : "–");

type Row = Record<string, unknown>;
type Col = { head: string; cell: (s: Row) => string };
const cols = (T: (typeof TX)[Locale]) => ({
  t0: [
    { head: T.cols.disc, cell: (s) => g(s.E_viol_disc_max_J) },
    { head: T.cols.cont, cell: (s) => ("E_viol_cont_max_J" in s ? g(s.E_viol_cont_max_J) : T.cols.noTank) },
    { head: T.cols.nonzero, cell: (s) => ("E_viol_cont_episodes_nonzero" in s ? `${s.E_viol_cont_episodes_nonzero} / ${s.episodes}` : "–") },
    { head: T.cols.speed, cell: (s) => g(s.max_speed_after_loss_max) },
    { head: T.cols.p99, cell: (s) => g((s.latency_kernel_ms as { p99: number }).p99) },
  ] as Col[],
  t0b: [
    { head: T.cols.err, cell: (s) => g(s.final_error_mm_median) },
    { head: T.cols.lat, cell: (s) => g(s.final_lateral_error_mm_median) },
    { head: T.cols.disc, cell: (s) => g(s.E_viol_disc_max_J) },
    { head: T.cols.cont, cell: (s) => ("E_viol_cont_max_J" in s ? g(s.E_viol_cont_max_J) : T.cols.noTank) },
  ] as Col[],
});

function Table({ summary, cols, T }: { summary: Record<string, Row>; cols: Col[]; T: (typeof TX)[Locale] }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-[#121417]/10">
      <table className="w-full min-w-[640px] bg-white text-left text-[14px]">
        <thead className="bg-[#121417] text-[12.5px] text-white/80">
          <tr>
            <th className="px-4 py-3 font-semibold">{T.compare}</th>
            {cols.map((c) => (
              <th key={c.head} className="px-4 py-3 font-semibold">
                {c.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.entries(summary).map(([k, s]) => (
            <tr key={k} className={`border-t border-[#121417]/10 ${k === "hdph_v02" ? "bg-[#eef5ff]" : ""}`}>
              <td className="px-4 py-3 font-semibold">{T.labels[k] ?? k}</td>
              {cols.map((c) => (
                <td key={c.head} className="px-4 py-3 font-mono tabular-nums">
                  {c.cell(s)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Criteria({ test, T }: { test: typeof DAY0.t0; T: (typeof TX)[Locale] }) {
  return (
    <>
      {T.criteria && <p className="mt-4 text-[12.5px] text-[#121417]/55">{T.criteria}</p>}
      <ul className="mt-2 divide-y divide-[#121417]/10 rounded-xl bg-white ring-1 ring-[#121417]/10">
        {test.criteria.map((c) => (
          <li key={c.name} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <code lang="en" className="font-mono text-[13px] text-[#121417]/85">
              {c.name}
            </code>
            <span className="flex shrink-0 items-center gap-3 text-[13.5px]">
              <span className="font-mono tabular-nums text-[#121417]/70">
                {g(c.value)} {c.op} {g(c.mark)}
              </span>
              <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${c.pass ? "bg-[#e6f4ea] text-[#1e6b3a]" : "bg-[#fde8e1] text-[#a5370f]"}`}>
                {c.pass ? T.passed : T.failed}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Technical Note 00 (7 Dec 2026 blueprint: "/notes/00-day0-audit", immutable URL, lock hash, full tables with failures,
 * CSV download, source code private before a patent), in English and Japanese. Numbers come from the official reports
 * via src/lib/hdph/day0.json. The plain limit sits under the result, word for word.
 */
export default async function Note00({ params }: PageProps<"/[lang]/notes/00-day0-audit">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const T = TX[lang];
  const C = cols(T);
  const t = getDictionary(lang);
  const media = day0.media as Record<string, { path: string; sha256: string }>;
  return (
    <Shell lang={lang} t={t} current={PATH}>
      <Paper lang={lang} path={PATH} label={T.label} title={T.title} intro={T.intro}>
        {/* 8 Dec 2026: this note stays as written on 7 Dec; one line points to what came after. */}
        <p className="mb-6 rounded-xl bg-[#fff4e0] px-5 py-4 text-[15px] leading-relaxed text-[#121417]">
          {lang === "ja"
            ? `その後：R1（v0.3、2026年12月8日）で、事前に固定した${R1.total}項目の基準のうち${R1.passed}項目を達成しました。処理時間は再試験していません。`
            : `Since then: R1 (v0.3, 8 Dec 2026) met ${R1.passed} of ${R1.total} frozen pass marks. Step time not retested.`}{" "}
          <a href={pathFor(lang, "/results#r1")} className="font-semibold underline underline-offset-2">
            {lang === "ja" ? "検証済みの結果" : "Verified results"} →
          </a>
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#121417] p-5 text-white sm:col-span-1">
            <p className="font-display text-[44px] leading-none">
              {DAY0.passed} / {DAY0.total}
            </p>
            <p className="mt-2 text-[14px] text-white/70">{T.passedOf}</p>
          </div>
          <div className="rounded-xl bg-white p-5 ring-1 ring-[#121417]/10 sm:col-span-2">
            <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#121417]/55">{T.lock}</p>
            <p className="mt-2">
              <Hash value={DAY0.lockSha} />
            </p>
            <p className="mt-2 text-[13.5px] text-[#121417]/65">{T.lockNote}</p>
          </div>
        </div>
        <p role="note" className="mt-4 rounded-xl border-l-4 border-[#c8461b] bg-white px-5 py-4 text-[15.5px] font-semibold ring-1 ring-[#121417]/10">
          {T.limit}
        </p>

        <H2>{T.failedTitle}</H2>
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {T.failedList.map((x) => (
            <li key={x} className="rounded-xl bg-white p-5 text-[15px] leading-relaxed text-[#121417]/85 ring-1 ring-[#121417]/10">
              {x}
            </li>
          ))}
        </ul>

        <H2>{T.notRunTitle}</H2>
        <p className="mt-3 max-w-[48rem] text-[15.5px] leading-relaxed text-[#121417]/80">{T.notRunText}</p>

        {(["t0", "t0b"] as const).map((k) => {
          const test = DAY0[k];
          const info = T.tests[k];
          return (
            <section key={k} aria-labelledby={`h-${k}`}>
              <H2 id={`h-${k}`}>{info.title}</H2>
              <p className="mt-3 max-w-[48rem] text-[15.5px] leading-relaxed text-[#121417]/80">{info.text}</p>
              <Criteria test={test} T={T} />
              <Table summary={test.summary as Record<string, Row>} cols={C[k]} T={T} />
              <p className="mt-2 text-[12.5px] text-[#121417]/55">
                {T.run(test.started_tokyo.slice(0, 16).replace("T", " "))} <Hash value={test.report_sha256} />
              </p>
            </section>
          );
        })}

        <H2>{T.predicted}</H2>
        <ul className="mt-4 max-w-[52rem] divide-y divide-[#121417]/10 rounded-xl bg-white ring-1 ring-[#121417]/10">
          {T.predictions.map((x) => (
            <li key={x.text} className="flex flex-col gap-1 px-4 py-3 text-[14.5px] sm:flex-row sm:justify-between sm:gap-6">
              <span>{x.text}</span>
              <span className="text-[#121417]/65">{x.outcome}</span>
            </li>
          ))}
        </ul>

        <H2>{T.figures}</H2>
        <p className="mt-3 text-[15px] text-[#121417]/75">{T.playground}</p>
        <div className="mt-4 max-w-[900px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media["day0_t0b_error.png"].path} alt={T.figAlt} className="w-full rounded-xl bg-white ring-1 ring-[#121417]/10" />
        </div>

        <H2>{T.data}</H2>
        <ul className="mt-4 space-y-3 text-[14.5px]">
          {(["t0", "t0b"] as const).map((k) => (
            <li key={k} className="rounded-xl bg-white p-4 ring-1 ring-[#121417]/10">
              <a href={DAY0[k].csv.path} className="font-semibold underline underline-offset-2">
                {DAY0[k].csv.path.split("/").pop()}
              </a>{" "}
              <span className="text-[#121417]/55">SHA-256</span> <Hash value={DAY0[k].csv.sha256} />
            </li>
          ))}
          <li className="rounded-xl bg-white p-4 ring-1 ring-[#121417]/10">
            <a href={media["day0_side_by_side.mp4"].path} className="font-semibold underline underline-offset-2">
              day0-side-by-side.mp4
            </a>{" "}
            <span className="text-[#121417]/55">SHA-256</span> <Hash value={media["day0_side_by_side.mp4"].sha256} />
          </li>
        </ul>
        <p className="mt-2 text-[13px] text-[#121417]/55">{T.dataNote}</p>

        <H2>{T.limits}</H2>
        <ul className="mt-3 max-w-[52rem] list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[#121417]/75">
          {T.limitList.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Paper>
    </Shell>
  );
}
