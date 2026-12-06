"use client";

import { useEffect, useMemo, useState } from "react";
import { EVIDENCE, REVIEWED, type Evidence } from "@/content/capability-sources";
import { CHECK, TRADES, type Capability, type Status, type Task } from "@/content/human-check";
import { ArrowIcon, CheckIcon } from "./Icons";

const EV = {
  en: { source: "Source", our: "Our reading: no direct source found", conf: { high: "high confidence", medium: "medium confidence", low: "low confidence" }, part: "supports the note in part", reviewed: "Sources checked" },
  ja: { source: "出典", our: "当社の判断（直接の出典なし）", conf: { high: "確度 高", medium: "確度 中", low: "確度 低" }, part: "記述の一部を裏付け", reviewed: "出典の確認日" },
};

/** The evidence under one task (6 Dec 2026): the source behind a click, or "our reading" when there is none. */
function Proof({ ev, lang }: { ev: Evidence | null | undefined; lang: "en" | "ja" }) {
  const E = EV[lang];
  if (!ev) return <span className="mt-0.5 block text-[12.5px] italic text-mute">{E.our}</span>;
  return (
    <details className="mt-0.5 text-[12.5px] text-mute">
      <summary className="cursor-pointer select-none hover:text-navy">
        {E.source} · {E.conf[ev.conf]}
        {ev.part ? ` · ${E.part}` : ""}
      </summary>
      <span className="mt-1 block border-l-2 border-line pl-3 text-ink/75">“{ev.quote}”</span>
      <a href={ev.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block pl-3 font-semibold text-navy underline underline-offset-2">
        {ev.title} ↗
      </a>
    </details>
  );
}

const WEIGHT: Record<Status, number> = { human: 1, assisted: 0.5, machine: 0 };
const ORDER: Status[] = ["human", "assisted", "machine"];
const CAPS: Capability[] = ["judgment", "responsibility", "repair", "teaching", "trust"];
const BADGE: Record<Status, string> = {
  human: "bg-navy text-white",
  assisted: "bg-amber/25 text-navy ring-1 ring-amber/60",
  machine: "bg-mist text-mute ring-1 ring-line",
};

/**
 * The Human Capability Check (30 Nov 2026). Everything runs here in the browser: the choices live in the address
 * (?t=trade&c=US&x=unticked,tasks) so a result can be shared, and nothing is sent anywhere. The result shows only
 * once the address is read, so a shared link never flashes the default result first.
 */
export function HumanCheck({ lang }: { lang: "en" | "ja" }) {
  const L = CHECK[lang];
  const [tradeId, setTradeId] = useState(TRADES[0].id);
  const [country, setCountry] = useState<"US" | "JP">(lang === "ja" ? "JP" : "US");
  const [off, setOff] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);

  // Read a shared result from the address once, then keep the address in step with the choices.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const t = p.get("t");
    if (t && TRADES.some((x) => x.id === t)) setTradeId(t);
    const c = p.get("c");
    if (c === "US" || c === "JP") setCountry(c);
    const x = p.get("x");
    if (x) setOff(new Set(x.split(",").filter(Boolean)));
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams({ t: tradeId, c: country });
    if (off.size) p.set("x", [...off].join(","));
    window.history.replaceState(null, "", `${window.location.pathname}?${p.toString()}`);
    setCopied(false);
  }, [ready, tradeId, country, off]);

  const trade = TRADES.find((x) => x.id === tradeId) ?? TRADES[0];
  const chosen = useMemo(() => trade.tasks.filter((task) => !off.has(task.id)), [trade, off]);
  const score = chosen.length ? Math.round((chosen.reduce((sum, task) => sum + WEIGHT[task.status], 0) / chosen.length) * 100) : null;
  const strongest = useMemo(() => {
    const tally = new Map<Capability, number>();
    for (const task of chosen) if (task.status !== "machine") tally.set(task.cap, (tally.get(task.cap) ?? 0) + WEIGHT[task.status]);
    let best: Capability | null = null;
    for (const cap of CAPS) if ((tally.get(cap) ?? 0) > (best ? (tally.get(best) ?? 0) : 0)) best = cap;
    return best;
  }, [chosen]);
  const name = (task: Task) => (lang === "ja" ? task.ja : task.en);
  const note = (task: Task) => (lang === "ja" ? task.noteJa : task.noteEn);
  const next = country === "JP" ? trade.nextJp : trade.nextUs;

  const pickTrade = (id: string) => {
    setTradeId(id);
    setOff(new Set());
  };
  const toggle = (id: string) =>
    setOff((prev) => {
      const nextSet = new Set(prev);
      if (nextSet.has(id)) nextSet.delete(id);
      else nextSet.add(id);
      return nextSet;
    });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
      <div className="space-y-8">
        <fieldset>
          <legend className="text-[13px] font-bold uppercase tracking-[0.14em] text-orange">{L.step1}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {TRADES.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={x.id === tradeId}
                onClick={() => pickTrade(x.id)}
                className={`rounded-full px-4 py-2 text-[14.5px] font-semibold transition ${x.id === tradeId ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-navy/20 hover:ring-navy"}`}
              >
                {lang === "ja" ? x.ja : x.en}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[13px] font-bold uppercase tracking-[0.14em] text-orange">{L.step2}</legend>
          <div className="mt-3 flex gap-2">
            {(["US", "JP"] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={c === country}
                onClick={() => setCountry(c)}
                className={`rounded-full px-4 py-2 text-[14.5px] font-semibold transition ${c === country ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-navy/20 hover:ring-navy"}`}
              >
                {L.countries[c]}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[13px] font-bold uppercase tracking-[0.14em] text-orange">{L.step3}</legend>
          <ul className="mt-3 space-y-2">
            {trade.tasks.map((task) => {
              const on = !off.has(task.id);
              return (
                <li key={task.id}>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-xl bg-white px-4 py-3 ring-1 transition ${on ? "ring-navy/25" : "opacity-60 ring-line"}`}>
                    <input type="checkbox" checked={on} onChange={() => toggle(task.id)} className="mt-1 size-4 shrink-0 accent-navy" />
                    <span className="flex-1">
                      <span className="block text-[15.5px] font-semibold text-navy">{name(task)}</span>
                      <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-bold ${BADGE[task.status]}`}>{L.status[task.status]}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      </div>

      <section aria-labelledby="result-title" className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl bg-navy p-6 text-white shadow-[0_40px_80px_-40px_rgb(10_27_51/0.9)] sm:p-8">
          <h2 id="result-title" className="text-[13px] font-bold uppercase tracking-[0.14em] text-amber">
            {L.resultLabel} · {lang === "ja" ? trade.ja : trade.en}
          </h2>
          <div aria-live="polite">
            {!ready ? (
              <p className="mt-4 h-[72px]" />
            ) : score === null ? (
              <p className="mt-4 text-[16px] text-white/80">{L.none}</p>
            ) : (
              <>
                <p className="mt-3 flex items-baseline gap-3">
                  <span className="font-display text-[64px] leading-none text-amber">{score}%</span>
                  <span className="text-[15.5px] leading-snug text-white/85">{L.shareOf}</span>
                </p>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
                  <div className="h-full rounded-full bg-amber transition-[width]" style={{ width: `${score}%` }} />
                </div>
              </>
            )}
          </div>
          {ready && strongest && (
            <p className="mt-5 text-[15px]">
              <span className="text-white/70">{L.strongest}: </span>
              <b className="text-amber">{L.caps[strongest]}</b>
            </p>
          )}
        </div>

        {ready && score !== null && (
          <div className="mt-4 space-y-3">
            {ORDER.map((status) => {
              const group = chosen.filter((task) => task.status === status);
              if (!group.length) return null;
              return (
                <div key={status} className="rounded-2xl bg-white p-5 ring-1 ring-navy/10">
                  <p className="flex items-center justify-between gap-3">
                    <span className={`rounded-full px-3 py-1 text-[12.5px] font-bold ${BADGE[status]}`}>{L.status[status]}</span>
                    <span className="text-[13px] font-semibold text-mute">{group.length}</span>
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {group.map((task) => (
                      <li key={task.id} className="text-[14.5px] leading-relaxed">
                        <b className="text-navy">{name(task)}</b>
                        {status !== "machine" && <span className="ml-2 text-[12.5px] font-semibold text-orange">{L.caps[task.cap]}</span>}
                        <span className="block text-ink/75">{note(task)}</span>
                        <Proof ev={EVIDENCE[`${trade.id}.${task.id}`]} lang={lang} />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            <div className="rounded-2xl bg-sky p-5 ring-1 ring-navy/10">
              <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-navy">{L.next}</p>
              <ul className="mt-3 space-y-1.5">
                {next.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[15px] leading-relaxed text-navy">
                    <span className="mt-1 grid size-4 shrink-0 place-items-center rounded-full bg-white">
                      <CheckIcon className="size-2.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy/10">
              <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-navy">{L.work}</p>
              <ul className="mt-3 space-y-2">
                {[...L.paths[country], L.employers].map((path) => (
                  <li key={path.href + path.text}>
                    <a href={path.href} className="group flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-navy ring-1 ring-navy/15 transition hover:ring-navy">
                      <span>{path.text}</span>
                      <ArrowIcon className="mt-1 size-4 shrink-0 transition group-hover:translate-x-0.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={copy} className="rounded-md bg-orange px-5 py-3 text-[15px] font-semibold text-white hover:bg-orange-deep">
                {copied ? L.copied : L.share}
              </button>
            </div>
            <p className="text-[13px] leading-relaxed text-mute">
              {L.method} {EV[lang].reviewed}: {REVIEWED}.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
