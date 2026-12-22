"use client";

import { useEffect, useMemo, useState } from "react";
import type { Kind, Obj, Ontology, Status } from "@/content/ontology";
import { pathFor, type Locale } from "@/lib/site";

const UI = {
  en: {
    search: "Search the record",
    matches: (n: number) => `${n} match${n === 1 ? "" : "es"}`,
    facets: { all: "All tests", met: "All marks met", partial: "Some failed", failed: "Failed", next: "Next or not run" },
    columns: ["Questions", "Tests", "Instruments", "Data and prior work"],
    pick: "Pick a test to see its data and prior work here.",
    lock: "Lock (SHA-256), frozen before the run",
    fileHash: "Published SHA-256",
    copy: "Copy",
    copied: "Copied",
    open: "Open",
    download: "Download",
    check: "Check this file's hash",
    checkAll: "Check every data file of this test",
    checking: "Checking…",
    same: "Same hash: this is the file that was published.",
    differs: "Different hash.",
    failed: "Could not fetch the file.",
    sameAll: (n: number) => (n === 1 ? "Same hash as published." : `All ${n} files: same hash as published.`),
    differsAll: (k: number, n: number) => `${k} of ${n} files differ.`,
  },
  ja: {
    search: "記録を検索",
    matches: (n: number) => `${n}件`,
    facets: { all: "すべての試験", met: "全基準を達成", partial: "一部不合格", failed: "不合格", next: "次・未実施" },
    columns: ["問い", "試験", "道具", "データと先行研究"],
    pick: "試験を選ぶと、そのデータと先行研究がここに表示されます。",
    lock: "ロック（SHA-256）、実行前に固定",
    fileHash: "公開したSHA-256",
    copy: "コピー",
    copied: "コピーしました",
    open: "開く",
    download: "ダウンロード",
    check: "このファイルのハッシュ値を確かめる",
    checkAll: "この試験のデータをすべて確かめる",
    checking: "確認中…",
    same: "同じハッシュ値：公開したファイルそのものです。",
    differs: "ハッシュ値が異なります。",
    failed: "ファイルを取得できませんでした。",
    sameAll: (n: number) => `${n}個すべて、公開したハッシュ値と同じです。`,
    differsAll: (k: number, n: number) => `${n}個中${k}個が異なります。`,
  },
};

type Facet = keyof (typeof UI)["en"]["facets"];
const facetOf = (s?: Status): Facet | null => (s === "met" ? "met" : s === "partial" ? "partial" : s === "failed" ? "failed" : s === "next" || s === "notrun" ? "next" : null);
const TONE: Record<Status, string> = { met: "#1e6b3a", partial: "#b07a12", failed: "#9b2c17", next: "#c8461b", notrun: "#8a8f98", open: "#121417" };
const KIND_DOT: Record<Kind, string> = { question: "#121417", test: "#c8461b", instrument: "#3d5a80", data: "#8a8f98", work: "#b07a12" };

// Graph geometry: x in a 1000-wide space (percent of the width), y in pixels.
const COL = { question: [0, 190], test: [250, 470], instrument: [540, 700], leaf: [770, 1000] } as const;
const H = { question: 70, test: 44, instrument: 56, leaf: 46 };
const PITCH = { test: 52, instrument: 66, leaf: 54 };
const TEST_ORDER: [string, string[]][] = [
  ["q-learn", ["l1", "l2", "l3", "l4", "l5"]],
  ["q-robot", ["day0", "r1", "r2", "t1", "t2", "arm", "hw"]],
  ["q-contact", ["v1"]],
  ["q-dk", ["dk1", "dk2", "dk3", "dk4"]],
  ["q-task", ["task"]],
];

async function sha256(url: string): Promise<string> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  const buf = await crypto.subtle.digest("SHA-256", await res.arrayBuffer());
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * The record explorer (/explore, 15 Dec 2026): questions, tests, instruments, data and prior work as linked objects.
 * Click an object to see its properties and links; check any published file's SHA-256 in the browser.
 */
export function Explorer({ data, lang, initial = "l4" }: { data: Ontology; lang: Locale; initial?: string }) {
  const U = UI[lang === "ja" ? "ja" : "en"];
  const { objs, links, ui } = data;
  const byId = useMemo(() => new Map(objs.map((o) => [o.id, o])), [objs]);
  const [sel, setSel] = useState(initial);
  const [q, setQ] = useState("");
  const [facet, setFacet] = useState<Facet>("all");
  const [copied, setCopied] = useState(false);
  const [check, setCheck] = useState<{ id: string; text: string; ok: boolean | null } | null>(null);
  const s = byId.get(sel)!;

  // /explore?o=l4 opens that object (links from the home page's lineages).
  useEffect(() => {
    const o = new URLSearchParams(window.location.search).get("o");
    if (o && byId.has(o)) setSel(o);
  }, [byId]);

  // Layout
  const pos = useMemo(() => {
    const p = new Map<string, { x0: number; x1: number; y: number; h: number }>();
    let y = 0;
    for (const [qid, ts] of TEST_ORDER) {
      const top = y;
      for (const t of ts) {
        p.set(t, { x0: COL.test[0], x1: COL.test[1], y, h: H.test });
        y += PITCH.test;
      }
      const qy = (top + y - PITCH.test + H.test) / 2 - H.question / 2;
      p.set(qid, { x0: COL.question[0], x1: COL.question[1], y: Math.max(0, qy), h: H.question });
      y += 22;
    }
    const height = y;
    const ins = objs.filter((o) => o.kind === "instrument").map((o) => {
      const ys = links.filter((l) => l.to === o.id).map((l) => p.get(l.from)?.y).filter((v): v is number => v !== undefined);
      return { id: o.id, y: ys.reduce((a, b) => a + b, 0) / ys.length };
    });
    ins.sort((a, b) => a.y - b.y);
    let last = -Infinity;
    for (const i of ins) {
      const yy = Math.max(i.y, last + PITCH.instrument);
      p.set(i.id, { x0: COL.instrument[0], x1: COL.instrument[1], y: yy, h: H.instrument });
      last = yy;
    }
    return { p, height: Math.max(height, last + H.instrument) };
  }, [objs, links]);

  // Leaves: the selected test's data and prior work, or the selected leaf itself.
  const focusTest = s.kind === "test" ? s.id : s.kind === "data" || s.kind === "work" ? links.find((l) => l.to === s.id)?.from ?? null : null;
  const leaves = useMemo(() => {
    if (s.kind === "test") return links.filter((l) => l.from === s.id && (l.rel === "data" || l.rel === "builds")).map((l) => l.to);
    if (s.kind === "data" || s.kind === "work") return [s.id];
    return [];
  }, [s, links]);
  const layout = useMemo(() => {
    const p = new Map(pos.p);
    const anchor = focusTest ? p.get(focusTest)!.y : 0;
    const start = Math.max(0, Math.min(pos.height - leaves.length * PITCH.leaf, anchor - (leaves.length * PITCH.leaf) / 2 + H.test / 2));
    leaves.forEach((id, i) => p.set(id, { x0: COL.leaf[0], x1: COL.leaf[1], y: start + i * PITCH.leaf, h: H.leaf }));
    return p;
  }, [pos, leaves, focusTest]);

  const near = useMemo(() => {
    const n = new Set([sel]);
    for (const l of links) {
      if (l.from === sel) n.add(l.to);
      if (l.to === sel) n.add(l.from);
    }
    return n;
  }, [sel, links]);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return objs.filter((o) => `${o.title} ${o.text ?? ""} ${o.sub}`.toLowerCase().includes(t)).slice(0, 8);
  }, [q, objs]);
  const dim = (o: Obj) => {
    if (facet !== "all" && o.kind === "test" && facetOf(o.status) !== facet) return true;
    return !near.has(o.id) && o.kind !== "question";
  };

  const choose = (id: string) => {
    setSel(id);
    setCheck(null);
    setCopied(false);
  };
  const verify = async (o: Obj) => {
    setCheck({ id: o.id, text: U.checking, ok: null });
    try {
      const h = await sha256(o.file!);
      setCheck({ id: o.id, text: h === o.hash ? U.same : U.differs, ok: h === o.hash });
    } catch {
      setCheck({ id: o.id, text: U.failed, ok: false });
    }
  };
  const verifyAll = async (t: Obj) => {
    const files = links.filter((l) => l.from === t.id && l.rel === "data").map((l) => byId.get(l.to)!);
    setCheck({ id: t.id, text: U.checking, ok: null });
    try {
      const bad = (await Promise.all(files.map(async (f) => (await sha256(f.file!)) !== f.hash))).filter(Boolean).length;
      setCheck({ id: t.id, text: bad ? U.differsAll(bad, files.length) : U.sameAll(files.length), ok: bad === 0 });
    } catch {
      setCheck({ id: t.id, text: U.failed, ok: false });
    }
  };

  const shown = new Set([...pos.p.keys(), ...leaves]);
  const edges = links.filter((l) => shown.has(l.from) && shown.has(l.to));
  const rels = [
    ...links.filter((l) => l.from === sel).map((l) => ({ label: ui.rels[l.rel], id: l.to })),
    ...links.filter((l) => l.to === sel).map((l) => ({ label: ui.relsIn[l.rel], id: l.from })),
  ];
  const groups = [...new Set(rels.map((r) => r.label))].map((label) => ({ label, ids: rels.filter((r) => r.label === label).map((r) => r.id) }));

  const node = (o: Obj) => {
    const g = layout.get(o.id)!;
    const active = o.id === sel;
    const tone = o.status ? TONE[o.status] : KIND_DOT[o.kind];
    const met = o.dots ? o.dots.filter(Boolean).length : null;
    return (
      <button
        key={o.id}
        type="button"
        onClick={() => choose(o.id)}
        aria-pressed={active}
        style={{ left: `${g.x0 / 10}%`, width: `${(g.x1 - g.x0) / 10}%`, top: g.y, height: g.h }}
        className={`absolute flex items-center gap-2 overflow-hidden rounded-lg px-2.5 text-left transition ${active ? "z-10 bg-[#121417] text-white shadow-lg" : "bg-white ring-1 ring-[#121417]/12 hover:ring-[#121417]/40"} ${dim(o) && !active ? "opacity-30" : ""} ${hits.some((h) => h.id === o.id) ? "outline outline-2 outline-offset-2 outline-[#c8461b]" : ""}`}
      >
        <span className="h-[70%] w-[3px] shrink-0 rounded-full" style={{ background: active && o.kind === "question" ? "#ff7a45" : tone }} />
        <span className="min-w-0 flex-1">
          {o.kind === "test" ? (
            <>
              <span className="flex items-baseline gap-2 font-mono text-[11.5px]">
                <span className="font-semibold">{o.sub}</span>
                {met !== null && (
                  <span style={{ color: active ? "#fff" : tone }}>
                    {met}/{o.dots!.length}
                  </span>
                )}
              </span>
              <span className={`block truncate text-[12px] ${active ? "text-white/75" : "text-[#121417]/65"}`}>{o.title.replace(/^[^·]+· /, "")}</span>
            </>
          ) : (
            <span title={o.title} className={`leading-snug ${o.kind === "question" ? "line-clamp-3 font-display text-[14px]" : o.kind === "data" || o.kind === "work" ? "line-clamp-2 text-[11.5px]" : "line-clamp-3 text-[12px]"}`}>{o.title}</span>
          )}
        </span>
      </button>
    );
  };

  const panel = (
    <aside className="rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-auto">
      <p className="flex flex-wrap items-center gap-2 text-[12px]">
        <span className="flex items-center gap-1.5 rounded-full bg-[#121417]/[0.06] px-2.5 py-1 font-semibold">
          <span className="size-2 rounded-full" style={{ background: KIND_DOT[s.kind] }} />
          {ui.kinds[s.kind]}
        </span>
        {s.status && s.kind !== "question" && (
          <span className="rounded-full px-2.5 py-1 font-semibold text-white" style={{ background: TONE[s.status] }}>
            {ui.status[s.status]}
          </span>
        )}
      </p>
      <h2 className="font-display mt-3 text-[24px] leading-tight [word-break:auto-phrase]">{s.kind === "test" ? s.title.replace(/^([^·]+)· /, "$1· ") : s.title}</h2>
      {s.dots && (
        <p className="mt-3 flex flex-wrap gap-[5px]">
          {s.dots.map((d, i) => (
            <span key={i} className={`size-[10px] rounded-full ${d ? "bg-[#1e6b3a]" : "ring-[1.5px] ring-inset ring-[#9b2c17]"}`} />
          ))}
        </p>
      )}
      {s.text && <p className="mt-3 text-[15px] leading-relaxed text-[#121417]/80">{s.text}</p>}
      {s.props.length > 0 && (
        <dl className="mt-4 divide-y divide-[#121417]/8 rounded-xl bg-[#121417]/[0.03] px-3 text-[13.5px]">
          {s.props.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="text-[#121417]/55">{k}</dt>
              <dd className="break-all text-right font-mono text-[12.5px]">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {s.hash && (
        <div className="mt-4">
          <p className="text-[12.5px] text-[#121417]/55">{s.kind === "data" ? U.fileHash : U.lock}</p>
          <p className="mt-1 flex items-start gap-2">
            <code className="flex-1 break-all font-mono text-[11.5px] text-[#121417]/80">{s.hash}</code>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(s.hash!);
                setCopied(true);
              }}
              className="shrink-0 rounded-full px-2.5 py-1 text-[12px] ring-1 ring-[#121417]/20 hover:ring-[#121417]/50"
            >
              {copied ? U.copied : U.copy}
            </button>
          </p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {s.kind === "data" && (
          <>
            <button type="button" onClick={() => verify(s)} className="rounded-full bg-[#121417] px-4 py-2 text-[13.5px] font-semibold text-white">
              {U.check}
            </button>
            <a href={s.file} className="rounded-full px-4 py-2 text-[13.5px] font-semibold ring-1 ring-[#121417]/20">
              {U.download}
            </a>
          </>
        )}
        {s.kind === "test" && links.some((l) => l.from === s.id && l.rel === "data") && (
          <button type="button" onClick={() => verifyAll(s)} className="rounded-full bg-[#121417] px-4 py-2 text-[13.5px] font-semibold text-white">
            {U.checkAll}
          </button>
        )}
        {s.href && (
          <a href={pathFor(lang, s.href)} className="rounded-full px-4 py-2 text-[13.5px] font-semibold ring-1 ring-[#121417]/20 hover:ring-[#121417]/50">
            {U.open} →
          </a>
        )}
      </div>
      {check && check.id === s.id && (
        <p aria-live="polite" className={`mt-3 rounded-lg px-3 py-2 text-[13.5px] ${check.ok === null ? "bg-[#121417]/5" : check.ok ? "bg-[#e6f4ea] text-[#1e6b3a]" : "bg-[#fde8e4] text-[#9b2c17]"}`}>
          {check.text}
        </p>
      )}
      {groups.map((g) => (
        <div key={g.label} className="mt-5">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#121417]/50">{g.label}</p>
          <ul className="mt-1.5 space-y-1">
            {g.ids.map((id) => {
              const o = byId.get(id)!;
              return (
                <li key={id}>
                  <button type="button" onClick={() => choose(id)} className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-[13.5px] leading-snug hover:bg-[#121417]/5">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: o.status ? TONE[o.status] : KIND_DOT[o.kind] }} />
                    <span className="min-w-0 break-words">{o.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </aside>
  );

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-[360px]">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && hits[0]) choose(hits[0].id);
            }}
            placeholder={U.search}
            aria-label={U.search}
            className="w-full rounded-full bg-white px-4 py-2.5 text-[15px] ring-1 ring-[#121417]/15 focus:outline-none focus:ring-2 focus:ring-[#121417]"
          />
          {hits.length > 0 && (
            <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl bg-white text-[14px] shadow-xl ring-1 ring-[#121417]/10">
              <li className="px-3 py-1.5 font-mono text-[11.5px] text-[#121417]/50">{U.matches(hits.length)}</li>
              {hits.map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    onClick={() => {
                      choose(h.id);
                      setQ("");
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-[#121417]/5"
                  >
                    <span className="size-2 shrink-0 rounded-full" style={{ background: KIND_DOT[h.kind] }} />
                    <span className="truncate">{h.title}</span>
                    <span className="ml-auto shrink-0 text-[11.5px] text-[#121417]/45">{ui.kinds[h.kind]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(U.facets) as Facet[]).map((f) => (
            <button key={f} type="button" aria-pressed={facet === f} onClick={() => setFacet(f)} className={`rounded-full px-3 py-1.5 text-[13px] ring-1 transition ${facet === f ? "bg-[#121417] text-white ring-[#121417]" : "bg-white ring-[#121417]/15 hover:ring-[#121417]/40"}`}>
              {U.facets[f]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="order-2 min-w-0 lg:order-1">
          {/* Graph, wide screens */}
          <div className="hidden rounded-2xl bg-[#FAFAF8] p-4 ring-1 ring-[#121417]/10 lg:block">
            <div className="relative mb-3 h-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#121417]/45">
              {U.columns.map((c, i) => (
                <span key={c} className="absolute" style={{ left: `${[COL.question, COL.test, COL.instrument, COL.leaf][i][0] / 10}%` }}>
                  {c}
                </span>
              ))}
            </div>
            <div className="relative" style={{ height: pos.height }}>
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 1000 ${pos.height}`} preserveAspectRatio="none" aria-hidden>
                {edges.map((l) => {
                  const a = layout.get(l.from)!;
                  const b = layout.get(l.to)!;
                  const on = l.from === sel || l.to === sel;
                  const stroke = on ? "#c8461b" : "#121417";
                  const op = on ? 0.85 : 0.1;
                  if (l.rel === "led") {
                    const y1 = a.y + a.h / 2, y2 = b.y + b.h / 2, x = a.x0 - 2;
                    return <path key={`${l.from}-${l.to}`} d={`M${x},${y1} C${x - 28},${y1} ${x - 28},${y2} ${x},${y2}`} fill="none" stroke={stroke} strokeOpacity={op} strokeWidth={on ? 2 : 1.2} vectorEffect="non-scaling-stroke" />;
                  }
                  const x1 = a.x1, y1 = a.y + a.h / 2, x2 = b.x0, y2 = b.y + b.h / 2, m = (x1 + x2) / 2;
                  return <path key={`${l.from}-${l.to}`} d={`M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}`} fill="none" stroke={stroke} strokeOpacity={op} strokeWidth={on ? 2 : 1.2} vectorEffect="non-scaling-stroke" />;
                })}
              </svg>
              {objs.filter((o) => shown.has(o.id)).map(node)}
              {leaves.length === 0 && (
                <p className="absolute text-[13px] leading-snug text-[#121417]/45" style={{ left: `${COL.leaf[0] / 10}%`, width: `${(COL.leaf[1] - COL.leaf[0]) / 10}%`, top: 0 }}>
                  {U.pick}
                </p>
              )}
            </div>
          </div>
          {/* List, phones */}
          <div className="space-y-4 lg:hidden">
            {TEST_ORDER.map(([qid, ts]) => {
              const qo = byId.get(qid)!;
              return (
                <section key={qid} className="rounded-2xl bg-white p-4 ring-1 ring-[#121417]/10">
                  <button type="button" onClick={() => choose(qid)} className="font-display text-left text-[18px] leading-snug">
                    {qo.title}
                  </button>
                  <ul className="mt-2 divide-y divide-[#121417]/8">
                    {ts.map((t) => {
                      const o = byId.get(t)!;
                      const met = o.dots ? o.dots.filter(Boolean).length : null;
                      return (
                        <li key={t}>
                          <button
                            type="button"
                            onClick={() => {
                              choose(t);
                              window.scrollTo({ top: (document.getElementById("explorer-panel")?.offsetTop ?? 0) - 70, behavior: "smooth" });
                            }}
                            className={`flex w-full items-center gap-3 py-2.5 text-left ${facet !== "all" && facetOf(o.status) !== facet ? "opacity-30" : ""}`}
                          >
                            <span className="size-2.5 shrink-0 rounded-full" style={{ background: TONE[o.status ?? "open"] }} />
                            <span className="w-12 shrink-0 font-mono text-[12.5px] font-semibold">{o.sub}</span>
                            <span className="min-w-0 flex-1 truncate text-[13.5px] text-[#121417]/70">{o.title.replace(/^[^·]+· /, "")}</span>
                            {met !== null && <span className="font-mono text-[12.5px]">{met}/{o.dots!.length}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
        <div id="explorer-panel" className="order-1 min-w-0 lg:order-2">
          {panel}
        </div>
      </div>
    </div>
  );
}
