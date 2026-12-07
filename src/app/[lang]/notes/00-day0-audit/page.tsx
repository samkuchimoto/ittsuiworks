import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { H2, Hash, Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { DAY0, NOTE00 } from "@/content/hdph-site";
import day0 from "@/lib/hdph/day0.json";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/notes/00-day0-audit">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: NOTE00.metaTitle,
    description: NOTE00.metaDescription,
    alternates: { canonical: `${SITE_URL}/notes/00-day0-audit` },
    openGraph: { type: "article", siteName: "Ittsui Works", url: `${SITE_URL}/notes/00-day0-audit`, title: NOTE00.metaTitle, description: NOTE00.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

const g = (x: unknown, d = 3) => (typeof x === "number" ? (x === 0 ? "0" : Math.abs(x) < 1e-3 ? x.toExponential(1) : Number(x.toPrecision(d)).toString()) : "–");
const L = DAY0.labels;

type Row = Record<string, unknown>;
const T0_COLS: { head: string; cell: (s: Row) => string }[] = [
  { head: "Sampled balance, worst run (J)", cell: (s) => g(s.E_viol_disc_max_J) },
  { head: "Continuous check, worst run (J)", cell: (s) => ("E_viol_cont_max_J" in s ? g(s.E_viol_cont_max_J) : "no tank") },
  { head: "Runs > 0 (continuous)", cell: (s) => ("E_viol_cont_episodes_nonzero" in s ? `${s.E_viol_cont_episodes_nonzero} / ${s.episodes}` : "–") },
  { head: "Top speed after loss (m/s)", cell: (s) => g(s.max_speed_after_loss_max) },
  { head: "Step time P99 (ms)", cell: (s) => g((s.latency_kernel_ms as { p99: number }).p99) },
];
const T0B_COLS: { head: string; cell: (s: Row) => string }[] = [
  { head: "Final error, median (mm)", cell: (s) => g(s.final_error_mm_median) },
  { head: "Lateral, median (mm)", cell: (s) => g(s.final_lateral_error_mm_median) },
  { head: "Sampled balance, worst run (J)", cell: (s) => g(s.E_viol_disc_max_J) },
  { head: "Continuous check, worst run (J)", cell: (s) => ("E_viol_cont_max_J" in s ? g(s.E_viol_cont_max_J) : "no tank") },
];

function Table({ summary, cols }: { summary: Record<string, Row>; cols: { head: string; cell: (s: Row) => string }[] }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-[#121417]/10">
      <table className="w-full min-w-[640px] bg-white text-left text-[14px]">
        <thead className="bg-[#121417] text-[12.5px] text-white/80">
          <tr>
            <th className="px-4 py-3 font-semibold">{NOTE00.compare}</th>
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
              <td className="px-4 py-3 font-semibold">{L[k] ?? k}</td>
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

function Criteria({ test }: { test: typeof DAY0.t0 }) {
  return (
    <ul className="mt-4 divide-y divide-[#121417]/10 rounded-xl bg-white ring-1 ring-[#121417]/10">
      {test.criteria.map((c) => (
        <li key={c.name} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <code className="font-mono text-[13px] text-[#121417]/85">{c.name}</code>
          <span className="flex shrink-0 items-center gap-3 text-[13.5px]">
            <span className="font-mono tabular-nums text-[#121417]/70">
              {g(c.value)} {c.op} {g(c.mark)}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${c.pass ? "bg-[#e6f4ea] text-[#1e6b3a]" : "bg-[#fde8e1] text-[#a5370f]"}`}>
              {c.pass ? NOTE00.passed : NOTE00.failed}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Technical Note 00 (7 Dec 2026 blueprint: "/notes/00-day0-audit", immutable URL, lock hash, full tables with failures,
 * CSV download, source code private before a patent). Numbers come from the official reports via src/lib/hdph/day0.json.
 */
export default async function Note00({ params }: PageProps<"/[lang]/notes/00-day0-audit">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/notes/00-day0-audit");
  const t = getDictionary("en");
  const media = day0.media as Record<string, { path: string; sha256: string }>;
  return (
    <Shell lang="en" t={t} current="/notes/00-day0-audit">
      <Paper label={NOTE00.label} title={NOTE00.title} intro={NOTE00.intro}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#121417] p-5 text-white sm:col-span-1">
            <p className="font-display text-[44px] leading-none">
              {DAY0.passed} / {DAY0.total}
            </p>
            <p className="mt-2 text-[14px] text-white/70">frozen pass marks met</p>
          </div>
          <div className="rounded-xl bg-white p-5 ring-1 ring-[#121417]/10 sm:col-span-2">
            <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#121417]/55">{NOTE00.lock}</p>
            <p className="mt-2">
              <Hash value={DAY0.lockSha} />
            </p>
            <p className="mt-2 text-[13.5px] text-[#121417]/65">{NOTE00.lockNote}</p>
          </div>
        </div>

        {(["t0", "t0b"] as const).map((k) => {
          const test = DAY0[k];
          const info = NOTE00.tests[k];
          return (
            <section key={k} aria-labelledby={`h-${k}`}>
              <H2 id={`h-${k}`}>{info.title}</H2>
              <p className="mt-3 max-w-[48rem] text-[15.5px] leading-relaxed text-[#121417]/80">{info.text}</p>
              <Criteria test={test} />
              <Table summary={test.summary as Record<string, Row>} cols={k === "t0" ? T0_COLS : T0B_COLS} />
              <p className="mt-2 text-[12.5px] text-[#121417]/55">
                Run {test.started_tokyo.slice(0, 16).replace("T", " ")} Tokyo · report SHA-256 <Hash value={test.report_sha256} />
              </p>
            </section>
          );
        })}

        <H2>{NOTE00.lessons}</H2>
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {NOTE00.lessonList.map((x) => (
            <li key={x} className="rounded-xl bg-white p-5 text-[15px] leading-relaxed text-[#121417]/85 ring-1 ring-[#121417]/10">
              {x}
            </li>
          ))}
        </ul>

        <H2>{NOTE00.predicted}</H2>
        <ul className="mt-4 max-w-[52rem] divide-y divide-[#121417]/10 rounded-xl bg-white ring-1 ring-[#121417]/10">
          {NOTE00.predictions.map((x) => (
            <li key={x.text} className="flex flex-col gap-1 px-4 py-3 text-[14.5px] sm:flex-row sm:justify-between sm:gap-6">
              <span>{x.text}</span>
              <span className="text-[#121417]/65">{x.outcome}</span>
            </li>
          ))}
        </ul>

        <H2>{NOTE00.notRun}</H2>
        <p className="mt-3 max-w-[48rem] text-[15.5px] leading-relaxed text-[#121417]/80">{NOTE00.notRunText}</p>

        <H2>Figures</H2>
        <p className="mt-3 text-[15px] text-[#121417]/75">
          T0:{" "}
          <a href="/playground" className="font-semibold underline underline-offset-2">
            the playground
          </a>{" "}
          replays episode 1 for all four controllers.
        </p>
        <div className="mt-4 max-w-[900px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media["day0_t0b_error.png"].path} alt="T0b: final error and lateral error per run for four controllers, median marked" className="w-full rounded-xl bg-white ring-1 ring-[#121417]/10" />
        </div>

        <H2>{NOTE00.data}</H2>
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
        <p className="mt-2 text-[13px] text-[#121417]/55">{NOTE00.dataNote}</p>

        <H2>{NOTE00.limits}</H2>
        <ul className="mt-3 max-w-[52rem] list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[#121417]/75">
          {NOTE00.limitList.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Paper>
    </Shell>
  );
}
