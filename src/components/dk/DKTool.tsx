"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { DK, LIMITS, METRICS, analyze, canonical, num, parseCSV, parseConfig, parseLock, type Finding, type Lock, type Mark, type Report, type Table } from "@/lib/dk/engine";
import { FORECAST_EXAMPLE, V1_EXAMPLE, type ExampleConfig } from "@/lib/dk/examples";
import { DKS, type DkText } from "@/content/dk-site";
import { DKS_JA } from "@/content/dk-site-ja";

// The page's language: English or Japanese texts, same shape. Sub-parts read it with useT().
const TextCtx = createContext<DkText>(DKS);
const useT = () => useContext(TextCtx);
const API = "https://ittsuiworks.com/api/v1/dk/analyze";
const INK = "#121417";
const ACCENT = "#c8461b";
const GOOD = { color: "#0aac23", icon: "✓" };
const BAD = { color: "#dc3c3d", icon: "✕" };
const WARN = { color: "#fbb315", icon: "!" };

type Draft = { mode: "value" | "probability"; measured: string; predicted: string; x: string; unit: string[]; lower: string; upper: string; level: string; error: "auto" | "relative" | "absolute"; ignore: string[] };
type Result = { report: Report; sha: string };
type Source = { id: string; name: string; tag?: string };
type MarkDraft = { metric: string; op: "<=" | ">="; value: string; column: string; kind: "bias" | "spread"; group: string };
type Active = { lock: Lock; sha: string; registered: string | null | undefined };

const toDraft = (c: ExampleConfig): Draft => ({ mode: c.mode, measured: c.measured, predicted: c.predicted, x: c.x ?? "", unit: [...c.unit], lower: "", upper: "", level: "0.9", error: "auto", ignore: [...c.ignore] });
const fromDraft = (d: Draft) => ({
  mode: d.mode,
  measured: d.measured,
  predicted: d.predicted,
  x: d.mode === "value" && d.x ? d.x : null,
  unit: d.unit,
  lower: d.mode === "value" && d.lower && d.upper ? d.lower : null,
  upper: d.mode === "value" && d.lower && d.upper ? d.upper : null,
  level: d.mode === "value" && d.lower && d.upper ? Number(d.level) : null,
  error: d.error,
  ignore: d.ignore,
});

const fmt = (n: number, d = 0) => (Number.isFinite(n) ? n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—");
const sig3 = (x: number) => (!Number.isFinite(x) ? "—" : Math.abs(x) >= 1000 ? fmt(x) : String(Number(x.toPrecision(3))));
const pTxt = (p: number | null | undefined) => (p === null || p === undefined || !Number.isFinite(p) ? "—" : p <= 0.001 ? "≤ 0.001" : p < 0.01 ? p.toFixed(3) : p.toFixed(2));
const pct = (x: number, d = 1) => `${fmt(x * 100, d)} %`;

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** First guess at the columns of an uploaded table; the user corrects it. */
function guess(t: Table): Draft {
  const lc = t.columns.map((c) => c.toLowerCase());
  const sample = t.rows.slice(0, 500);
  const numeric = t.columns.map((_, i) => sample.length > 0 && sample.filter((r) => Number.isFinite(num(r[i]))).length >= sample.length * 0.9);
  const pick = (re: RegExp, not: string[] = []) => t.columns.find((c, i) => numeric[i] && re.test(lc[i]) && !not.includes(c));
  const nums = t.columns.filter((_, i) => numeric[i]);
  const measured = pick(/measur|actual|observ|outcome|truth|true|target|^y$|result|label/) ?? nums[0] ?? t.columns[0];
  const predicted = pick(/pred|model|forecast|prob|estim|sim|fit|yhat|expect/, [measured]) ?? nums.find((c) => c !== measured) ?? t.columns[1] ?? t.columns[0];
  const im = t.columns.indexOf(measured);
  const ip = t.columns.indexOf(predicted);
  const binary = sample.length > 0 && sample.every((r) => num(r[im]) === 0 || num(r[im]) === 1);
  const unitP = sample.length > 0 && sample.every((r) => num(r[ip]) >= 0 && num(r[ip]) <= 1);
  const ignore = t.columns.filter((c, i) => c !== measured && c !== predicted && /^(id|row|index|#)$|_id$|^id_/.test(lc[i]));
  return { mode: binary && unitP ? "probability" : "value", measured, predicted, x: "", unit: [], lower: "", upper: "", level: "0.9", error: "auto", ignore };
}

const markOf = (m: MarkDraft): Mark => (m.metric === "finding_p" ? { metric: m.metric, op: m.op, value: Number(m.value), column: m.column, kind: m.kind, ...(m.group ? { group: m.group } : {}) } : { metric: m.metric, op: m.op, value: Number(m.value) });

export function DKTool({ initial, columns, lang = "en" }: { initial: Result; columns: string[]; lang?: "en" | "ja" }) {
  const T = lang === "ja" ? DKS_JA : DKS;
  const [table, setTable] = useState<Table | null>(null);
  const [cols, setCols] = useState<string[]>(columns);
  const [source, setSource] = useState<Source>({ id: "v1", name: T.examples.v1.name, tag: T.examples.v1.tag });
  const [draft, setDraft] = useState<Draft>(() => toDraft(V1_EXAMPLE.config));
  const [result, setResult] = useState<Result>(initial);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const [active, setActive] = useState<Active | null>(null);
  const [paste, setPaste] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [freeze, setFreeze] = useState<{ title: string; hypothesis: string; data: string; marks: MarkDraft[] }>({ title: "", hypothesis: "", data: "", marks: [] });
  const freezeRef = useRef<HTMLElement>(null);

  // The V1 table, for re-analysis with other settings (the first report is computed on the server).
  useEffect(() => {
    fetch(V1_EXAMPLE.csv)
      .then((r) => r.text())
      .then((text) => {
        const p = parseCSV(text);
        if (p.ok) setTable((t) => t ?? p.table);
      })
      .catch(() => {});
  }, []);

  // Re-analyse after a change (debounced; the engine runs here, in the browser).
  useEffect(() => {
    if (!version || !table) return;
    setBusy(true);
    const id = setTimeout(async () => {
      const c = parseConfig(fromDraft(draft), table);
      if (!c.ok) {
        setErrors(c.errors);
        setBusy(false);
        return;
      }
      const report = analyze(table, c.config, { marks: active?.lock.marks ?? [], lock_sha256: active?.sha ?? null });
      setResult({ report, sha: await sha256(canonical(report)) });
      setErrors([]);
      setBusy(false);
    }, 200);
    return () => clearTimeout(id);
  }, [version, table, draft, active]);

  const change = (d: Partial<Draft>) => {
    setDraft((x) => ({ ...x, ...d }));
    setVersion((v) => v + 1);
  };
  const load = (t: Table, src: Source, d: Draft) => {
    if (t.rows.length > LIMITS.rows || t.columns.length > LIMITS.columns) {
      setLoadError(T.ui.tooMany(fmt(LIMITS.rows), LIMITS.columns));
      return;
    }
    setLoadError(null);
    setTable(t);
    setCols(t.columns);
    setSource(src);
    setDraft(d);
    setVersion((v) => v + 1);
  };
  const loadText = (text: string, name: string) => {
    const p = parseCSV(text);
    if (!p.ok) return setLoadError(p.error);
    if (p.table.columns.length < 2 || !p.table.rows.length) return setLoadError(T.ui.needsHeader);
    load(p.table, { id: "own", name }, guess(p.table));
  };

  const r = result.report;
  const prob = r.config.mode === "probability";
  const rel = r.config.error_resolved === "relative";

  const freezeFinding = (f: Finding) => {
    setFreeze({
      title: T.ui.freezeTitle(f.column, f.kind === "bias" ? T.findings.bias : prob ? T.findings.spreadProb : T.findings.spread, f.top),
      hypothesis: T.ui.freezeHypothesis(T.ui.kinds[f.kind] ?? f.kind, f.column, f.top),
      data: "",
      marks: [{ metric: "finding_p", op: "<=", value: "0.05", column: f.column, kind: f.kind, group: f.top }],
    });
    freezeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <TextCtx.Provider value={T}>
    <div className="space-y-6">
      <DataCard
        source={source}
        loadError={loadError}
        paste={paste}
        setPaste={setPaste}
        onExample={(id) => {
          if (id === "v1") {
            setActive(null);
            fetch(V1_EXAMPLE.csv)
              .then((x) => x.text())
              .then((text) => {
                const p = parseCSV(text);
                if (p.ok) load(p.table, { id: "v1", name: T.examples.v1.name, tag: T.examples.v1.tag }, toDraft(V1_EXAMPLE.config));
              });
          } else {
            setActive(null);
            load(FORECAST_EXAMPLE.table(), { id: "forecasts", name: T.examples.forecasts.name, tag: T.examples.forecasts.tag }, toDraft(FORECAST_EXAMPLE.config));
          }
        }}
        onFile={(file) => {
          if (file.size > 4_000_000) return setLoadError(T.ui.tooBig);
          file.text().then((text) => loadText(text, file.name));
        }}
        onPaste={() => loadText(paste, T.ui.pasted)}
      />
      <ColumnsCard cols={cols} draft={draft} change={change} busy={busy} errors={errors} />
      <Tiles r={r} prob={prob} rel={rel} />
      {active && <LockResult r={r} active={active} onClear={() => { setActive(null); setVersion((v) => v + 1); }} />}
      <Findings r={r} prob={prob} rel={rel} onFreeze={freezeFinding} />
      <Calibration r={r} prob={prob} rel={rel} />
      <Baselines r={r} prob={prob} rel={rel} />
      <div className="grid gap-6 lg:grid-cols-2">
        <FreezeCard refEl={freezeRef} r={r} prob={prob} cols={cols} state={freeze} setState={setFreeze} />
        <TestCard
          onLock={(a) => {
            setActive(a);
            setVersion((v) => v + 1);
          }}
        />
      </div>
      <Evidence result={result} source={source} />
      <ApiCard draft={draft} />
    </div>
    </TextCtx.Provider>
  );
}

const card = "rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7";
const h2 = "font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55";
const field = "mt-1 w-full min-w-0 rounded-lg border border-[#121417]/20 bg-white px-3 py-2 text-[14px]";

function DataCard(p: { source: Source; loadError: string | null; paste: string; setPaste: (s: string) => void; onExample: (id: "v1" | "forecasts") => void; onFile: (f: File) => void; onPaste: () => void }) {
  const T = useT();
  const ex = [
    { id: "v1" as const, ...T.examples.v1 },
    { id: "forecasts" as const, ...T.examples.forecasts },
  ];
  return (
    <section aria-labelledby="dk-data" className={card}>
      <h2 id="dk-data" className={h2}>
        {T.examples.title}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {ex.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => p.onExample(e.id)}
            aria-pressed={p.source.id === e.id}
            className={`rounded-xl p-4 text-left ring-1 transition ${p.source.id === e.id ? "bg-[#121417] text-white ring-[#121417]" : "ring-[#121417]/20 hover:ring-[#121417]/50"}`}
          >
            <span className="text-[15px]">{e.name}</span>
            <span className={`ml-2 rounded-full px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide ${p.source.id === e.id ? "bg-white/15" : "bg-[#121417]/5"}`}>{e.tag}</span>
            <span className={`mt-1 block text-[13px] leading-snug ${p.source.id === e.id ? "text-white/75" : "text-[#121417]/65"}`}>{e.note}</span>
          </button>
        ))}
      </div>
      <h3 className="mt-7 text-[15px]">{T.data.title}</h3>
      <p className="mt-1 text-[13.5px] leading-relaxed text-[#121417]/70">
        {T.data.limits} <strong className="font-medium text-[#121417]">{T.private}</strong>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-full bg-[#121417] px-5 py-2.5 text-[14px] text-white">
          {T.data.open}
          <input
            type="file"
            accept=".csv,text/csv,text/plain"
            className="sr-only"
            onChange={(ev) => {
              const f = ev.target.files?.[0];
              if (f) p.onFile(f);
              ev.target.value = "";
            }}
          />
        </label>
        {p.source.id === "own" && <span className="text-[13px] text-[#121417]/70">{p.source.name}</span>}
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer text-[13.5px] text-[#121417]/75">{T.data.paste}</summary>
        <textarea value={p.paste} onChange={(ev) => p.setPaste(ev.target.value)} rows={5} spellCheck={false} placeholder={"measured,predicted,speed,site\n104,98,250,A\n…"} className={`${field} font-mono text-[12.5px]`} />
        <button type="button" onClick={p.onPaste} disabled={!p.paste.trim()} className="mt-2 rounded-full px-4 py-1.5 text-[13px] ring-1 ring-[#121417]/25 disabled:opacity-40">
          {T.data.use}
        </button>
      </details>
      {p.loadError && <p className="mt-3 text-[13px] text-[#a12a2b]">{p.loadError}</p>}
    </section>
  );
}

function Select({ label, value, options, onChange, help, allowNone }: { label: string; value: string; options: string[]; onChange: (v: string) => void; help?: string; allowNone?: boolean }) {
  const T = useT();
  return (
    <label className="block min-w-0 text-[13.5px]">
      {label}
      <select value={value} onChange={(ev) => onChange(ev.target.value)} className={field}>
        {allowNone && <option value="">{T.columns.none}</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {help && <span className="mt-1 block text-[12px] leading-snug text-[#121417]/55">{help}</span>}
    </label>
  );
}

function Chips({ label, help, cols, on, toggle }: { label: string; help: string; cols: string[]; on: string[]; toggle: (c: string) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-[13.5px]">{label}</legend>
      <span className="block text-[12px] leading-snug text-[#121417]/55">{help}</span>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {cols.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={on.includes(c)}
            onClick={() => toggle(c)}
            className={`max-w-full truncate rounded-full px-2.5 py-1 font-mono text-[12px] ring-1 ${on.includes(c) ? "bg-[#121417] text-white ring-[#121417]" : "text-[#121417]/75 ring-[#121417]/20"}`}
          >
            {c}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ColumnsCard({ cols, draft, change, busy, errors }: { cols: string[]; draft: Draft; change: (d: Partial<Draft>) => void; busy: boolean; errors: string[] }) {
  const T = useT();
  const C = T.columns;
  const prob = draft.mode === "probability";
  const others = cols.filter((c) => c !== draft.measured && c !== draft.predicted);
  const flip = (k: "unit" | "ignore", c: string) => change({ [k]: draft[k].includes(c) ? draft[k].filter((x) => x !== c) : [...draft[k], c] } as Partial<Draft>);
  return (
    <section aria-labelledby="dk-cols" className={card}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="dk-cols" className={h2}>
          {C.title}
        </h2>
        <span className="text-[12.5px] text-[#121417]/55" aria-live="polite">
          {busy ? C.running : ""}
        </span>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block min-w-0 text-[13.5px] sm:col-span-2">
          {C.mode}
          <select value={draft.mode} onChange={(ev) => change({ mode: ev.target.value as Draft["mode"] })} className={field}>
            <option value="value">{C.modes.value}</option>
            <option value="probability">{C.modes.probability}</option>
          </select>
        </label>
        <Select label={prob ? C.measuredProb : C.measured} value={draft.measured} options={cols} onChange={(v) => change({ measured: v })} />
        <Select label={prob ? C.predictedProb : C.predicted} value={draft.predicted} options={cols} onChange={(v) => change({ predicted: v })} />
        {!prob && (
          <>
            <div className="sm:col-span-2">
              <Select label={C.x} value={draft.x} options={others} onChange={(v) => change({ x: v })} help={C.xHelp} allowNone />
            </div>
            <label className="block min-w-0 text-[13.5px]">
              {C.error}
              <select value={draft.error} onChange={(ev) => change({ error: ev.target.value as Draft["error"] })} className={field}>
                {Object.entries(C.errors).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="min-w-0">
              <legend className="text-[13.5px]">{C.interval}</legend>
              <div className="mt-1 grid grid-cols-[1fr_1fr_4.5rem] gap-1.5">
                <select aria-label={C.lower} value={draft.lower} onChange={(ev) => change({ lower: ev.target.value })} className={`${field} mt-0 px-2`}>
                  <option value="">{C.lower}</option>
                  {others.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
                <select aria-label={C.upper} value={draft.upper} onChange={(ev) => change({ upper: ev.target.value })} className={`${field} mt-0 px-2`}>
                  <option value="">{C.upper}</option>
                  {others.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
                <input aria-label={C.level} inputMode="decimal" value={draft.level} onChange={(ev) => change({ level: ev.target.value })} className={`${field} mt-0 px-2 font-mono`} />
              </div>
            </fieldset>
          </>
        )}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Chips label={C.unit} help={C.unitHelp} cols={others} on={draft.unit} toggle={(c) => flip("unit", c)} />
        <Chips label={C.ignore} help={C.ignoreHelp} cols={others} on={draft.ignore} toggle={(c) => flip("ignore", c)} />
      </div>
      {errors.length > 0 && <p className="mt-4 text-[13px] text-[#a12a2b]">{errors.join("; ")}</p>}
    </section>
  );
}

function Tile({ label, value, sub, status }: { label: string; value: string; sub?: string; status?: { color: string; icon: string } }) {
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10">
      <p className="text-[12.5px] uppercase tracking-[0.12em] text-[#121417]/55">{label}</p>
      <p className="mt-2 flex items-baseline gap-2 text-[26px] leading-tight">
        {status && (
          <span aria-hidden className="inline-flex h-6 w-6 shrink-0 items-center justify-center self-center rounded-full text-[13px] text-white" style={{ background: status.color }}>
            {status.icon}
          </span>
        )}
        <span>{value}</span>
      </p>
      {sub && <p className="mt-1.5 text-[13px] leading-snug text-[#121417]/65">{sub}</p>}
    </div>
  );
}

const errTxt = (x: number, rel: boolean, prob: boolean) => (prob ? sig3(x) : rel ? pct(x, Math.abs(x) < 0.1 ? 1 : 0) : sig3(x));
const signedTxt = (x: number, rel: boolean, prob: boolean) => (Number.isFinite(x) && x > 0 ? "+" : "") + errTxt(x, rel, prob);

function Tiles({ r, prob, rel }: { r: Report; prob: boolean; rel: boolean }) {
  const T = useT();
  const line = r.baselines.find((b) => b.name === "straight line");
  const mean = r.baselines.find((b) => b.name === "mean");
  const base = r.baselines.find((b) => b.name === "base rate");
  const vs = prob ? base : line ?? mean;
  const sig = r.findings.list.filter((f) => f.p_adjusted < 0.05).length;
  const rep = r.findings.replication;
  const held = rep?.list.filter((x) => x.q < 0.05) ?? [];
  const used = `${T.ui.rows(fmt(r.data.rows_used))}${r.data.units ? T.ui.units(fmt(r.data.units)) : ""}${r.data.rows_dropped ? T.ui.dropped(fmt(r.data.rows_dropped), T.engine.dropped[r.data.dropped_reason ?? ""] ?? r.data.dropped_reason ?? "") : ""}`;
  const st = r.calibration.stated;
  const hon = r.calibration.honesty;
  const b90 = r.calibration.band?.find((b) => b.level === 0.9);
  return (
    <section aria-label={T.ui.result} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Tile
        label={prob ? T.tiles.wrongProb : T.tiles.wrong}
        value={prob ? sig3(r.accuracy.brier) : errTxt(r.accuracy.median_abs_error, rel, prob)}
        sub={prob ? T.ui.probSub(sig3(r.accuracy.log_loss), pct(r.accuracy.accuracy, 0), used) : T.ui.valueSub(errTxt(r.accuracy.mean_abs_error, rel, prob), used)}
      />
      {vs ? (
        <Tile
          label={prob ? T.tiles.baseRate : line ? T.tiles.line : T.tiles.mean}
          value={vs.model_better ? T.ui.beats : T.ui.loses}
          status={vs.model_better ? GOOD : BAD}
          sub={`${T.ui.vsSub(T.ui.baselines[vs.name] ?? vs.name, errTxt(vs.baseline, rel, prob), errTxt(vs.model, rel, prob))}${vs.units_compared && r.data.units ? T.ui.betterIn(vs.units_model_better ?? 0, vs.units_compared) : ""}`}
        />
      ) : (
        <Tile label={T.tiles.line} value="—" sub={T.tiles.lineNone} />
      )}
      {prob && hon ? (
        <Tile
          label={T.tiles.honest}
          value={hon.reading === "consistent" ? T.ui.consistent : T.ui.honTile(hon.level.reading, hon.slope.reading)}
          status={hon.reading === "consistent" ? GOOD : BAD}
          sub={T.ui.honSub(pTxt(hon.level.p_adjusted), pTxt(hon.slope.p_adjusted), pTxt(hon.curve.p_adjusted))}
        />
      ) : st ? (
        <Tile
          label={T.tiles.honest}
          value={T.ui.inside(pct(st.coverage, 0))}
          status={st.reading === "consistent" ? GOOD : BAD}
          sub={T.ui.intervals(pct(st.level, 0), st.reading === "consistent" || st.reading === "overconfident" ? T.ui.width[st.reading] : T.ui.width.underconfident, pTxt(st.p))}
        />
      ) : (
        <Tile label={T.tiles.honest} value={b90 ? `± ${errTxt(b90.half_width, rel, prob)}` : "—"} sub={b90 ? T.ui.needsBand : undefined} />
      )}
      <Tile
        label={T.tiles.patterns}
        value={held.length ? T.ui.heldN(held.length) : sig ? T.ui.significant(sig) : T.ui.noneFound}
        status={held.length ? GOOD : sig ? WARN : undefined}
        sub={`${T.ui.tried(r.findings.tried)}${held.length ? `: ${held.map((x) => `${x.column}, ${T.ui.kinds[x.kind] ?? x.kind}`).join("; ")}` : rep && !rep.possible ? T.ui.noHeldOut(LIMITS.min_split) : ""}`}
      />
    </section>
  );
}

function Findings({ r, prob, rel, onFreeze }: { r: Report; prob: boolean; rel: boolean; onFreeze: (f: Finding) => void }) {
  const T = useT();
  const [all, setAll] = useState(false);
  const F = T.findings;
  const list = all ? r.findings.list : r.findings.list.slice(0, 5);
  const rep = r.findings.replication;
  return (
    <section aria-labelledby="dk-find" className={card}>
      <h2 id="dk-find" className={h2}>
        {F.title}
      </h2>
      <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-[#121417]/75">{F.text}</p>
      {prob && <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-[#121417]/65">{F.probText}</p>}
      {rep && rep.possible && (
        <p className="mt-3 text-[13.5px] text-[#121417]/80">
          {rep.list[0] && rep.list[0].chosen * 2 > rep.splits
            ? F.held(rep.list[0].column, T.ui.kinds[rep.list[0].kind] ?? rep.list[0].kind, rep.list[0].chosen, rep.list[0].confirmed, rep.splits, pTxt(rep.list[0].q), rep.list[0].q < 0.05)
            : F.heldNone}
        </p>
      )}
      {r.findings.derived.length > 0 && (
        <p role="note" className="mt-3 rounded-lg bg-[#c8461b]/[0.07] px-3 py-2 text-[13px] text-[#121417]/85">
          {F.derived(r.findings.derived.map((d) => `${d.column} (ρ ${d.rho.toFixed(2)})`).join(", "))}
        </p>
      )}
      {!r.findings.list.length && <p className="mt-4 text-[13.5px] text-[#121417]/60">{F.none}</p>}
      <ul className="mt-4 divide-y divide-[#121417]/10">
        {list.map((f) => {
          const s = T.status[f.status];
          const tg = f.groups.find((g) => g.label === f.top);
          const tv = !tg ? "" : f.kind === "bias" ? signedTxt(tg.bias, rel, prob) : prob ? signedTxt(tg.spread, rel, prob) : errTxt(tg.spread, rel, prob);
          const color = f.status === "replicated" ? GOOD.color : f.status === "significant" ? WARN.color : "#9aa0a6";
          return (
            <li key={`${f.column}/${f.kind}`} className="py-3">
              <details>
                <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#121417]/75">
                    <span aria-hidden className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] text-white" style={{ background: color }}>
                      {s.icon}
                    </span>
                    {s.text}
                  </span>
                  <span className="font-mono text-[14px]">{f.column}</span>
                  <span className="text-[14px]">
                    {f.kind === "bias" ? F.bias : prob ? F.spreadProb : F.spread} · {T.ui.strongestIn} <span className="font-mono">{f.top}</span>
                    {tv && <span className="font-mono"> ({tv})</span>}
                  </span>
                  <span className="text-[12.5px] text-[#121417]/55">
                    {T.ui.levels[f.level] ?? f.level} · p {pTxt(f.p)} · {T.ui.adjusted} {pTxt(f.p_adjusted)} · η² {sig3(f.eta2)}
                  </span>
                </summary>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-[12.5px]">
                    <thead className="text-[#121417]/55">
                      <tr>
                        <th className="pb-1 pr-3 font-normal">{f.column}</th>
                        <th className="pb-1 pr-3 text-right font-normal">n</th>
                        <th className="pb-1 pr-3 text-right font-normal">{prob ? F.biasColProb : F.biasCol}</th>
                        <th className="pb-1 pr-3 text-right font-normal">{prob ? F.spreadColProb : F.spreadCol}</th>
                        {!prob && <th className="pb-1 text-right font-normal">{F.band}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {f.groups.map((g) => (
                        <tr key={g.label} className={`border-t border-[#121417]/10 ${g.label === f.top ? "font-medium" : ""}`}>
                          <td className="py-1.5 pr-3 font-mono">{g.label}</td>
                          <td className="py-1.5 pr-3 text-right font-mono">{fmt(g.n)}</td>
                          <td className="py-1.5 pr-3 text-right font-mono">{signedTxt(g.bias, rel, prob)}</td>
                          <td className="py-1.5 pr-3 text-right font-mono">{prob ? signedTxt(g.spread, rel, prob) : errTxt(g.spread, rel, prob)}</td>
                          {!prob && <td className="py-1.5 text-right font-mono">± {errTxt(g.band90 ?? NaN, rel, prob)}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button type="button" onClick={() => onFreeze(f)} className="mt-3 rounded-full px-3.5 py-1.5 text-[13px] ring-1 ring-[#121417]/25 hover:ring-[#121417]/60">
                  {F.freeze}
                </button>
              </details>
            </li>
          );
        })}
      </ul>
      {r.findings.list.length > 5 && (
        <button type="button" onClick={() => setAll(!all)} className="mt-3 text-[13px] text-[#121417]/70 underline">
          {all ? F.showFewer : F.showAll(r.findings.list.length)}
        </button>
      )}
      {r.findings.skipped.length > 0 && <p className="mt-3 text-[12px] text-[#121417]/50">{T.ui.notSearched} {r.findings.skipped.join(", ")}</p>}
    </section>
  );
}

/**
 * CORP reliability (1.3.0): the isotonic curve of the observed rate against the stated probability, the band where 90 %
 * of honest forecasters' curves fall (redrawn outcomes), and the diagonal. Hover shows the nearest point.
 */
function CurveChart({ pts }: { pts: NonNullable<Report["calibration"]["curve"]> }) {
  const T = useT();
  const [hover, setHover] = useState<number | null>(null);
  const W = 420;
  const H = 320;
  const L = 44;
  const R = 12;
  const Tp = 12;
  const B = 40;
  const x = (v: number) => L + v * (W - L - R);
  const y = (v: number) => Tp + (1 - v) * (H - Tp - B);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  // Step path: the isotonic curve is flat between its points.
  const step = pts.map((p, i) => (i ? `H${x(p.p)} V${y(p.fitted)}` : `M${x(p.p)} ${y(p.fitted)}`)).join(" ");
  const band = `${pts.map((p, i) => `${i ? "L" : "M"}${x(p.p)},${y(p.high)}`).join(" ")} ${[...pts].reverse().map((p) => `L${x(p.p)},${y(p.low)}`).join(" ")} Z`;
  const h = hover === null ? null : pts[hover];
  const onMove = (e: React.MouseEvent<SVGRectElement>) => {
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const v = (((e.clientX - box.left) / box.width) * W - L) / (W - L - R);
    let best = 0;
    pts.forEach((p, i) => (Math.abs(p.p - v) < Math.abs(pts[best].p - v) ? (best = i) : null));
    setHover(best);
  };
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[460px]" role="img" aria-label={T.ui.curveAria}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={INK} strokeOpacity={0.08} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill={INK} fillOpacity={0.55} fontFamily="monospace">
              {t}
            </text>
            <text x={x(t)} y={H - B + 16} textAnchor="middle" fontSize="11" fill={INK} fillOpacity={0.55} fontFamily="monospace">
              {t}
            </text>
          </g>
        ))}
        <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" fontSize="11.5" fill={INK} fillOpacity={0.65}>
          {T.ui.statedProb}
        </text>
        <text x={12} y={(Tp + H - B) / 2} textAnchor="middle" fontSize="11.5" fill={INK} fillOpacity={0.65} transform={`rotate(-90 12 ${(Tp + H - B) / 2})`}>
          {T.ui.observedRate}
        </text>
        <path d={band} fill={INK} fillOpacity={0.08} />
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke={INK} strokeOpacity={0.45} strokeDasharray="5 4" />
        <text x={x(0.97)} y={y(0.97) + 16} textAnchor="end" fontSize="11" fill={INK} fillOpacity={0.6}>
          {T.ui.honest}
        </text>
        <path d={step} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinejoin="round" />
        {h && <circle cx={x(h.p)} cy={y(h.fitted)} r={5} fill={ACCENT} stroke="#fff" strokeWidth={2} />}
        <rect x={L} y={Tp} width={W - L - R} height={H - Tp - B} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
      </svg>
      {h && (
        <div className="pointer-events-none absolute top-2 rounded-lg bg-[#121417] px-3 py-2 text-[12px] text-white shadow" style={{ left: `${Math.min(62, (x(h.p) / W) * 100 + 3)}%` }}>
          <div>
            {T.ui.stated} <span className="font-mono">{h.p.toFixed(3)}</span>
          </div>
          <div>
            {T.ui.observed} <span className="font-mono">{h.fitted.toFixed(2)}</span>
          </div>
          <div className="text-white/70">
            {T.ui.honestBand} {h.low.toFixed(2)}–{h.high.toFixed(2)}
          </div>
        </div>
      )}
    </div>
  );
}

function Calibration({ r, prob, rel }: { r: Report; prob: boolean; rel: boolean }) {
  const T = useT();
  const C = T.calibration;
  const c = r.calibration;
  return (
    <section aria-labelledby="dk-cal" className={card}>
      <h2 id="dk-cal" className={h2}>
        {C.title}
      </h2>
      {prob ? (
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,460px)_1fr]">
          {c.curve && (
            <figure>
              <CurveChart pts={c.curve} />
              <figcaption className="mt-2 max-w-[460px] text-[12.5px] text-[#121417]/65">{C.curve}</figcaption>
            </figure>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[340px] text-left text-[12.5px]">
              <caption className="pb-2 text-left text-[13.5px] text-[#121417]/80">{C.reliability}</caption>
              <thead className="text-[#121417]/55">
                <tr>
                  <th className="pb-1 pr-3 font-normal">{T.ui.binCols.bin}</th>
                  <th className="pb-1 pr-3 text-right font-normal">n</th>
                  <th className="pb-1 pr-3 text-right font-normal">{T.ui.binCols.stated}</th>
                  <th className="pb-1 text-right font-normal">{T.ui.binCols.observed}</th>
                </tr>
              </thead>
              <tbody>
                {c.reliability?.map((b) => (
                  <tr key={b.bin} className="border-t border-[#121417]/10">
                    <td className="py-1.5 pr-3 font-mono">{b.bin}</td>
                    <td className="py-1.5 pr-3 text-right font-mono">{fmt(b.n)}</td>
                    <td className="py-1.5 pr-3 text-right font-mono">{b.mean_p.toFixed(2)}</td>
                    <td className="py-1.5 text-right font-mono">
                      {b.observed.toFixed(2)} ({b.low.toFixed(2)}–{b.high.toFixed(2)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {c.honesty && (
              <div className="mt-4 text-[13.5px] text-[#121417]/80">
                <p>
                  {C.honesty} <strong className="font-medium">{c.honesty.reading === "consistent" ? T.ui.honYes : T.ui.honNo}</strong> {T.ui.honP(pTxt(c.honesty.p), fmt(c.honesty.redraws))}
                </p>
                <ul className="mt-1.5 space-y-0.5 text-[13px]">
                  <li>
                    {C.level}: {C.readings[c.honesty.level.reading]} (z {sig3(c.honesty.level.z)}, {T.ui.adjusted} p {pTxt(c.honesty.level.p_adjusted)})
                  </li>
                  <li>
                    {C.slope}: {C.readings[c.honesty.slope.reading]} (z {sig3(c.honesty.slope.z)}, {T.ui.adjusted} p {pTxt(c.honesty.slope.p_adjusted)})
                  </li>
                  <li>
                    {C.shape}: {C.readings[c.honesty.curve.reading]} ({T.ui.mcb(sig3(c.honesty.curve.mcb), sig3(r.accuracy.brier))}, {T.ui.adjusted} p {pTxt(c.honesty.curve.p_adjusted)})
                  </li>
                </ul>
              </div>
            )}
            {c.confident && c.confident.n > 0 && (
              <p className="mt-2 text-[13.5px] text-[#121417]/80">
                {C.confident}: {T.ui.confidentTxt(fmt(c.confident.wrong), fmt(c.confident.n), pct(c.confident.rate))}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="text-[14px]">{C.band}</h3>
            <p className="mt-1 text-[13px] text-[#121417]/65">{C.bandText(T.ui.bandLevels)}</p>
            <dl className="mt-3 grid grid-cols-3 gap-3">
              {c.band?.map((b) => (
                <div key={b.level} className="rounded-xl bg-[#121417]/[0.03] p-3">
                  <dt className="text-[12px] text-[#121417]/60">{pct(b.level, 0)}</dt>
                  <dd className="mt-1 font-mono text-[18px]">± {errTxt(b.half_width, rel, prob)}</dd>
                </div>
              ))}
            </dl>
            {c.band_new_setup && (
              <>
                <h3 className="mt-5 text-[14px]">{C.bandNew}</h3>
                <p className="mt-1 text-[13px] text-[#121417]/65">{C.bandNewText}</p>
                <dl className="mt-3 grid grid-cols-3 gap-3">
                  {c.band_new_setup.map((b) => (
                    <div key={b.level} className="rounded-xl bg-[#121417]/[0.03] p-3">
                      <dt className="text-[12px] text-[#121417]/60">{pct(b.level, 0)}</dt>
                      <dd className={`mt-1 font-mono ${b.half_width === null ? "text-[12.5px] text-[#121417]/55" : "text-[18px]"}`}>{b.half_width === null ? C.bandNewNone : `± ${errTxt(b.half_width, rel, prob)}`}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>
          <div>
            <h3 className="text-[14px]">{C.stated}</h3>
            {c.stated ? (
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#121417]/80">
                {T.ui.statedTxt(fmt(c.stated.inside), fmt(c.stated.n), pct(c.stated.coverage), pct(c.stated.level, 0), pTxt(c.stated.p))}{" "}
                <strong className="font-medium">{c.stated.reading === "consistent" || c.stated.reading === "overconfident" ? T.ui.width[c.stated.reading] : T.ui.width.underconfident}</strong>.
              </p>
            ) : (
              <p className="mt-2 text-[13px] text-[#121417]/60">{T.ui.chooseInterval}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Baselines({ r, prob, rel }: { r: Report; prob: boolean; rel: boolean }) {
  const T = useT();
  if (!r.baselines.length) return null;
  return (
    <section aria-labelledby="dk-base" className={card}>
      <h2 id="dk-base" className={h2}>
        {T.baselines.title}
      </h2>
      <p className="mt-3 text-[13.5px] text-[#121417]/70">{T.baselines.text}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-[12.5px]">
          <thead className="text-[#121417]/55">
            <tr>
              <th className="pb-1 pr-3 font-normal">{T.ui.baseCols.name}</th>
              <th className="pb-1 pr-3 text-right font-normal">{T.ui.baseCols.rows}</th>
              <th className="pb-1 pr-3 text-right font-normal">{prob ? T.ui.baseCols.modelBrier : T.ui.baseCols.modelMiss}</th>
              <th className="pb-1 pr-3 text-right font-normal">{T.ui.baseCols.base}</th>
              <th className="pb-1 pr-3 font-normal">{T.ui.baseCols.model}</th>
              <th className="pb-1 text-right font-normal">{T.ui.baseCols.units}</th>
            </tr>
          </thead>
          <tbody>
            {r.baselines.map((b) => (
              <tr key={b.name} className="border-t border-[#121417]/10">
                <td className="py-1.5 pr-3">{T.ui.baselines[b.name] ?? b.name}</td>
                <td className="py-1.5 pr-3 text-right font-mono">{fmt(b.rows)}</td>
                <td className="py-1.5 pr-3 text-right font-mono">{errTxt(b.model, rel, prob)}</td>
                <td className="py-1.5 pr-3 text-right font-mono">{errTxt(b.baseline, rel, prob)}</td>
                <td className="py-1.5 pr-3">
                  {(b.model_better ? GOOD : BAD).icon} {b.model_better ? T.ui.better : T.ui.worse}
                </td>
                <td className="py-1.5 text-right font-mono">{b.units_compared && r.data.units ? `${b.units_model_better} / ${b.units_compared} (p ${pTxt(b.p_sign)})` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MarkRow({ m, set, remove, metrics, cols }: { m: MarkDraft; set: (m: MarkDraft) => void; remove: () => void; metrics: Record<string, string>; cols: string[] }) {
  const T = useT();
  const F = T.freeze;
  return (
    <div className="rounded-xl bg-[#121417]/[0.03] p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_4rem_6rem] gap-2">
        <select aria-label={F.metric} value={m.metric} onChange={(ev) => set({ ...m, metric: ev.target.value })} className={`${field} mt-0 px-2 text-[13px]`} title={metrics[m.metric]}>
          {Object.keys(metrics).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <select aria-label={T.ui.comparison} value={m.op} onChange={(ev) => set({ ...m, op: ev.target.value as MarkDraft["op"] })} className={`${field} mt-0 px-2 font-mono text-[13px]`}>
          <option value="<=">≤</option>
          <option value=">=">≥</option>
        </select>
        <input aria-label={F.value} inputMode="decimal" value={m.value} onChange={(ev) => set({ ...m, value: ev.target.value })} className={`${field} mt-0 px-2 font-mono text-[13px]`} />
      </div>
      <p className="mt-1.5 text-[12px] leading-snug text-[#121417]/55">{metrics[m.metric]}</p>
      {m.metric === "finding_p" && (
        <div className="mt-2 grid grid-cols-3 gap-2">
          <select aria-label={F.column} value={m.column} onChange={(ev) => set({ ...m, column: ev.target.value })} className={`${field} mt-0 px-2 text-[13px]`}>
            {cols.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select aria-label={F.kind} value={m.kind} onChange={(ev) => set({ ...m, kind: ev.target.value as MarkDraft["kind"] })} className={`${field} mt-0 px-2 text-[13px]`}>
            <option value="bias">{T.ui.kinds.bias}</option>
            <option value="spread">{T.ui.kinds.spread}</option>
          </select>
          <input aria-label={F.group} placeholder={F.group} value={m.group} onChange={(ev) => set({ ...m, group: ev.target.value })} className={`${field} mt-0 px-2 text-[13px]`} />
        </div>
      )}
      <button type="button" onClick={remove} className="mt-2 text-[12px] text-[#121417]/60 underline">
        {F.remove}
      </button>
    </div>
  );
}

function FreezeCard({ refEl, r, prob, cols, state, setState }: { refEl: React.RefObject<HTMLElement | null>; r: Report; prob: boolean; cols: string[]; state: { title: string; hypothesis: string; data: string; marks: MarkDraft[] }; setState: (s: { title: string; hypothesis: string; data: string; marks: MarkDraft[] }) => void }) {
  const T = useT();
  const F = T.freeze;
  const metrics = Object.fromEntries(Object.entries(METRICS[prob ? "probability" : "value"]).map(([k, v]) => [k, T.engine.metrics[k] ?? v]));
  const [publish, setPublish] = useState(false);
  const [out, setOut] = useState<{ sending?: boolean; error?: string; sha?: string; at?: string | null; lock?: Lock }>({});
  const defaultMark = (): MarkDraft =>
    prob
      ? { metric: "brier", op: "<=", value: String(Number(r.accuracy.brier.toPrecision(2))), column: cols[0] ?? "", kind: "bias", group: "" }
      : { metric: "median_abs_error", op: "<=", value: String(Number(r.accuracy.median_abs_error.toPrecision(2))), column: cols[0] ?? "", kind: "bias", group: "" };
  const marks = state.marks.length ? state.marks : [defaultMark()];
  const setMarks = (ms: MarkDraft[]) => setState({ ...state, marks: ms });
  return (
    <section ref={refEl} id="freeze" aria-labelledby="dk-freeze" className={`${card} scroll-mt-24`}>
      <h2 id="dk-freeze" className={h2}>
        {F.title}
      </h2>
      <p className="mt-3 text-[14px] leading-relaxed text-[#121417]/75">{F.text}</p>
      {out.sha ? (
        <div className="mt-5 space-y-3">
          <p className="text-[15px]">
            {GOOD.icon} {F.receipt}
          </p>
          <p className="break-all rounded-lg bg-[#121417] p-3 font-mono text-[12.5px] text-white select-all">{out.sha}</p>
          <p className="text-[13.5px] text-[#121417]/75">{out.at ? `${F.registered} ${new Date(out.at).toUTCString()}` : F.local}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => out.lock && download(`dk-lock-${out.sha!.slice(0, 12)}.json`, JSON.stringify(out.lock, null, 2) + "\n")} className="rounded-full bg-[#121417] px-4 py-2 text-[13.5px] text-white">
              {F.download}
            </button>
            {out.at && (
              <a href={`/api/v1/dk/lock/${out.sha}`} className="rounded-full px-4 py-2 text-[13.5px] ring-1 ring-[#121417]/25">
                {F.check}
              </a>
            )}
            <button type="button" onClick={() => setOut({})} className="rounded-full px-4 py-2 text-[13.5px] ring-1 ring-[#121417]/25">
              {T.ui.again}
            </button>
          </div>
        </div>
      ) : (
        <form
          className="mt-5 space-y-3"
          onSubmit={async (ev) => {
            ev.preventDefault();
            const lockIn: Lock = { dk_lock: 1, title: state.title.trim(), hypothesis: state.hypothesis.trim(), data: state.data.trim(), marks: marks.map(markOf), frozen_at: new Date().toISOString() };
            const pl = parseLock(lockIn);
            if (!pl.ok) return setOut({ error: pl.errors.join("; ") });
            const sha = await sha256(canonical(pl.lock));
            setOut({ sending: true });
            try {
              const res = await fetch("/api/v1/dk/lock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sha256: sha, ...(publish ? { title: pl.lock.title, lock: pl.lock } : {}) }) });
              const body = (await res.json().catch(() => ({}))) as { ok?: boolean; registered_at?: string; error?: string };
              if (body.ok) setOut({ sha, at: body.registered_at ?? null, lock: pl.lock });
              else if (body.error === "not_configured") setOut({ sha, at: null, lock: pl.lock });
              else setOut({ error: F.errors[body.error ?? ""] ?? F.errors.generic });
            } catch {
              setOut({ sha, at: null, lock: pl.lock });
            }
          }}
        >
          <label className="block text-[13.5px]">
            {F.name}
            <input required maxLength={200} value={state.title} onChange={(ev) => setState({ ...state, title: ev.target.value })} className={field} />
          </label>
          <label className="block text-[13.5px]">
            {F.hypothesis}
            <textarea maxLength={4000} rows={3} value={state.hypothesis} onChange={(ev) => setState({ ...state, hypothesis: ev.target.value })} className={field} />
          </label>
          <label className="block text-[13.5px]">
            {F.data}
            <input maxLength={2000} value={state.data} onChange={(ev) => setState({ ...state, data: ev.target.value })} className={field} />
          </label>
          <fieldset>
            <legend className="text-[13.5px]">{F.marks}</legend>
            <div className="mt-2 space-y-2">
              {marks.map((m, i) => (
                <MarkRow key={i} m={m} metrics={metrics} cols={cols} set={(x) => setMarks(marks.map((y, j) => (j === i ? x : y)))} remove={() => setMarks(marks.filter((_, j) => j !== i))} />
              ))}
            </div>
            <button type="button" onClick={() => setMarks([...marks, defaultMark()])} disabled={marks.length >= 12} className="mt-2 rounded-full px-3 py-1.5 text-[13px] ring-1 ring-[#121417]/25">
              {F.add}
            </button>
          </fieldset>
          <label className="flex items-start gap-2 text-[13px] text-[#121417]/75">
            <input type="checkbox" checked={publish} onChange={(ev) => setPublish(ev.target.checked)} className="mt-0.5" />
            {F.publish}
          </label>
          <button type="submit" disabled={out.sending} className="rounded-full bg-[#121417] px-5 py-2.5 text-[14px] text-white disabled:opacity-50">
            {out.sending ? F.sending : F.submit}
          </button>
          {out.error && <p className="text-[13px] text-[#a12a2b]">{out.error}</p>}
        </form>
      )}
    </section>
  );
}

function TestCard({ onLock }: { onLock: (a: Active) => void }) {
  const T = useT();
  const X = T.test;
  const [error, setError] = useState<string | null>(null);
  return (
    <section aria-labelledby="dk-test" className={card}>
      <h2 id="dk-test" className={h2}>
        {X.title}
      </h2>
      <p className="mt-3 text-[14px] leading-relaxed text-[#121417]/75">{X.text}</p>
      <label className="mt-5 inline-block cursor-pointer rounded-full px-5 py-2.5 text-[14px] ring-1 ring-[#121417]/25">
        {X.open}
        <input
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={async (ev) => {
            const f = ev.target.files?.[0];
            ev.target.value = "";
            if (!f) return;
            try {
              const pl = parseLock(JSON.parse(await f.text()));
              if (!pl.ok) return setError(pl.errors.join("; "));
              setError(null);
              const sha = await sha256(canonical(pl.lock));
              onLock({ lock: pl.lock, sha, registered: undefined });
              const res = await fetch(`/api/v1/dk/lock/${sha}`).catch(() => null);
              const body = res ? ((await res.json().catch(() => ({}))) as { ok?: boolean; registered_at?: string }) : {};
              onLock({ lock: pl.lock, sha, registered: body.ok ? body.registered_at ?? null : null });
            } catch {
              setError(T.ui.notLock);
            }
          }}
        />
      </label>
      {error && <p className="mt-3 text-[13px] text-[#a12a2b]">{error}</p>}
    </section>
  );
}

function LockResult({ r, active, onClear }: { r: Report; active: Active; onClear: () => void }) {
  const T = useT();
  const X = T.test;
  const pass = r.marks.length > 0 && r.marks.every((m) => m.holds === true);
  return (
    <section aria-labelledby="dk-lockres" className={`${card} ring-2 ${pass ? "ring-[#0aac23]/50" : "ring-[#dc3c3d]/50"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="dk-lockres" className={h2}>
          {active.lock.title || T.ui.lock}
        </h2>
        <button type="button" onClick={onClear} className="text-[12.5px] text-[#121417]/60 underline">
          {X.clear}
        </button>
      </div>
      <p className="mt-3 text-[15px]">
        {(pass ? GOOD : BAD).icon} {pass ? X.pass : X.fail}
      </p>
      {active.lock.hypothesis && <p className="mt-2 text-[14px] text-[#121417]/75">{active.lock.hypothesis}</p>}
      <p className="mt-2 break-all font-mono text-[12px] text-[#121417]/60">
        {active.sha} · {X.frozen} {active.lock.frozen_at}
        {active.registered === undefined ? "" : active.registered ? T.ui.registeredAt(new Date(active.registered).toUTCString()) : ` · ${X.notRegistered}`}
      </p>
      <ul className="mt-4 space-y-1.5 text-[13.5px]">
        {r.marks.map((m, i) => (
          <li key={i} className="flex flex-wrap items-baseline gap-2">
            <span aria-hidden className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] text-white" style={{ background: m.holds === null ? "#9aa0a6" : m.holds ? GOOD.color : BAD.color }}>
              {m.holds === null ? "–" : m.holds ? GOOD.icon : BAD.icon}
            </span>
            <span className="font-mono">
              {m.metric}
              {m.column ? ` (${m.column}, ${m.kind}${m.group ? `, ${m.group}` : ""})` : ""} {m.op === "<=" ? "≤" : "≥"} {m.value}
            </span>
            <span className="text-[#121417]/65">
              {T.ui.actual} {m.actual === null ? "—" : sig3(m.actual)} · {m.holds === null ? X.na : m.holds ? X.held : X.failed}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Evidence({ result, source }: { result: Result; source: Source }) {
  const T = useT();
  const E = T.evidence;
  return (
    <section aria-labelledby="dk-ev" className={card}>
      <h2 id="dk-ev" className={h2}>
        {E.title}
      </h2>
      <p className="mt-3 text-[13.5px] text-[#121417]/70">{E.text}</p>
      <p className="mt-3 break-all rounded-lg bg-[#121417]/[0.04] p-3 font-mono text-[12.5px] select-all">{result.sha}</p>
      <button
        type="button"
        onClick={() =>
          download(
            `dk-report-${result.sha.slice(0, 12)}.json`,
            JSON.stringify(
              { evidence_format: "ittsui-dk/1", dk: DK, evidence_sha256: result.sha, hash_of: "SHA-256 of the canonical JSON of `report` (sorted keys, numbers to 10 significant digits)", data: source.id === "own" ? T.ui.yourFile : source.name, report: result.report, created_at: new Date().toISOString() },
              null,
              2,
            ) + "\n",
          )
        }
        className="mt-3 rounded-full bg-[#121417] px-4 py-2 text-[13.5px] text-white"
      >
        {E.download}
      </button>
    </section>
  );
}

function ApiCard({ draft }: { draft: Draft }) {
  const T = useT();
  const A = T.api;
  const body = JSON.stringify({ csv: "<your CSV, header row first>", config: fromDraft(draft) });
  return (
    <section id="api" aria-labelledby="dk-api" className={`${card} scroll-mt-24`}>
      <h2 id="dk-api" className={h2}>
        {A.title}
      </h2>
      <p className="mt-3 text-[13.5px] text-[#121417]/70">
        {A.text}{" "}
        <a href={A.keyLink} className="underline">
          {A.keyText}
        </a>
        {T.ui.schema} <a href="/api/v1/dk" className="font-mono underline">/api/v1/dk</a>
      </p>
      <pre className="mt-3 overflow-x-auto rounded-lg bg-[#121417] p-4 font-mono text-[12px] leading-relaxed text-white">
        {`curl -s ${API} \\\n  -H "Content-Type: application/json" \\\n  -d '${body}'`}
      </pre>
      <p className="mt-3 text-[13px] text-[#121417]/65">
        {T.ui.addLock[0]} <span className="font-mono">&quot;lock&quot;</span> {T.ui.addLock[1]}
      </p>
    </section>
  );
}
