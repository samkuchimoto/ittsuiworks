"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { COVER_WARNING, ENGINE, EXAMPLES, FIELDS, LIMITATIONS, canonical, evaluate, parseInputs, parseSpots, type Evaluation, type Inputs, type SpotTest, type Trace } from "@/lib/contact/engine";
import { TEST, type TestText } from "@/content/test-site";
import { TEST_JA } from "@/content/test-site-ja";

type Result = { evaluation: Evaluation; trace: Trace; sha: string };
type Saved = Result & { slot: number };

// The page's language: English or Japanese texts, same shape. Sub-parts read it with useT().
const TextCtx = createContext<TestText>(TEST);
const useT = () => useContext(TextCtx);
// An example keeps its English label in the data (so its hash is the same in every language and in the API); only the
// name shown changes.
const shown = (T: TestText, label: string) => {
  const n = EXAMPLES.findIndex((x) => x.label === label);
  return n >= 0 ? (T.ui.exampleNames[n] ?? label) : label;
};
const API = "https://ittsuiworks.com/api/v1/contact/evaluate";
const STORE = "ittsui-test-contact-v1";
// Categorical slots in fixed order (validated: light surface, 4 slots). Slot 0 is the current scenario.
const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600"];
const STATUS = { within: { color: "#0aac23", icon: "✓" }, within_nominal_band_exceeds: { color: "#fbb315", icon: "!" }, exceeds: { color: "#dc3c3d", icon: "✕" } } as const;

const NUM_GROUPS: { key: keyof typeof TEST.groups; fields: (keyof typeof FIELDS)[] }[] = [
  { key: "robot", fields: ["robot_mass_kg", "speed_mm_s", "drive_force_N", "drive_stiffness_N_per_mm", "drive_damping_Ns_per_m"] },
  { key: "reaction", fields: ["detect_force_N", "latency_ms", "braking_decel_m_s2", "retract_speed_mm_s"] },
  { key: "body", fields: ["body_mass_kg", "body_stiffness_N_per_mm", "cover_stiffness_N_per_mm", "cover_thickness_mm", "contact_damping_Ns_per_m", "contact_area_cm2"] },
  { key: "limits", fields: ["force_limit_N", "pressure_limit_N_cm2"] },
  { key: "band", fields: ["tolerance_pct"] },
];

const fmt = (n: number, d = 0) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const pctTxt = (x: number) => (x === 0 ? "0 %" : x < 1e-4 ? "< 0.01 %" : `${fmt(x * 100, x < 0.01 ? 3 : 1)} %`);

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function run(inputs: Inputs, spots: SpotTest[] = []): Promise<Result> {
  const { evaluation, trace } = evaluate(inputs, spots);
  return { evaluation, trace, sha: await sha256(canonical(evaluation)) };
}

function download(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const evidenceOf = (r: Result) => ({
  evidence_format: "ittsui-test-contact/1",
  engine: ENGINE,
  evidence_sha256: r.sha,
  hash_of: "SHA-256 of the canonical JSON of `evaluation` (sorted keys, numbers to 10 significant digits)",
  evaluation: r.evaluation,
  reproduce: { api: API, body: { scenario: r.evaluation.inputs, ...(r.evaluation.calibration ? { spot_tests: r.evaluation.calibration.spot_tests } : {}) } },
  created_at: new Date().toISOString(),
});

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "scenario";

export function ContactTool({ initial, lang = "en" }: { initial: Result; lang?: "en" | "ja" }) {
  const T = lang === "ja" ? TEST_JA : TEST;
  const help = (k: string) => T.engine.help[k] ?? FIELDS[k as keyof typeof FIELDS].help;
  const warning = (w: string) => (w === COVER_WARNING ? (T.engine.warnings.cover ?? w) : w);
  const [draft, setDraft] = useState<Record<string, string>>(() => toDraft(initial.evaluation.inputs));
  const [result, setResult] = useState<Result>(initial);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [copied, setCopied] = useState(false);
  const [verify, setVerify] = useState<string | null>(null);
  const [spotRows, setSpotRows] = useState<SpotRow[]>(() => [emptyRow(T.ui.spot(1)), emptyRow(T.ui.spot(2)), emptyRow(T.ui.spot(3))]);
  const spots = useMemo(() => {
    const filled = spotRows.filter((r) => r.speed.trim() && r.peak.trim());
    return parseSpots(filled.map((r) => ({ label: r.label, speed_mm_s: Number(r.speed.replace(",", ".")), measured_peak_N: Number(r.peak.replace(",", ".")), measured_pressure_N_cm2: r.pressure.trim() ? Number(r.pressure.replace(",", ".")) : 0 })));
  }, [spotRows]);

  const parsed = useMemo(() => parseInputs(fromDraft(draft)), [draft]);
  const errors = useMemo(() => {
    const out: Record<string, string> = {};
    if (!parsed.ok)
      for (const e of parsed.errors) {
        const k = e.split(":")[0];
        const f = FIELDS[k as keyof typeof FIELDS];
        out[k] = T.engine.range && f && e.includes("number from") ? T.engine.range(f.min, f.max, f.unit) : e.slice(e.indexOf(":") + 1).trim();
      }
    return out;
  }, [parsed, T]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) return;
      const list = JSON.parse(raw) as Inputs[];
      Promise.all(list.slice(0, 3).map((i) => parseInputs(i)).filter((p) => p.ok).map((p) => run((p as { inputs: Inputs }).inputs))).then((rs) => setSaved(rs.map((r, n) => ({ ...r, slot: n + 1 }))));
    } catch {
      /* nothing kept */
    }
  }, []);

  useEffect(() => {
    if (!parsed.ok) return;
    setBusy(true);
    const timer = setTimeout(() => {
      run(parsed.inputs, spots.ok ? spots.spots : []).then((r) => {
        setResult(r);
        setBusy(false);
      });
    }, 200);
    return () => clearTimeout(timer);
  }, [parsed, spots]);

  const keep = (list: Saved[]) => {
    setSaved(list);
    try {
      localStorage.setItem(STORE, JSON.stringify(list.map((s) => s.evaluation.inputs)));
    } catch {
      /* storage off */
    }
  };
  const save = () => {
    if (saved.length >= 3) return;
    const used = new Set(saved.map((s) => s.slot));
    const slot = [1, 2, 3].find((n) => !used.has(n))!;
    keep([...saved, { ...result, slot }]);
  };

  const e = result.evaluation;
  const i = e.inputs;
  const st = STATUS[e.verdict];
  const set = (k: string, v: string) => setDraft((d) => ({ ...d, [k]: v }));

  const curl = `curl -s ${API} -H 'content-type: application/json' -d '${JSON.stringify({ scenario: i, ...(e.calibration ? { spot_tests: e.calibration.spot_tests } : {}) })}'`;

  return (
    <TextCtx.Provider value={T}>
    <div>
      <section aria-labelledby="problem" className="max-w-[860px]">
        <h2 id="problem" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
          {T.problem.title}
        </h2>
        <p className="mt-3 text-[16.5px] leading-relaxed text-[#121417]/80">{T.problem.text}</p>
        <p className="mt-3 text-[16.5px] leading-relaxed text-[#121417]/80">{T.problem.example}</p>
      </section>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start">
        {/* Inputs */}
        <form className="rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10" onSubmit={(ev) => ev.preventDefault()} aria-label={T.ui.scenario}>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((x, n) => (
              <button key={x.label} type="button" onClick={() => setDraft(toDraft(x))} className="rounded-full px-3 py-1.5 text-[13px] ring-1 ring-[#121417]/20 hover:bg-[#121417]/5">
                {T.ui.exampleNames[n] ?? x.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] leading-snug text-[#121417]/60">{T.examplesNote}</p>

          <fieldset className="mt-5">
            <legend className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#121417]/55">{T.groups.application}</legend>
            <label className="mt-2 block text-[13.5px]">
              {T.labels.label}
              <input value={draft.label} onChange={(ev) => set("label", ev.target.value)} maxLength={80} className="mt-1 w-full rounded-lg border border-[#121417]/20 px-3 py-2 text-[14px]" />
            </label>
            <label className="mt-2 block text-[13.5px]">
              {T.labels.mode}
              <select value={draft.mode} onChange={(ev) => set("mode", ev.target.value)} className="mt-1 w-full rounded-lg border border-[#121417]/20 bg-white px-3 py-2 text-[14px]">
                {Object.entries(T.modes).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-2 block text-[13.5px]">
              {T.labels.reaction}
              <select value={draft.reaction} onChange={(ev) => set("reaction", ev.target.value)} className="mt-1 w-full rounded-lg border border-[#121417]/20 bg-white px-3 py-2 text-[14px]">
                {Object.entries(T.reactions).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </fieldset>

          {NUM_GROUPS.map((g) => (
            <fieldset key={g.key} className="mt-5">
              <legend className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#121417]/55">{T.groups[g.key]}</legend>
              <div className="mt-1 grid grid-cols-2 gap-x-3">
                {g.fields.map((k) => (
                  <label key={k} className="mt-2 block text-[13px]" title={help(k)}>
                    <span className="block leading-tight">{T.labels[k]}</span>
                    <span className="mt-1 flex items-center rounded-lg border border-[#121417]/20 focus-within:border-[#121417]/60" style={errors[k] ? { borderColor: "#dc3c3d" } : undefined}>
                      <input
                        inputMode="decimal"
                        value={draft[k]}
                        onChange={(ev) => set(k, ev.target.value)}
                        aria-invalid={Boolean(errors[k])}
                        aria-describedby={errors[k] ? `err-${k}` : undefined}
                        className="w-full min-w-0 rounded-lg bg-transparent px-2.5 py-1.5 font-mono text-[13.5px] outline-none"
                      />
                      <span className="shrink-0 pr-2.5 text-[11.5px] text-[#121417]/50">{FIELDS[k].unit}</span>
                    </span>
                    {errors[k] && (
                      <span id={`err-${k}`} className="mt-1 block text-[11.5px] text-[#a12a2b]">
                        {errors[k]}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {errors.drive_damping_Ns_per_m === undefined && !parsed.ok && (
            <p className="mt-4 text-[12.5px] text-[#a12a2b]">{(parsed as { errors: string[] }).errors.join("; ")}</p>
          )}
        </form>

        {/* Results */}
        <div className={busy ? "opacity-70 transition-opacity" : "transition-opacity"} aria-live="polite">
          <section aria-labelledby="result" className="rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
            <h2 id="result" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
              {T.results.title} · {shown(T, i.label)}
            </h2>
            <p className="mt-3 flex items-center gap-3 text-[19px] leading-snug">
              <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[15px] font-bold text-white" style={{ background: st.color, color: e.verdict === "within_nominal_band_exceeds" ? "#0b0b0b" : "#fff" }}>
                {st.icon}
              </span>
              {T.results[e.verdict]}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              <Stat label={T.results.peakForce} value={`${fmt(e.nominal.peak_force_N)} N`} sub={T.ui.forceSub(fmt(i.force_limit_N), fmt(e.nominal.time_of_peak_ms, 1))} bad={!e.checks.force_ok} />
              <Stat
                label={T.results.peakPressure}
                value={`${fmt(e.nominal.peak_pressure_N_cm2)} N/cm²`}
                sub={i.pressure_limit_N_cm2 > 0 ? T.ui.limitOf(fmt(i.pressure_limit_N_cm2), "N/cm²") : T.ui.notChecked}
                bad={e.checks.pressure_ok === false}
              />
              <Stat
                label={T.results.detection}
                value={e.nominal.detected ? `${fmt(e.nominal.detection_ms ?? 0, 1)} ms` : "—"}
                sub={e.nominal.detected ? (e.nominal.reaction_start_ms !== null ? T.ui.reactionFrom(fmt(e.nominal.reaction_start_ms, 1)) : T.ui.noReaction) : T.results.notDetected}
              />
              <Stat label={T.results.remaining} value={`${fmt(e.nominal.final_force_N)} N`} sub={T.engine.endReasons[e.nominal.end_reason] ?? e.nominal.end_reason} bad={e.nominal.trapped} />
              <Stat label={T.results.compression} value={`${fmt(e.nominal.max_compression_mm, 1)} mm`} sub={T.ui.energy(fmt(e.nominal.peak_contact_energy_J, 2))} />
            </dl>
            {e.nominal.trapped && <p className="mt-4 text-[14px] text-[#121417]/80">⚠ {T.results.trapped}</p>}
            {(e.warnings ?? []).map((w) => (
              <p key={w} className="mt-4 text-[14px] text-[#121417]/80">
                ⚠ {warning(w)}{" "}
                <a href="#v1" className="underline underline-offset-2">
                  {T.ui.seeTest}
                </a>
              </p>
            ))}

            <h3 className="mt-8 font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#121417]/55">{T.results.maxSpeed}</h3>
            <dl className="mt-3 grid grid-cols-3 gap-4">
              <Stat label={T.results.withReaction} value={speed(e.max_speed.nominal_mm_s, e.max_speed.nominal_above_range)} />
              <Stat label={T.results.adverse} value={speed(e.max_speed.adverse_mm_s, e.max_speed.adverse_above_range)} />
              <Stat label={T.results.closedForm} value={speed(e.max_speed.closed_form_mm_s, e.max_speed.closed_form_mm_s >= 5000)} muted />
            </dl>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#121417]/55">{T.results.band}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#121417]/80">
                  {T.results.bandText(pctTxt(e.band.exceed_share), e.band.samples, e.band.tolerance_pct)}
                  {T.ui.bandTail(fmt(e.band.p50_peak_N), fmt(e.band.p95_peak_N), fmt(e.band.adverse_corner_peak_N))}
                </p>
              </div>
              <div>
                <h3 className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#121417]/55">{T.results.numerics}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#121417]/80">
                  {T.ui.selfCheck(pctTxt(e.numerics.self_check_max_rel_error), e.numerics.self_check_cases)}{" "}
                  {e.numerics.peak_rel_diff === null ? T.ui.stepFloor : T.ui.stepMoves(pctTxt(e.numerics.peak_rel_diff))}
                </p>
              </div>
            </div>
          </section>

          <CalibrationCard rows={spotRows} setRows={setSpotRows} result={result} errors={spots.ok ? [] : spots.errors} />

          <ForceChart current={result} saved={saved} />

          {/* Compare */}
          <section aria-labelledby="compare" className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="compare" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
                {T.compare.title}
              </h2>
              <button type="button" onClick={save} disabled={saved.length >= 3 || !parsed.ok} className="rounded-full bg-[#121417] px-4 py-2 text-[13.5px] text-white disabled:opacity-40">
                {T.compare.save}
              </button>
            </div>
            <CompareTable current={result} saved={saved} onRemove={(slot) => keep(saved.filter((s) => s.slot !== slot))} />
          </section>

          {/* Evidence */}
          <section aria-labelledby="evidence" className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
            <h2 id="evidence" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
              {T.evidence.title}
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#121417]/80">{T.evidence.text}</p>
            <p className="mt-3 break-all font-mono text-[12.5px] text-[#121417]/70">SHA-256 {result.sha}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="rounded-full bg-[#121417] px-4 py-2 text-[13.5px] text-white" onClick={() => download(`ittsui-test-${slug(i.label)}.json`, "application/json", JSON.stringify(evidenceOf(result), null, 2))}>
                {T.evidence.json}
              </button>
              <button type="button" className="rounded-full px-4 py-2 text-[13.5px] ring-1 ring-[#121417]/25" onClick={() => download(`ittsui-test-${slug(i.label)}-trace.csv`, "text/csv", traceCsv(result))}>
                {T.evidence.csv}
              </button>
              <button
                type="button"
                className="rounded-full px-4 py-2 text-[13.5px] ring-1 ring-[#121417]/25"
                onClick={() => {
                  navigator.clipboard?.writeText(curl).then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  });
                }}
              >
                {copied ? T.evidence.copied : T.evidence.api}
              </button>
            </div>
            <h3 className="mt-7 font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#121417]/55">{T.evidence.verifyTitle}</h3>
            <p className="mt-2 text-[14px] text-[#121417]/75">{T.evidence.verifyText}</p>
            <input
              type="file"
              accept="application/json,.json"
              className="mt-3 block text-[13px]"
              onChange={async (ev) => {
                const file = ev.target.files?.[0];
                if (!file) return;
                setVerify(await check(await file.text(), T));
              }}
            />
            {verify && <p className="mt-3 text-[14px]">{verify}</p>}
          </section>
        </div>
      </div>

      <section aria-labelledby="limits" className="mt-14 max-w-[860px]">
        <h2 id="limits" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
          {T.limitationsTitle}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#121417]/80">
          {(T.engine.limitations ?? LIMITATIONS).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <section id="api" aria-labelledby="api-h" className="mt-14 max-w-[860px] scroll-mt-24">
        <h2 id="api-h" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
          {T.api.title}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#121417]/80">{T.api.text}</p>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-[#121417] p-4 text-[12.5px] leading-relaxed text-white/90">
          {`GET  https://ittsuiworks.com/api/v1/contact            fields, units, ranges, examples, self-check
POST https://ittsuiworks.com/api/v1/contact/evaluate   { "scenarios": [ {...}, ... ], "pass_on": "band" | "nominal" }
     -> { "pass": true|false, "results": [ { "label", "pass", "verdict", "evidence_sha256", "evaluation" } ] }
Header for a key:  Authorization: Bearer itk_...`}
        </pre>
      </section>

      <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AccessForm />
        <FeedbackForm sha={result.sha} />
      </div>
    </div>
    </TextCtx.Provider>
  );
}

function speed(v: number, above: boolean) {
  return above ? "> 5,000 mm/s" : `${fmt(v)} mm/s`;
}

function Stat({ label, value, sub, bad, muted }: { label: string; value: string; sub?: string; bad?: boolean; muted?: boolean }) {
  const T = useT();
  return (
    <div>
      <dt className="text-[12.5px] leading-tight text-[#121417]/60">{label}</dt>
      <dd className={`mt-1 font-display text-[26px] leading-none ${muted ? "text-[#121417]/60" : ""}`}>
        {bad && (
          <span className="mr-1.5 align-middle text-[15px] text-[#a12a2b]" aria-label={T.ui.overLimit}>
            ✕
          </span>
        )}
        {value}
      </dd>
      {sub && <dd className="mt-1 text-[12px] leading-snug text-[#121417]/55">{sub}</dd>}
    </div>
  );
}

function toDraft(i: Inputs): Record<string, string> {
  return Object.fromEntries(Object.entries(i).map(([k, v]) => [k, String(v)]));
}

function fromDraft(d: Record<string, string>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(d)) out[k] = k === "label" || k === "mode" || k === "reaction" ? v : v.trim() === "" ? Number.NaN : Number(v.replace(",", "."));
  return out;
}

function traceCsv(r: Result) {
  const t = r.trace;
  const rows = ["t_ms,force_N,compression_mm,robot_speed_mm_s"];
  for (let n = 0; n < t.t_ms.length; n++) rows.push([t.t_ms[n], t.force_N[n], t.compression_mm[n], t.robot_speed_mm_s[n]].map((x) => Number(x.toPrecision(8))).join(","));
  return rows.join("\n") + "\n";
}

async function check(text: string, T: TestText): Promise<string> {
  try {
    const doc = JSON.parse(text) as { evidence_sha256?: string; evaluation?: { inputs?: unknown; engine?: { version?: string }; calibration?: { spot_tests?: unknown } } };
    if (!doc.evidence_sha256 || !doc.evaluation?.inputs) return T.evidence.unreadable;
    const p = parseInputs(doc.evaluation.inputs);
    if (!p.ok) return T.evidence.unreadable;
    const sp = parseSpots(doc.evaluation.calibration?.spot_tests);
    if (!sp.ok) return T.evidence.unreadable;
    const r = await run(p.inputs, sp.spots);
    return r.sha === doc.evidence_sha256 ? `✓ ${T.evidence.verified} ${r.sha.slice(0, 16)}…` : `✕ ${T.evidence.mismatch}${doc.evaluation.engine?.version && doc.evaluation.engine.version !== ENGINE.version ? T.ui.versions(doc.evaluation.engine.version, ENGINE.version) : ""}`;
  } catch {
    return T.evidence.unreadable;
  }
}

function CompareTable({ current, saved, onRemove }: { current: Result; saved: Saved[]; onRemove: (slot: number) => void }) {
  const T = useT();
  const rows: { name: string; color: string; r: Result; slot?: number }[] = [{ name: `${T.ui.current} · ${shown(T, current.evaluation.inputs.label)}`, color: SERIES[0], r: current }, ...saved.map((s) => ({ name: shown(T, s.evaluation.inputs.label), color: SERIES[s.slot], r: s, slot: s.slot }))];
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead className="text-[#121417]/55">
          <tr>
            <th className="py-2 pr-3 font-normal">{T.ui.cols.scenario}</th>
            <th className="py-2 pr-3 font-normal">{T.ui.cols.result}</th>
            <th className="py-2 pr-3 text-right font-normal">{T.ui.cols.peak}</th>
            <th className="py-2 pr-3 text-right font-normal">{T.ui.cols.pressure}</th>
            <th className="py-2 pr-3 text-right font-normal">{T.ui.cols.after}</th>
            <th className="py-2 pr-3 text-right font-normal">{T.ui.cols.speed}</th>
            <th className="py-2 pr-3 text-right font-normal">{T.ui.cols.band}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, color, r, slot }) => {
            const e = r.evaluation;
            return (
              <tr key={slot ?? 0} className="border-t border-[#121417]/10">
                <td className="py-2 pr-3">
                  <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: color }} aria-hidden />
                  {name}
                </td>
                <td className="py-2 pr-3">
                  {STATUS[e.verdict].icon} {T.ui.short[e.verdict]}
                </td>
                <td className="py-2 pr-3 text-right font-mono">
                  {fmt(e.nominal.peak_force_N)} / {fmt(e.inputs.force_limit_N)} N
                </td>
                <td className="py-2 pr-3 text-right font-mono">{fmt(e.nominal.peak_pressure_N_cm2)} N/cm²</td>
                <td className="py-2 pr-3 text-right font-mono">{fmt(e.nominal.final_force_N)} N</td>
                <td className="py-2 pr-3 text-right font-mono">{speed(e.max_speed.nominal_mm_s, e.max_speed.nominal_above_range)}</td>
                <td className="py-2 pr-3 text-right font-mono">{pctTxt(e.band.exceed_share)}</td>
                <td className="py-2 text-right">
                  {slot !== undefined && (
                    <button type="button" onClick={() => onRemove(slot)} className="text-[12.5px] text-[#121417]/60 underline">
                      {T.compare.remove}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!saved.length && <p className="mt-3 text-[13px] text-[#121417]/60">{T.compare.empty}</p>}
    </div>
  );
}

type SpotRow = { label: string; speed: string; peak: string; pressure: string };
const emptyRow = (label: string): SpotRow => ({ label, speed: "", peak: "", pressure: "" });

/** Spot tests the user measured on the real application calibrate the model: factor or line (by leave-one-out error), area. */
const looTxt = (x: number | null | undefined) => (x === null || x === undefined ? "—" : `${x > 0 ? "+" : ""}${fmt(x * 100, 1)} %`);

function CalibrationCard({ rows, setRows, result, errors }: { rows: SpotRow[]; setRows: (r: SpotRow[]) => void; result: Result; errors: string[] }) {
  const T = useT();
  const C = T.calibration;
  const c = result.evaluation.calibration;
  const i = result.evaluation.inputs;
  const set = (n: number, k: keyof SpotRow, v: string) => setRows(rows.map((r, m) => (m === n ? { ...r, [k]: v } : r)));
  const cell = "w-full min-w-0 rounded-lg border border-[#121417]/20 px-2 py-1.5 font-mono text-[13px]";
  return (
    <section aria-labelledby="calibrate" className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
      <h2 id="calibrate" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
        {C.title}
      </h2>
      <p className="mt-3 text-[14.5px] leading-relaxed text-[#121417]/80">{C.text}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[12.5px]">
          <thead className="text-[#121417]/55">
            <tr>
              <th className="pb-1 pr-2 font-normal">{C.cols.label}</th>
              <th className="pb-1 pr-2 font-normal">{C.cols.speed}</th>
              <th className="pb-1 pr-2 font-normal">{C.cols.peak}</th>
              <th className="pb-1 pr-2 font-normal">{C.cols.pressure}</th>
              <th className="pb-1 pr-2 text-right font-normal">{C.cols.model}</th>
              <th className="pb-1 pr-2 text-right font-normal">{C.cols.trend}</th>
              <th className="pb-1 text-right font-normal">{C.cols.loo}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, n) => {
              const row = c?.rows.find((x) => x.label === r.label && String(x.speed_mm_s) === r.speed.replace(",", "."));
              return (
                <tr key={n}>
                  <td className="py-1 pr-2">
                    <input aria-label={C.cols.label} value={r.label} onChange={(ev) => set(n, "label", ev.target.value)} maxLength={60} className={cell} />
                  </td>
                  <td className="py-1 pr-2">
                    <input aria-label={C.cols.speed} inputMode="decimal" value={r.speed} onChange={(ev) => set(n, "speed", ev.target.value)} placeholder="mm/s" className={cell} />
                  </td>
                  <td className="py-1 pr-2">
                    <input aria-label={C.cols.peak} inputMode="decimal" value={r.peak} onChange={(ev) => set(n, "peak", ev.target.value)} placeholder="N" className={cell} />
                  </td>
                  <td className="py-1 pr-2">
                    <input aria-label={C.cols.pressure} inputMode="decimal" value={r.pressure} onChange={(ev) => set(n, "pressure", ev.target.value)} placeholder="N/cm²" className={cell} />
                  </td>
                  <td className="whitespace-nowrap py-1 pr-2 text-right font-mono">{row ? `${fmt(row.model_N)} N` : "—"}</td>
                  <td className="whitespace-nowrap py-1 pr-2 text-right font-mono">{row && row.trend_N !== null ? `${fmt(row.trend_N)} N` : "—"}</td>
                  <td className="whitespace-nowrap py-1 text-right font-mono">{looTxt(c?.method === "trend" ? row?.trend_loo_error : row?.loo_error)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setRows([...rows, emptyRow(T.ui.spot(rows.length + 1))])} disabled={rows.length >= 50} className="rounded-full px-3 py-1.5 text-[13px] ring-1 ring-[#121417]/25">
          {C.add}
        </button>
        <button type="button" onClick={() => setRows([emptyRow(T.ui.spot(1)), emptyRow(T.ui.spot(2)), emptyRow(T.ui.spot(3))])} className="rounded-full px-3 py-1.5 text-[13px] ring-1 ring-[#121417]/25">
          {C.clear}
        </button>
      </div>
      {errors.length > 0 && <p className="mt-3 text-[12.5px] text-[#a12a2b]">{errors.join("; ")}</p>}
      {c ? (
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
          <Stat
            label={C.factor}
            value={c.method === "trend" ? C.lineName : C.methodFactor(fmt(c.force_factor, 2))}
            sub={[
              c.method === "trend" && c.trend ? C.methodTrend(fmt(c.trend.intercept_N, 1), fmt(c.trend.slope_N_per_mm_s, 3)) : null,
              c.loo_max_abs_error === null ? C.factorSub(c.n) : C.methodWhy(fmt(c.loo_max_abs_error * 100, 1), c.trend?.loo_max_abs_error == null ? null : fmt(c.trend.loo_max_abs_error * 100, 1)),
            ]
              .filter(Boolean)
              .join(" · ")}
          />
          {(() => {
            const e = c.method === "trend" ? c.trend?.loo_max_abs_error ?? null : c.loo_max_abs_error;
            const r = c.method === "trend" ? c.trend?.loo_rms_error ?? null : c.loo_rms_error;
            return <Stat label={C.loo} value={e === null ? "—" : `± ${fmt(e * 100, 1)} %`} sub={e === null ? C.looNone : C.looSub(fmt((r ?? 0) * 100, 1))} />;
          })()}
          <Stat label={C.area} value={c.effective_area_cm2 === null ? "—" : `${fmt(c.effective_area_cm2, 2)} cm²`} sub={c.effective_area_cm2 === null ? C.areaNone : C.areaSub(fmt(i.contact_area_cm2, 2))} />
          <Stat label={C.peak} value={`${fmt(c.calibrated.peak_force_N)} N`} sub={`${fmt(c.calibrated.band_low_N)}–${fmt(c.calibrated.band_high_N)} N · ${T.ui.limitOf(fmt(i.force_limit_N), "N")}`} bad={c.calibrated.band_high_N > i.force_limit_N} />
          <Stat
            label={C.pressure}
            value={`${fmt(c.calibrated.peak_pressure_N_cm2)} N/cm²`}
            sub={i.pressure_limit_N_cm2 > 0 ? T.ui.upTo(fmt(c.calibrated.band_high_pressure_N_cm2), fmt(i.pressure_limit_N_cm2)) : T.ui.notChecked}
            bad={i.pressure_limit_N_cm2 > 0 && c.calibrated.band_high_pressure_N_cm2 > i.pressure_limit_N_cm2}
          />
          <Stat label={C.speed} value={speed(c.calibrated.max_speed_mm_s, c.calibrated.max_speed_above_range)} sub={c.calibrated.max_speed_outside_spot_range ? `${C.speedSub} · ${C.outside}` : C.speedSub} />
        </dl>
      ) : (
        <p className="mt-4 text-[13px] text-[#121417]/60">{C.empty}</p>
      )}
    </section>
  );
}

/** Force over time: the current scenario and up to three kept ones, the current force limit dashed. Hover reads values. */
function ForceChart({ current, saved }: { current: Result; saved: Saved[] }) {
  const T = useT();
  const series = [{ name: T.ui.current, color: SERIES[0], r: current }, ...saved.map((s) => ({ name: shown(T, s.evaluation.inputs.label), color: SERIES[s.slot], r: s as Result }))];
  const W = 760;
  const H = 300;
  const L = 52;
  const R = 16;
  const Tp = 16;
  const B = 36;
  const tMax = Math.max(...series.map((s) => s.r.trace.t_ms[s.r.trace.t_ms.length - 1] ?? 1), 1);
  const limit = current.evaluation.inputs.force_limit_N;
  const fMax = Math.max(limit, ...series.map((s) => s.r.evaluation.nominal.peak_force_N)) * 1.12;
  const x = (t: number) => L + (t / tMax) * (W - L - R);
  const y = (f: number) => Tp + (1 - f / fMax) * (H - Tp - B);
  const ticks = (max: number, n = 5) => {
    const raw = max / n;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
    return Array.from({ length: Math.floor(max / step) + 1 }, (_, k) => k * step);
  };
  const [hover, setHover] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const near = (t: Trace, at: number) => {
    let lo = 0;
    let hi = t.t_ms.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (t.t_ms[mid] < at) lo = mid;
      else hi = mid;
    }
    return Math.abs(t.t_ms[lo] - at) < Math.abs(t.t_ms[hi] - at) ? lo : hi;
  };
  const path = (t: Trace) => t.t_ms.map((tm, n) => `${n ? "L" : "M"}${x(tm).toFixed(1)},${y(t.force_N[n]).toFixed(1)}`).join("");

  return (
    <section aria-labelledby="chart" className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
      <h2 id="chart" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
        {T.results.chart}
      </h2>
      {series.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-[#121417]/75">
          {series.map((s) => (
            <li key={s.name + s.color} className="flex items-center gap-2">
              <span className="inline-block h-[3px] w-5 rounded" style={{ background: s.color }} aria-hidden />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <div className="relative mt-3">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          role="img"
          aria-label={T.ui.chartAria(fmt(current.evaluation.nominal.peak_force_N), fmt(current.evaluation.nominal.time_of_peak_ms, 1), fmt(limit))}
          onMouseMove={(ev) => {
            const box = svg.current?.getBoundingClientRect();
            if (!box) return;
            const px = ((ev.clientX - box.left) / box.width) * W;
            setHover(Math.max(0, Math.min(tMax, ((px - L) / (W - L - R)) * tMax)));
          }}
          onMouseLeave={() => setHover(null)}
        >
          {ticks(fMax).map((f) => (
            <g key={`f${f}`}>
              <line x1={L} x2={W - R} y1={y(f)} y2={y(f)} stroke="#121417" strokeOpacity={0.08} />
              <text x={L - 8} y={y(f) + 4} textAnchor="end" fontSize="11" fill="#121417" fillOpacity={0.55} fontFamily="monospace">
                {fmt(f)}
              </text>
            </g>
          ))}
          {ticks(tMax, 6).map((t) => (
            <text key={`t${t}`} x={x(t)} y={H - B + 18} textAnchor="middle" fontSize="11" fill="#121417" fillOpacity={0.55} fontFamily="monospace">
              {fmt(t)}
            </text>
          ))}
          <text x={L} y={H - 4} fontSize="11" fill="#121417" fillOpacity={0.55}>
            time (ms)
          </text>
          <text x={6} y={Tp + 2} fontSize="11" fill="#121417" fillOpacity={0.55}>
            N
          </text>
          <line x1={L} x2={W - R} y1={y(limit)} y2={y(limit)} stroke="#121417" strokeOpacity={0.6} strokeDasharray="5 4" />
          <text x={W - R} y={y(limit) - 6} textAnchor="end" fontSize="11.5" fill="#121417" fillOpacity={0.75}>
            {T.ui.chartLimit(fmt(limit))}
          </text>
          {[...series].reverse().map((s) => (
            <path key={s.name + s.color} d={path(s.r.trace)} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={Tp} y2={H - B} stroke="#121417" strokeOpacity={0.35} />
              {series.map((s) => {
                const n = near(s.r.trace, hover);
                return <circle key={s.name + s.color} cx={x(s.r.trace.t_ms[n])} cy={y(s.r.trace.force_N[n])} r={4} fill={s.color} stroke="#fff" strokeWidth={2} />;
              })}
            </g>
          )}
        </svg>
        {hover !== null && (
          <div className="pointer-events-none absolute top-2 rounded-lg bg-[#121417] px-3 py-2 text-[12px] text-white shadow" style={{ left: `${Math.min(70, (x(hover) / W) * 100 + 2)}%` }}>
            <div className="font-mono">{fmt(hover, 1)} ms</div>
            {series.map((s) => {
              const n = near(s.r.trace, hover);
              return (
                <div key={s.name + s.color} className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />
                  {s.name}: <span className="font-mono">{fmt(s.r.trace.force_N[n])} N</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function AccessForm() {
  const T = useT();
  const A = T.access;
  const [state, setState] = useState<{ key?: string; error?: string; sending?: boolean }>({});
  return (
    <section id="access" aria-labelledby="access-h" className="scroll-mt-24 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
      <h2 id="access-h" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
        {A.title}
      </h2>
      <p className="mt-3 text-[14.5px] leading-relaxed text-[#121417]/80">{A.text}</p>
      {state.key ? (
        <div className="mt-5">
          <p className="text-[13.5px] text-[#121417]/70">{A.keyTitle}</p>
          <p className="mt-2 break-all rounded-lg bg-[#121417] p-3 font-mono text-[13px] text-white select-all">{state.key}</p>
        </div>
      ) : (
        <form
          className="mt-5 space-y-3"
          onSubmit={async (ev) => {
            ev.preventDefault();
            setState({ sending: true });
            try {
              const res = await fetch("/api/test-access", { method: "POST", body: new FormData(ev.currentTarget) });
              const body = (await res.json()) as { ok: boolean; key?: string | null; error?: string };
              setState(body.ok && body.key ? { key: body.key } : { error: A.errors[body.error ?? ""] ?? A.errors.generic });
            } catch {
              setState({ error: A.errors.generic });
            }
          }}
        >
          <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <label className="block text-[13.5px]">
            {A.email}
            <input name="email" type="email" required maxLength={120} className="mt-1 w-full rounded-lg border border-[#121417]/20 px-3 py-2 text-[14px]" />
          </label>
          <label className="block text-[13.5px]">
            {A.role}
            <select name="role" required defaultValue="" className="mt-1 w-full rounded-lg border border-[#121417]/20 bg-white px-3 py-2 text-[14px]">
              <option value="" disabled>
                —
              </option>
              {Object.entries(A.roles).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[13.5px]">
            {A.company}
            <input name="company" maxLength={120} className="mt-1 w-full rounded-lg border border-[#121417]/20 px-3 py-2 text-[14px]" />
          </label>
          <label className="block text-[13.5px]">
            {A.use}
            <textarea name="use" maxLength={1000} rows={3} className="mt-1 w-full rounded-lg border border-[#121417]/20 px-3 py-2 text-[14px]" />
          </label>
          <label className="flex items-start gap-2 text-[12.5px] leading-snug text-[#121417]/75">
            <input type="checkbox" name="consent" value="yes" required className="mt-0.5" />
            <span>
              {A.consent}{" "}
              <a href={T.ui.privacyHref} className="underline">
                {T.ui.privacy}
              </a>
            </span>
          </label>
          <button type="submit" disabled={state.sending} className="rounded-full bg-[#121417] px-5 py-2.5 text-[14px] text-white disabled:opacity-50">
            {A.submit}
          </button>
          {state.error && <p className="text-[13px] text-[#a12a2b]">{state.error}</p>}
        </form>
      )}
    </section>
  );
}

function FeedbackForm({ sha }: { sha: string }) {
  const T = useT();
  const F = T.feedback;
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  return (
    <section aria-labelledby="feedback-h" className="rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
      <h2 id="feedback-h" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
        {F.title}
      </h2>
      {state === "done" ? (
        <p className="mt-4 text-[15px]">{F.thanks}</p>
      ) : (
        <form
          className="mt-4 space-y-3"
          onSubmit={async (ev) => {
            ev.preventDefault();
            setState("sending");
            try {
              const res = await fetch("/api/test-feedback", { method: "POST", body: new FormData(ev.currentTarget) });
              setState(res.ok ? "done" : "error");
            } catch {
              setState("error");
            }
          }}
        >
          <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <input type="hidden" name="evidence" value={sha} />
          <div className="flex gap-4 text-[14px]">
            {Object.entries(F.useful).map(([k, v]) => (
              <label key={k} className="flex items-center gap-1.5">
                <input type="radio" name="useful" value={k} required /> {v}
              </label>
            ))}
          </div>
          {(["task", "missing", "pay"] as const).map((k) => (
            <label key={k} className="block text-[13.5px]">
              {F[k]}
              <textarea name={k} maxLength={1500} rows={2} className="mt-1 w-full rounded-lg border border-[#121417]/20 px-3 py-2 text-[14px]" />
            </label>
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-[13.5px]">
              {F.role}
              <input name="role" maxLength={60} className="mt-1 w-full rounded-lg border border-[#121417]/20 px-3 py-2 text-[14px]" />
            </label>
            <label className="block text-[13.5px]">
              {F.email}
              <input name="email" type="email" maxLength={120} className="mt-1 w-full rounded-lg border border-[#121417]/20 px-3 py-2 text-[14px]" />
            </label>
          </div>
          <button type="submit" disabled={state === "sending"} className="rounded-full bg-[#121417] px-5 py-2.5 text-[14px] text-white disabled:opacity-50">
            {F.submit}
          </button>
          {state === "error" && <p className="text-[13px] text-[#a12a2b]">{T.access.errors.generic}</p>}
        </form>
      )}
    </section>
  );
}
