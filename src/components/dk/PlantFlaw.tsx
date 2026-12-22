"use client";

import { useMemo, useState } from "react";
import dk1 from "@/lib/lab/dk1.json";
import { SEED, analyze, type Finding, type Report, type Table } from "@/lib/dk/engine";
import { FLAWS, PLANT_CONFIG, TARGET, plant, type Flaw } from "@/lib/dk/plant";
import { DKS } from "@/content/dk-site";
import { DKS_JA } from "@/content/dk-site-ja";

const SIZES = [12, 30, 60];
const falseRate = `${Math.round((dk1.marks.find((m) => m.id === "K1")?.actual ?? 0.05) * 100)} %`;
const pc = (x: number) => `${x < 0 ? "−" : "+"}${Math.abs(x * 100).toFixed(0)} %`;

type Outcome = "found" | "wrong" | "missed" | "quiet" | "alarm";
interface Try {
  flaw: Flaw;
  table: Table;
  report: Report;
  outcome: Outcome;
  shown: Finding | null;
}

function judge(flaw: Flaw, report: Report): { outcome: Outcome; shown: Finding | null } {
  const sig = report.findings.list.filter((f) => f.p_adjusted < 0.05);
  if (flaw === "none") return sig.length ? { outcome: "alarm", shown: sig[0] } : { outcome: "quiet", shown: null };
  const t = TARGET[flaw];
  const hit = sig.find((f) => f.column === t.column && f.kind === t.kind);
  if (hit) return { outcome: "found", shown: hit };
  return sig.length ? { outcome: "wrong", shown: sig[0] } : { outcome: "missed", shown: null };
}

/** Plant a flaw in simulated robot-collision data; DK (the same engine as the tool) has to find it. */
export function PlantFlaw({ lang = "en" }: { lang?: "en" | "ja" }) {
  const T = (lang === "ja" ? DKS_JA : DKS).plant;
  const [flaw, setFlaw] = useState<Flaw>("cover");
  const [strength, setStrength] = useState(3);
  const [robots, setRobots] = useState(30);
  const [n, setN] = useState(1);
  const [tryRes, setTry] = useState<Try | null>(null);
  const [score, setScore] = useState({ planted: 0, found: 0, clean: 0, alarms: 0 });

  const run = () => {
    const seed = Math.floor(Math.random() * 1e9);
    const table = plant(seed, flaw, strength, robots);
    const report = analyze(table, PLANT_CONFIG(SEED));
    const j = judge(flaw, report);
    setTry({ flaw, table, report, ...j });
    setN((x) => x + 1);
    setScore((s) =>
        flaw === "none" ? { ...s, clean: s.clean + 1, alarms: s.alarms + (j.outcome === "alarm" ? 1 : 0) } : { ...s, planted: s.planted + 1, found: s.found + (j.outcome === "found" ? 1 : 0) },
      );
  };

  const said = useMemo(() => {
    if (!tryRes?.shown) return T.nothing;
    const f = tryRes.shown;
    // Bias: the group that leans furthest from zero (with two groups the engine's "top" can be either side).
    const g = f.kind === "bias" ? f.groups.reduce((m, x) => (Math.abs(x.bias) > Math.abs(m.bias) ? x : m)) : (f.groups.find((x) => x.label === f.top) ?? f.groups[0]);
    const rest = f.groups.filter((x) => x !== g);
    const restN = rest.reduce((a, x) => a + x.n, 0) || 1;
    if (f.kind === "bias") {
      const r = rest.reduce((a, x) => a + x.bias * x.n, 0) / restN;
      return T.bias(f.column, g.label, pc(g.bias), pc(r), g.bias < r);
    }
    const r = rest.reduce((a, x) => a + x.spread * x.n, 0) / restN;
    return T.spread(f.column, g.label, `${(g.spread * 100).toFixed(0)} %`, `${(r * 100).toFixed(0)} %`);
  }, [tryRes]);

  const rep = tryRes?.report.findings.replication;
  const confirm = !tryRes?.shown ? null : !rep?.possible ? T.noSplit : rep.list.some((x) => x.q < 0.05 && x.column === tryRes.shown!.column) ? T.heldUp : T.notHeld;
  const why = tryRes ? T.why[tryRes.outcome] : "";
  const good = tryRes && (tryRes.outcome === "found" || tryRes.outcome === "quiet");

  return (
    <section aria-labelledby="plant-title" className="rounded-2xl bg-[#121417] p-5 text-white sm:p-8">
      <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-white/55">{T.label}</p>
      <h2 id="plant-title" className="font-display mt-2 text-[30px] leading-tight sm:text-[40px]">{T.title}</h2>
      <p className="mt-2 max-w-[44rem] text-[15.5px] leading-relaxed text-white/70">{T.text}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
        <div className="space-y-5">
          <fieldset>
            <legend className="text-[13.5px] text-white/60">{T.flaw}</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {FLAWS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={flaw === f}
                  onClick={() => setFlaw(f)}
                  className={`rounded-xl px-3 py-2.5 text-left text-[14px] leading-snug ring-1 transition ${flaw === f ? "bg-[#ff7a45] text-[#121417] ring-[#ff7a45]" : "bg-white/[0.04] ring-white/15 hover:ring-white/40"}`}
                >
                  {T.flaws[f]}
                </button>
              ))}
            </div>
          </fieldset>
          <label className={`block ${flaw === "none" ? "opacity-40" : ""}`}>
            <span className="flex justify-between text-[13.5px] text-white/60">
              <span>{T.strength}</span>
              <span className="font-mono text-white">{strength} / 5</span>
            </span>
            <input type="range" min={1} max={5} step={1} value={strength} disabled={flaw === "none"} onChange={(e) => setStrength(+e.target.value)} className="mt-1 w-full accent-[#ff7a45]" />
            <span className="flex justify-between text-[12px] text-white/45">
              <span>{T.faint}</span>
              <span>{T.obvious}</span>
            </span>
          </label>
          <fieldset>
            <legend className="text-[13.5px] text-white/60">{T.data}</legend>
            <div className="mt-2 flex gap-2">
              {SIZES.map((s) => (
                <button key={s} type="button" aria-pressed={robots === s} onClick={() => setRobots(s)} className={`flex-1 rounded-full px-3 py-2 text-[14px] ring-1 transition ${robots === s ? "bg-white text-[#121417] ring-white" : "ring-white/20 hover:ring-white/50"}`}>
                  {T.robots(s)}
                </button>
              ))}
            </div>
          </fieldset>
          <button type="button" onClick={() => run()} className="w-full rounded-full bg-[#ff7a45] px-6 py-3.5 text-[16px] font-semibold text-[#121417] transition hover:bg-[#ff905f]">
            {n > 1 ? T.again : T.run}
          </button>
          <p className="text-[13px] text-white/55" aria-live="polite">{T.score(score.found, score.planted, score.alarms, score.clean)}</p>
        </div>

        {!tryRes && (
          <div className="flex items-center rounded-xl border border-dashed border-white/20 p-6 text-[17px] leading-snug text-white/60">{T.ready}</div>
        )}
        {tryRes && (
          <div aria-live="polite">
            <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-white/45">{T.flaws[tryRes.flaw]}</p>
            <p className={`font-display mt-1 text-[40px] leading-none sm:text-[52px] ${good ? "text-[#7fd49b]" : "text-[#ff8a6b]"}`}>{T.verdicts[tryRes.outcome]}</p>
            <p className="mt-4 text-[13px] uppercase tracking-[0.14em] text-white/45">{T.says}</p>
            <p className="mt-1 text-[17px] leading-snug">{said}</p>
            {tryRes.shown && (
              <p className="mt-1 text-[13.5px] text-white/55">
                {T.p(tryRes.shown.p_adjusted < 0.001 ? "< 0.001" : tryRes.shown.p_adjusted.toFixed(3))} {confirm}
              </p>
            )}
            {why && <p className="mt-2 text-[13.5px] text-white/65">{typeof why === "function" ? why(falseRate) : why}</p>}
            <Strip table={tryRes.table} flaw={tryRes.flaw} T={T} />
          </div>
        )}
      </div>
    </section>
  );
}

/** The model's error for every row, in lanes by the planted column; the hit group in orange. */
function Strip({ table, flaw, T }: { table: Table; flaw: Flaw; T: typeof DKS.plant }) {
  const t = flaw === "none" ? TARGET.cover : TARGET[flaw];
  const ci = table.columns.indexOf(t.column);
  const mi = table.columns.indexOf("measured_N");
  const pi = table.columns.indexOf("predicted_N");
  const groups = [...new Set(table.rows.map((r) => r[ci]))].sort();
  const pts = table.rows.map((r, i) => ({ g: groups.indexOf(r[ci]), e: +r[pi] / +r[mi] - 1, hit: flaw !== "none" && r[ci] === t.group, j: ((i * 2654435761) % 1000) / 1000 - 0.5 }));
  const lim = Math.min(0.6, Math.max(0.2, ...pts.map((p) => Math.abs(p.e))));
  const W = 560, H = 210, top = 14, bot = 186;
  const Y = (e: number) => top + ((lim - Math.max(-lim, Math.min(lim, e))) / (2 * lim)) * (bot - top);
  const lane = (W - 60) / groups.length;
  const X = (g: number, j: number) => 60 + lane * (g + 0.5) + j * lane * 0.55;
  return (
    <figure className="mt-5">
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label={T.plot(t.column)}>
        <line x1="56" x2={W} y1={Y(0)} y2={Y(0)} stroke="white" strokeOpacity="0.35" />
        <text x="50" y={top + 10} fontSize="11" textAnchor="end" fill="white" fillOpacity="0.5">+{Math.round(lim * 100)}%</text>
        <text x="50" y={bot} fontSize="11" textAnchor="end" fill="white" fillOpacity="0.5">−{Math.round(lim * 100)}%</text>
        <text x="50" y={Y(0) + 4} fontSize="11" textAnchor="end" fill="white" fillOpacity="0.5">0</text>
        <text x={W - 4} y={top + 10} fontSize="11" textAnchor="end" fill="white" fillOpacity="0.45">{T.high}</text>
        <text x={W - 4} y={bot} fontSize="11" textAnchor="end" fill="white" fillOpacity="0.45">{T.low}</text>
        {pts.map((p, i) => (
          <circle key={i} cx={X(p.g, p.j)} cy={Y(p.e)} r={2.6} fill={p.hit ? "#ff7a45" : "#FAFAF8"} fillOpacity={p.hit ? 0.9 : 0.45} />
        ))}
        {groups.map((g, k) => {
          const es = pts.filter((p) => p.g === k).map((p) => p.e);
          const m = es.reduce((a, b) => a + b, 0) / es.length;
          return (
            <g key={g}>
              <line x1={X(k, -0.5)} x2={X(k, 0.5)} y1={Y(m)} y2={Y(m)} stroke={flaw !== "none" && g === t.group ? "#ff7a45" : "white"} strokeWidth="2.5" />
              <text x={X(k, 0)} y={H + 12} fontSize="12.5" textAnchor="middle" fill="white" fillOpacity="0.8">
                {t.column} = {g}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 text-[12.5px] text-white/50">{T.plot(t.column)}</figcaption>
    </figure>
  );
}
