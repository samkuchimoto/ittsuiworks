import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { H2, Paper } from "@/components/hdph/Paper";
import { ReplayConsole } from "@/components/hdph/ReplayConsole";
import { getDictionary } from "@/content";
import { DAY0, PLAYGROUND, SIM } from "@/content/hdph-site";
import day0 from "@/lib/hdph/day0.json";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/playground">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: PLAYGROUND.metaTitle,
    description: PLAYGROUND.metaDescription,
    alternates: { canonical: `${SITE_URL}/playground` },
    openGraph: { type: "website", siteName: "Ittsui Works", url: `${SITE_URL}/playground`, title: PLAYGROUND.metaTitle, description: PLAYGROUND.metaDescription, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

const ROWS = ["osc_fixed", "gufic_se3", "hdph_naive", "hdph_v02"] as const;
const COLOR: Record<string, string> = { osc_fixed: "#ff7a45", gufic_se3: "#9aa3ad", hdph_naive: "#e5b13c", hdph_v02: "#5fb0ff" };

/** Every T0 run as one dot: energy created from nothing (worse of the two checks), log scale, 1e-6 J to 10 J. */
function AllRuns() {
  const runs = day0.t0_runs_worst_J as Record<string, number[]>;
  const W = 900;
  const lo = -6;
  const hi = 1;
  const x = (v: number) => 150 + ((Math.max(lo, Math.log10(Math.max(v, 1e-12))) - lo) / (hi - lo)) * (W - 170);
  const ticks = [-6, -4, -2, 0, 1];
  return (
    <div className="mt-4 overflow-x-auto rounded-2xl bg-[#121417] p-4 sm:p-6">
      <svg viewBox={`0 0 ${W} ${ROWS.length * 46 + 40}`} className="min-w-[640px]" role="img" aria-label={PLAYGROUND.allIntro}>
        {ticks.map((k) => (
          <g key={k}>
            <line x1={x(10 ** k)} x2={x(10 ** k)} y1={10} y2={ROWS.length * 46 + 10} stroke="rgba(255,255,255,0.12)" />
            <text x={x(10 ** k)} y={ROWS.length * 46 + 30} fill="rgba(255,255,255,0.55)" fontSize="12" textAnchor="middle" fontFamily="monospace">
              {k === lo ? "≤ 1e-6 J" : k === 0 ? "1 J" : k === 1 ? "10 J" : `1e${k} J`}
            </text>
          </g>
        ))}
        {ROWS.map((c, r) => (
          <g key={c}>
            <text x={0} y={r * 46 + 36} fill="rgba(255,255,255,0.8)" fontSize="13">
              {c === "osc_fixed" ? "Fixed-gain (OSC)" : c === "gufic_se3" ? "Single-mode tank" : c === "hdph_naive" ? "Naive observer" : "HDPH-SE3 v0.2"}
            </text>
            {(runs[c] ?? []).map((v, k) => (
              <circle key={k} cx={x(v)} cy={r * 46 + 31 + ((k % 7) - 3) * 2.2} r={3.4} fill={COLOR[c]} fillOpacity={0.75} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * The playground (7 Dec 2026 blueprint, 7 Dec 2026). The blueprint asked for a live 1 kHz kernel in the browser with
 * sliders; that would publish the kernel before a patent filing, so this replays the recorded official runs instead.
 */
export default async function Playground({ params }: PageProps<"/[lang]/playground">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/playground");
  const t = getDictionary("en");
  return (
    <Shell lang="en" t={t} current="/playground">
      <Paper label={PLAYGROUND.label} title={PLAYGROUND.title} intro={PLAYGROUND.intro}>
        <ReplayConsole t={PLAYGROUND} />

        {/* The result of the official runs and the plain limit, in full, beside the replay (7 Dec 2026). */}
        <section aria-labelledby="result" className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
          <h2 id="result" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
            {PLAYGROUND.resultLabel}
          </h2>
          <p className="mt-3 flex items-baseline gap-3">
            <span className="font-display text-[44px] leading-none">
              {DAY0.passed} / {DAY0.total}
            </span>
            <span className="text-[15px] text-[#121417]/75">{PLAYGROUND.passedOf}</span>
          </p>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div>
              <h3 className="text-[14px] font-bold text-[#a5370f]">{PLAYGROUND.failedTitle}</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[#121417]/80">
                {PLAYGROUND.failedList.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[14px] font-bold text-[#121417]/70">{PLAYGROUND.notRunTitle}</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[#121417]/80">
                {PLAYGROUND.notRunList.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className="mt-2 text-[14px] leading-relaxed text-[#121417]/65">{PLAYGROUND.notRunWhy}</p>
            </div>
          </div>
          <p className="mt-5 text-[15px] leading-relaxed text-[#121417]/80">
            {PLAYGROUND.since}{" "}
            <a href="/results#r1" className="font-semibold text-[#121417] underline underline-offset-2">
              {PLAYGROUND.sinceLink} →
            </a>
          </p>
          <p role="note" className="mt-5 border-l-4 border-[#c8461b] pl-4 text-[15.5px] font-semibold">
            {SIM}
          </p>
        </section>

        <H2>{PLAYGROUND.allLabel}</H2>
        <p className="mt-2 text-[15px] text-[#121417]/75">{PLAYGROUND.allIntro}</p>
        <AllRuns />
        <p className="mt-3 text-[13.5px] text-[#121417]/60">
          <a href="/notes/00-day0-audit" className="font-semibold text-[#121417] underline underline-offset-2">
            Technical Note 00
          </a>
          {" · "}
          <a href={DAY0.t0.csv.path} className="underline underline-offset-2">
            CSV
          </a>
        </p>
        <p className="mt-10 max-w-[44rem] text-[14px] leading-relaxed text-[#121417]/60">{PLAYGROUND.sliders}</p>
      </Paper>
    </Shell>
  );
}
