"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { TASK, TASKS, TRADES } from "@/lib/taskmodel/catalogue";
import { calibrate, corrections, type WorkRecord } from "@/lib/taskmodel/calibrate";
import { PRESETS } from "@/lib/taskmodel/presets";
import { simulate, type Access, type Calibration, type Conditions, type Congestion, type Experience, type Job } from "@/lib/taskmodel/model";
import { makeTruth, randomJob, trueOutcome } from "@/lib/taskmodel/verify";
import { rng } from "@/lib/taskmodel/stats";
import { TOOL } from "@/content/model-site";
import type { Locale } from "@/lib/site";

const ACCESS: Access[] = ["ground", "ladder", "lift", "confined"];
const CONGESTION: Congestion[] = ["none", "some", "heavy"];
const EXPERIENCE: Experience[] = ["new", "some", "expert"];
const one = (x: number) => (x >= 100 ? Math.round(x).toLocaleString("en-US") : x.toFixed(1));
const whole = (x: number) => Math.round(x).toLocaleString("en-US");
const pct = (x: number) => `${Math.round(x * 100)}%`;

function parseRecords(text: string, fallback: Conditions): WorkRecord[] {
  const out: WorkRecord[] = [];
  for (const row of text.split(/\r?\n/)) {
    const f = row.split(/[,\t;]/).map((s) => s.trim());
    if (f.length < 5 || !TASK[f[0]]) continue;
    const [task, qty, crew, experience, hours, job, access, live, congestion, night, week, outdoor] = f;
    const conditions: Conditions = access
      ? { access: access as Access, live: live === "1" || live === "true", congestion: congestion as Congestion, night: night === "1" || night === "true", week: Number(week) as 40 | 50 | 60, outdoor: outdoor === "1" || outdoor === "true", inspection: false }
      : fallback;
    const rec: WorkRecord = { task, qty: Number(qty), crew: Number(crew), experience: experience as Experience, conditions, hours: Number(hours), ...(job ? { job } : {}) };
    if (rec.qty > 0 && rec.hours > 0 && Number.isInteger(rec.crew) && rec.crew >= 1 && EXPERIENCE.includes(rec.experience) && ACCESS.includes(conditions.access) && CONGESTION.includes(conditions.congestion) && [40, 50, 60].includes(conditions.week)) out.push(rec);
  }
  return out;
}

/** 60 simulated past jobs from a hidden world (seeded), as CSV rows a person can read. */
function simulatedRecords(): string {
  const world = makeTruth("W1", 20261206);
  const random = rng(7);
  const rows: string[] = [];
  for (let i = 0; i < 60; i++) {
    const out = trueOutcome(world, randomJob(random), random, `sim-${i + 1}`);
    for (const r of out.records) {
      const c = r.conditions;
      rows.push([r.task, r.qty, r.crew, r.experience, r.hours.toFixed(1), r.job, c.access, c.live ? 1 : 0, c.congestion, c.night ? 1 : 0, c.week, c.outdoor ? 1 : 0].join(","));
    }
  }
  return rows.join("\n");
}

function Toggle({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`rounded-full border px-3.5 py-2 text-[14px] font-semibold transition ${on ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:border-navy"}`}>
      {label}
    </button>
  );
}

function Segmented<T extends string | number>({ value, options, label, onChange }: { value: T; options: readonly T[]; label: (v: T) => string; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Toggle key={String(o)} on={value === o} label={label(o)} onClick={() => onChange(o)} />
      ))}
    </div>
  );
}

export function ModelTool({ lang, compact = false }: { lang: Locale; compact?: boolean }) {
  const L = TOOL[lang];
  const ja = lang === "ja";
  const [job, setJob] = useState<Job>(PRESETS[0].job);
  const [preset, setPreset] = useState(0);
  const [rate, setRate] = useState("");
  const [target, setTarget] = useState("");
  const [csv, setCsv] = useState("");
  const [cal, setCal] = useState<Calibration | null>(null);
  const [learnMsg, setLearnMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const full: Job = useMemo(() => ({ ...job, rate: Number(rate) > 0 ? Number(rate) : undefined, target: Number(target) > 0 ? { days: Number(target) } : undefined }), [job, rate, target]);
  const deferred = useDeferredValue(full);
  const res = useMemo(() => (deferred.lines.length ? simulate(deferred, { seed: 1, runs: 4000, calibration: cal ?? undefined }) : null), [deferred, cal]);

  const setLine = (i: number, patch: Partial<Job["lines"][number]>) => {
    setPreset(-1);
    setJob((j) => ({ ...j, lines: j.lines.map((l, k) => (k === i ? { ...l, ...patch } : l)) }));
  };
  const setCond = (patch: Partial<Conditions>) => {
    setPreset(-1);
    setJob((j) => ({ ...j, conditions: { ...j.conditions, ...patch } }));
  };
  const name = (id: string) => (ja ? TASK[id].ja : TASK[id].en);
  const unit = (id: string) => (ja ? TASK[id].unitJa : TASK[id].unitEn);
  const apiBody = JSON.stringify({ job: full, seed: 1, runs: 4000 });
  const curl = `curl -X POST https://ittsuiworks.com/api/v1/model -H "content-type: application/json" -d '${apiBody}'`;

  const learn = () => {
    const records = parseRecords(csv, job.conditions);
    if (!records.length) return setLearnMsg(L.learnBad);
    const c = calibrate(records);
    setCal(c);
    const jobs = new Set(records.map((r, i) => r.job ?? `row-${i}`)).size;
    setLearnMsg(L.learnDone.replace("{n}", String(records.length)).replace("{j}", String(jobs)));
  };

  const max = res ? Math.max(...res.histogram.counts, 1) : 1;
  const x = (v: number) => (res ? Math.min(100, Math.max(0, ((v - res.histogram.from) / (res.histogram.to - res.histogram.from || 1)) * 100)) : 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
      {/* The work */}
      <div className="space-y-7">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-mute">{L.examples}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((p, i) => (
              <Toggle
                key={p.en}
                on={preset === i}
                label={ja ? p.ja : p.en}
                onClick={() => {
                  setPreset(i);
                  setJob(p.job);
                }}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-mute">{L.work}</p>
          <ul className="mt-3 space-y-2.5">
            {job.lines.map((l, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white p-3">
                <select aria-label={L.task} value={l.task} onChange={(e) => setLine(i, { task: e.target.value })} className="min-w-0 flex-1 basis-[220px] rounded-md border border-line bg-white px-2.5 py-2 text-[15px] text-navy">
                  {TRADES.map((t) => (
                    <optgroup key={t.id} label={ja ? t.ja : t.en}>
                      {TASKS.filter((k) => k.trade === t.id).map((k) => (
                        <option key={k.id} value={k.id}>
                          {ja ? k.ja : k.en}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-[14px] text-mute">
                  <input aria-label={L.qty} type="number" min={0.1} step="any" value={l.qty} onChange={(e) => setLine(i, { qty: Math.max(0.1, Number(e.target.value) || 0.1) })} className="w-20 rounded-md border border-line px-2.5 py-2 text-[15px] text-navy" />
                  {unit(l.task)}
                </label>
                {job.lines.length > 1 && (
                  <button type="button" onClick={() => { setPreset(-1); setJob((j) => ({ ...j, lines: j.lines.filter((_, k) => k !== i) })); }} className="ml-auto rounded-md px-2 py-1 text-[13px] font-semibold text-mute hover:text-orange">
                    {L.remove}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {job.lines.length < 20 && (
            <button type="button" onClick={() => { setPreset(-1); setJob((j) => ({ ...j, lines: [...j.lines, { task: "e-conduit", qty: 4 }] })); }} className="mt-3 text-[14.5px] font-semibold text-orange hover:underline">
              + {L.add}
            </button>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[13px] font-bold uppercase tracking-[0.16em] text-mute">{L.crew}</span>
            <input type="number" min={1} max={50} value={job.crew} onChange={(e) => { setPreset(-1); setJob((j) => ({ ...j, crew: Math.min(50, Math.max(1, Math.round(Number(e.target.value) || 1))) })); }} className="mt-2 w-24 rounded-md border border-line px-2.5 py-2 text-[15px] text-navy" />
          </label>
          <div>
            <span className="text-[13px] font-bold uppercase tracking-[0.16em] text-mute">{L.experience}</span>
            <div className="mt-2">
              <Segmented value={job.experience} options={EXPERIENCE} label={(v) => L.exp[v]} onChange={(v) => { setPreset(-1); setJob((j) => ({ ...j, experience: v })); }} />
            </div>
          </div>
        </div>

        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-mute">{L.conditions}</p>
          <div className="mt-3 space-y-2.5">
            <Segmented value={job.conditions.access} options={ACCESS} label={(v) => L.access[v]} onChange={(v) => setCond({ access: v })} />
            <Segmented value={job.conditions.congestion} options={CONGESTION} label={(v) => L.congestion[v]} onChange={(v) => setCond({ congestion: v })} />
            <div className="flex flex-wrap gap-2">
              <Toggle on={job.conditions.live} label={L.live} onClick={() => setCond({ live: !job.conditions.live })} />
              <Toggle on={job.conditions.night} label={L.night} onClick={() => setCond({ night: !job.conditions.night })} />
              <Toggle on={job.conditions.outdoor} label={L.outdoor} onClick={() => setCond({ outdoor: !job.conditions.outdoor })} />
              <Toggle on={job.conditions.inspection} label={L.inspection} onClick={() => setCond({ inspection: !job.conditions.inspection })} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[14px] text-mute">{L.week}</span>
              <Segmented value={job.conditions.week} options={[40, 50, 60] as const} label={(v) => String(v)} onChange={(v) => setCond({ week: v })} />
            </div>
          </div>
        </div>

        {!compact && (
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-[14px] text-mute">
              {L.rate}
              <input type="number" min={0} value={rate} onChange={(e) => setRate(e.target.value)} className="mt-2 block w-32 rounded-md border border-line px-2.5 py-2 text-[15px] text-navy" />
            </label>
            <label className="block text-[14px] text-mute">
              {L.target}
              <input type="number" min={0} value={target} onChange={(e) => setTarget(e.target.value)} className="mt-2 block w-32 rounded-md border border-line px-2.5 py-2 text-[15px] text-navy" />
            </label>
          </div>
        )}
      </div>

      {/* The result */}
      <div className="lg:sticky lg:top-[78px] lg:self-start">
        {res && (
          <div className="rounded-2xl bg-navy p-6 text-white shadow-[0_40px_80px_-40px_rgb(15_39_71/0.7)] sm:p-8" aria-live="polite">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-amber">
              {L.result}
              {cal ? ` · ${L.calibrated.replace("{n}", String(cal.records))}` : ""}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-5">
              <div>
                <p className="font-display text-[44px] leading-none sm:text-[54px]" data-testid="p50">{one(res.days.p50)}</p>
                <p className="mt-2 text-[14px] text-white/75">{L.days} · {L.p50}</p>
              </div>
              <div>
                <p className="font-display text-[44px] leading-none text-amber sm:text-[54px]" data-testid="p80">{one(res.days.p80)}</p>
                <p className="mt-2 text-[14px] text-white/75">{L.days} · {L.p80}</p>
              </div>
            </div>

            <svg viewBox="0 0 100 34" className="mt-6 h-24 w-full" preserveAspectRatio="none" role="img" aria-label={`${one(res.days.p10)}–${one(res.days.p90)} ${L.days}`}>
              {res.histogram.counts.map((c, i) => (
                <rect key={i} x={(i * 100) / 24 + 0.3} width={100 / 24 - 0.6} y={30 - (c / max) * 28} height={(c / max) * 28} fill="rgb(255 255 255 / 0.28)" />
              ))}
              <line x1={x(res.days.p50)} x2={x(res.days.p50)} y1={0} y2={30} stroke="white" strokeWidth={0.6} />
              <line x1={x(res.days.p80)} x2={x(res.days.p80)} y1={0} y2={30} stroke="var(--color-amber)" strokeWidth={0.6} />
              <line x1={x(res.table.days)} x2={x(res.table.days)} y1={0} y2={30} stroke="var(--color-orange)" strokeWidth={0.6} strokeDasharray="1.5 1" />
              <line x1={0} x2={100} y1={30.2} y2={30.2} stroke="rgb(255 255 255 / 0.4)" strokeWidth={0.3} />
            </svg>
            <p className="text-[13px] text-white/65">
              {one(res.days.p10)}–{one(res.days.p90)} {L.days}: {L.range}
            </p>

            <p className="mt-5 rounded-lg bg-white/10 px-4 py-3 text-[15px] leading-relaxed" data-testid="table">
              <span className="font-semibold text-amber">{L.table} {one(res.table.days)} {L.days}.</span> {ja ? `${pct(res.table.exceed)}${L.tableExceed}` : `${pct(res.table.exceed)} ${L.tableExceed}`}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-[14.5px]">
              <div>
                <dt className="text-white/65">{L.hours}</dt>
                <dd className="mt-1 font-semibold">{whole(res.hours.p50)} · {whole(res.hours.p80)}</dd>
              </div>
              {res.cost && (
                <div>
                  <dt className="text-white/65">{L.cost}</dt>
                  <dd className="mt-1 font-semibold">{whole(res.cost.p50)} · {whole(res.cost.p80)}</dd>
                </div>
              )}
              {res.target.days !== null && (
                <div>
                  <dt className="text-white/65">{L.target_}</dt>
                  <dd className="mt-1 font-semibold">{pct(res.target.days)}</dd>
                </div>
              )}
            </dl>

            <div className="mt-6">
              <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-amber">{L.risk}</p>
              <ul className="mt-3 space-y-2">
                {[...res.lines].sort((a, b) => b.riskShare - a.riskShare).map((l) => (
                  <li key={l.task + l.qty} className="text-[14px]">
                    <div className="flex justify-between gap-3">
                      <span className="truncate">{name(l.task)}</span>
                      <span className="shrink-0 text-white/75">{pct(Math.max(0, l.riskShare))}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-white/15">
                      <div className="h-1.5 rounded-full bg-amber" style={{ width: pct(Math.min(1, Math.max(0, l.riskShare))) }} />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[12.5px] text-white/55">{L.riskNote}</p>
            </div>

            <div className="mt-6">
              <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-amber">{L.who}</p>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
                <div className="bg-white" style={{ width: pct(res.human.human) }} />
                <div className="bg-amber" style={{ width: pct(res.human.assisted) }} />
                <div className="bg-orange" style={{ width: pct(res.human.candidate) }} />
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-white/80">
                <li>{L.status.human} {pct(res.human.human)}</li>
                <li>{L.status.assisted} {pct(res.human.assisted)}</li>
                <li>{L.status.candidate} {pct(res.human.candidate)}</li>
              </ul>
              {res.automateFirst.length > 0 && (
                <p className="mt-3 text-[13.5px] text-white/75">
                  {L.automate}: {res.automateFirst.slice(0, 3).map((a) => `${ja ? a.ja : a.subtask} (${name(a.task)}, ${whole(a.hours)} h)`).join(" · ")}
                </p>
              )}
            </div>

            {res.warnings.length > 0 && (
              <ul className="mt-5 space-y-1 text-[13px] text-white/60">
                {res.warnings.map((w) => (
                  <li key={w}>· {L.warnings[w as keyof typeof L.warnings] ?? w}</li>
                ))}
              </ul>
            )}

            {!compact && (
              <div className="mt-6 flex flex-wrap gap-2">
                <a href="#order" className="rounded-md bg-orange px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-orange-deep">
                  {L.order}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    // Built on click: a data: link with the whole result made the page heavy and differed at hydration.
                    const url = URL.createObjectURL(new Blob([JSON.stringify({ job: full, result: res }, null, 2)], { type: "application/json" }));
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "ittsui-model-result.json";
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                  }}
                  className="rounded-md border border-white/40 px-4 py-2.5 text-[14px] font-semibold hover:bg-white/10"
                >
                  {L.download}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(curl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="rounded-md border border-white/40 px-4 py-2.5 text-[14px] font-semibold hover:bg-white/10"
                >
                  {copied ? L.copied : L.copyApi}
                </button>
              </div>
            )}
          </div>
        )}

        {!compact && (
          <details className="mt-6 rounded-xl border border-line bg-white p-5">
            <summary className="cursor-pointer text-[16px] font-semibold text-navy">{L.learn}</summary>
            <p className="mt-3 text-[14px] leading-relaxed text-mute">{L.learnIntro}</p>
            <textarea value={csv} onChange={(e) => setCsv(e.target.value)} rows={6} spellCheck={false} placeholder="d-rack,20,4,some,140,job-1" className="mt-3 w-full rounded-md border border-line p-3 font-mono text-[12.5px] text-navy" />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={learn} className="rounded-md bg-navy px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-navy-deep">
                {L.learnRun}
              </button>
              <button type="button" onClick={() => setCsv(simulatedRecords())} className="rounded-md border border-line px-4 py-2.5 text-[14px] font-semibold text-navy hover:border-navy">
                {L.learnExample}
              </button>
            </div>
            {learnMsg && <p className="mt-3 text-[14px] font-semibold text-navy">{learnMsg}</p>}
            {cal && (
              <table className="mt-4 w-full text-left text-[13.5px]">
                <caption className="mb-2 text-left font-semibold text-navy">{L.correction}</caption>
                <tbody>
                  {corrections(cal)
                    .filter((c) => job.lines.some((l) => l.task === c.task))
                    .map((c) => (
                      <tr key={c.task} className="border-t border-line">
                        <td className="py-1.5 pr-3">{name(c.task)}</td>
                        <td className="py-1.5 pr-3 font-semibold text-navy">×{c.factor.toFixed(2)}</td>
                        <td className="py-1.5 text-mute">±{Math.round(c.sd * 100)}% · {c.records}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </details>
        )}
      </div>
    </div>
  );
}
