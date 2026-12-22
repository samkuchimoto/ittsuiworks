/**
 * The record as linked objects (/explore, 15 Dec 2026): questions, tests, instruments, datasets and prior work, and
 * how they connect. Every value is read from the exports (outcomes, hashes, prior work); nothing here is new data.
 */
import day0 from "@/lib/hdph/day0.json";
import r1 from "@/lib/hdph/r1.json";
import r2 from "@/lib/hdph/r2.json";
import dk1 from "@/lib/lab/dk1.json";
import dk2 from "@/lib/lab/dk2.json";
import dk3 from "@/lib/lab/dk3.json";
import dk4 from "@/lib/lab/dk4.json";
import l1 from "@/lib/lab/l1.json";
import l2 from "@/lib/lab/l2.json";
import l3 from "@/lib/lab/l3.json";
import l4 from "@/lib/lab/l4.json";
import v1 from "@/lib/lab/v1.json";
import { ENGINE } from "@/lib/contact/engine";
import { DK } from "@/lib/dk/engine";
import { BOARD, WHERE } from "./board";
import { RESEARCH } from "./research-site";
import type { Locale } from "@/lib/site";

export type Kind = "question" | "test" | "instrument" | "data" | "work";
export type Status = "met" | "partial" | "failed" | "next" | "notrun" | "open";
export interface Obj {
  id: string;
  kind: Kind;
  title: string;
  sub: string;
  status?: Status;
  dots?: boolean[];
  text?: string;
  props: [string, string][];
  href?: string;
  /** A lock or a file hash (SHA-256). */
  hash?: string;
  /** Data only: the served file, whose SHA-256 the page can check. */
  file?: string;
}
export interface Link {
  from: string;
  to: string;
  rel: Rel;
}
export type Rel = "tests" | "led" | "shown" | "data" | "builds" | "changed";

const T = {
  en: {
    kinds: { question: "Question", test: "Test", instrument: "Instrument", data: "Dataset", work: "Prior work" },
    rels: { tests: "tested by", led: "led to", shown: "instrument", data: "data", builds: "prior work", changed: "changed" },
    relsIn: { tests: "question", led: "came from", shown: "tests", data: "from test", builds: "cited by", changed: "changed by" },
    status: { met: "all marks met", partial: "some marks failed", failed: "failed", next: "next", notrun: "not run", open: "open" },
    p: { date: "Date", where: "Where", marks: "Pass marks met", lock: "Lock commit", version: "Version", tests: "Tests", file: "File" },
    q: {
      learn: "Can a material learn from what hits it?",
      robot: "Can a control layer keep a robot's energy bounded?",
      contact: "How hard could a robot press on a person, before it moves?",
      dk: "How wrong is a model, and does it know?",
      task: "Can a model predict the duration and risk of trade work?",
    },
    i: {
      impact: ["Impact lab engine", "open physics", "The open equations of the simulated pads. 21 reference impacts reproduce the private simulator to within one part in a billion."],
      contact: [`Contact engine ${ENGINE.version}`, "Ittsui Test", "Robot-to-body contact with the robot's detection, latency and braking in the loop. After V1, calibration fits a factor or a straight line, whichever predicts better."],
      dk: [`DK engine ${DK.version}`, "DK", `Predictions against what happened. Version ${DK.version} is the one validation DK3 tested.`],
      kernel: [r1.kernel, "robot control", "A control layer that bounds a robot's energy. Not tested on hardware."],
      task: ["Task model", "computation", "A model of trade-work duration and risk. On 151 real projects a standard method beat it."],
    },
    notrun: ["T1 · insertion under AI delay", "T2 · hidden angle, stall recovery", "Same kernel on another arm", "Any hardware test"],
    data: {
      v1: { folds: "Predictions at each left-out speed (CSV)", apriori: "Measured over modelled force, before calibration (CSV)" },
      dk: "Every simulated dataset and its outcome (CSV)",
      day0: (p: string) => `Day 0 ${p}, per-run data (CSV)`,
    },
  },
  ja: {
    kinds: { question: "問い", test: "試験", instrument: "道具", data: "データ", work: "先行研究" },
    rels: { tests: "試験", led: "次へ", shown: "道具", data: "データ", builds: "先行研究", changed: "変更" },
    relsIn: { tests: "問い", led: "前の試験", shown: "試験", data: "試験", builds: "引用元", changed: "変更した試験" },
    status: { met: "全基準を達成", partial: "一部不合格", failed: "不合格", next: "次", notrun: "未実施", open: "探究中" },
    p: { date: "日付", where: "場所", marks: "達成した基準", lock: "ロックのコミット", version: "バージョン", tests: "試験", file: "ファイル" },
    q: {
      learn: "材料は、ぶつかるものから学べるか。",
      robot: "制御の層で、ロボットのエネルギーを制限し続けられるか。",
      contact: "ロボットは人をどれだけ強く押しうるか。動かす前に。",
      dk: "モデルはどれだけ外れ、それを知っているか。",
      task: "現場作業の工期とリスクをモデルで予測できるか。",
    },
    i: {
      impact: ["インパクト・ラボのエンジン", "公開の物理", "シミュレーションのパッドの公開された方程式。21回の参照衝撃で、非公開のシミュレーターと10億分の1以内で一致します。"],
      contact: [`接触エンジン ${ENGINE.version}`, "Ittsui Test", "ロボットの検知・遅れ・制動を含めた、ロボットと人体の接触。V1のあと、係数か直線のうち予測の良いほうで校正します。"],
      dk: [`DKエンジン ${DK.version}`, "DK", `予測と実際の比較。バージョン${DK.version}はDK3で検証したものです。`],
      kernel: [r1.kernel, "ロボット制御", "ロボットのエネルギーを制限する制御の層。実機では未試験です。"],
      task: ["作業モデル", "計算", "現場作業の工期とリスクのモデル。実際の151件では標準手法が上回りました。"],
    },
    notrun: ["T1・AI遅延下の挿入", "T2・見えない角度と停滞からの回復", "別のアームでの同じカーネル", "実機での試験"],
    data: {
      v1: { folds: "除外した各速度での予測（CSV）", apriori: "校正前の実測／モデルの力（CSV）" },
      dk: "生成したすべてのデータセットと結果（CSV）",
      day0: (p: string) => `Day 0 ${p}、試行ごとのデータ（CSV）`,
    },
  },
};

const statusOf = (dots: boolean[]): Status => {
  const m = dots.filter(Boolean).length;
  return m === dots.length ? "met" : m === 0 ? "failed" : "partial";
};
const slash = (p: string) => (p.startsWith("/") ? p : `/${p}`);
/** "Li & Mao, In situ ..., 2026" -> "Li & Mao 2026"; keeps a year already in the first part. */
function shortWork(s: string) {
  const first = s.split(/[,;:]/)[0].trim();
  const year = s.match(/\b(19|20)\d\d\b/)?.[0];
  const t = year && !first.includes(year) ? `${first} ${year}` : first;
  return t.length > 48 ? `${t.slice(0, 46)}…` : t;
}

export function ontology(lang: Locale) {
  const L = T[lang === "ja" ? "ja" : "en"];
  const R = RESEARCH[lang];
  const RR = R.results;
  const card = Object.fromEntries(BOARD[lang].map((c) => [c.id, c]));
  const objs: Obj[] = [];
  const links: Link[] = [];
  const link = (from: string, to: string, rel: Rel) => links.push({ from, to, rel });

  // Questions
  const qs: [string, string, string][] = [
    ["q-learn", L.q.learn, "/research"],
    ["q-robot", L.q.robot, "/kernel"],
    ["q-contact", L.q.contact, "/test"],
    ["q-dk", L.q.dk, "/dk"],
    ["q-task", L.q.task, "/model"],
  ];
  for (const [id, title, href] of qs) objs.push({ id, kind: "question", title, sub: L.kinds.question, status: id === "q-task" ? "failed" : "open", props: [], href });

  // Tests, from the board (same numbers as /results)
  const testOf: Record<string, { q: string[]; lock?: string; commit?: string; prior?: string[]; data?: [string, string, string][] }> = {
    l1: { q: ["q-learn"], lock: l1.lock_sha256, commit: l1.lock_commit, prior: l1.prior_art, data: Object.entries(l1.csv).map(([k, v]) => [k, RR.l1Data[k as keyof typeof RR.l1Data], v.path] as [string, string, string]) },
    l2: { q: ["q-learn"], lock: l2.lock_sha256, commit: l2.lock_commit, prior: l2.prior_art, data: Object.entries(l2.csv).map(([k, v]) => [k, RR.l2Data[k as keyof typeof RR.l2Data], v.path] as [string, string, string]) },
    l3: { q: ["q-learn"], lock: l3.lock_sha256, commit: l3.lock_commit, prior: l3.prior_art, data: Object.entries(l3.csv).map(([k, v]) => [k, RR.l3Data[k as keyof typeof RR.l3Data], v.path] as [string, string, string]) },
    l4: { q: ["q-learn"], lock: l4.lock_sha256, commit: l4.lock_commit, prior: l4.prior_art, data: Object.entries(l4.csv).map(([k, v]) => [k, RR.l4Data[k as keyof typeof RR.l4Data], v.path] as [string, string, string]) },
    day0: { q: ["q-robot"], lock: day0.lock_sha256, commit: day0.lock_commit, data: (["t0", "t0b"] as const).map((k) => [k, L.data.day0(day0.tests[k].protocol), day0.tests[k].csv.path] as [string, string, string]) },
    r1: { q: ["q-robot"], lock: r1.lock_sha256, commit: r1.lock_commit, data: (["t0", "t0b"] as const).map((k) => [k, RR.data(r1.tests[k].protocol), r1.tests[k].csv.path] as [string, string, string]) },
    r2: { q: ["q-robot"], lock: r2.lock_sha256, commit: r2.lock_commit, prior: r2.prior_art, data: [["t0", RR.r2Data, r2.csv.path]] },
    v1: { q: ["q-contact"], lock: v1.lock_sha256, commit: v1.lock_commit, prior: v1.prior_art, data: (["folds", "apriori"] as const).map((k) => [k, L.data.v1[k], v1.csv[k].path] as [string, string, string]) },
    dk1: { q: ["q-dk"], lock: dk1.lock_sha256, commit: dk1.lock_commit, prior: dk1.prior_art, data: [["runs", L.data.dk, dk1.csv.runs.path]] },
    dk2: { q: ["q-dk"], lock: dk2.lock_sha256, commit: dk2.lock_commit, prior: dk2.prior_art, data: [["runs", L.data.dk, dk2.csv.runs.path]] },
    dk3: { q: ["q-dk"], lock: dk3.lock_sha256, commit: dk3.lock_commit, prior: dk3.prior_art, data: [["runs", L.data.dk, dk3.csv.runs.path]] },
    dk4: { q: ["q-dk"], lock: dk4.lock_sha256, commit: dk4.lock_commit, prior: dk4.prior_art, data: [["runs", L.data.dk, dk4.csv.runs.path]] },
    task: { q: ["q-task"] },
  };
  const sha: Record<string, string> = {};
  for (const j of [l1, l2, l3, l4, v1, dk1, dk2, dk3, dk4]) for (const v of Object.values(j.csv) as { path: string; sha256: string }[]) sha[slash(v.path)] = v.sha256;
  for (const j of [day0, r1]) for (const k of ["t0", "t0b"] as const) sha[slash(j.tests[k].csv.path)] = j.tests[k].csv.sha256;
  sha[slash(r2.csv.path)] = r2.csv.sha256;

  const order = ["l1", "l2", "l3", "l4", "day0", "r1", "r2", "v1", "dk1", "dk2", "dk3", "dk4", "task"];
  const works = new Map<string, Obj>();
  for (const id of order) {
    const c = card[id];
    const t = testOf[id];
    const met = c.dots.filter(Boolean).length;
    const props: [string, string][] = [
      [L.p.date, c.date],
      [L.p.where, WHERE[lang][c.where]],
      [L.p.marks, `${met} / ${c.dots.length}`],
    ];
    if (t.commit) props.push([L.p.lock, t.commit]);
    objs.push({ id, kind: "test", title: `${c.name} · ${c.question}`, sub: c.name, status: statusOf(c.dots), dots: c.dots, text: c.answer, props, href: c.href, hash: t.lock });
    for (const q of t.q) link(q, id, "tests");
    for (const [k, label, path] of t.data ?? []) {
      const did = `${id}-${k}`;
      objs.push({ id: did, kind: "data", title: label, sub: c.name, props: [[L.p.file, slash(path)]], file: slash(path), hash: sha[slash(path)] });
      link(id, did, "data");
    }
    for (const p of t.prior ?? []) {
      const short = shortWork(p);
      const wid = `w-${short.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      if (!works.has(wid)) works.set(wid, { id: wid, kind: "work", title: short, sub: L.kinds.work, text: p, props: [] });
      link(id, wid, "builds");
    }
  }
  objs.push(...works.values());

  // Next and not run
  objs.push({ id: "l5", kind: "test", title: `L5 · ${R.research.next.question}`, sub: "L5", status: "next", text: R.research.next.answer, props: [], href: "/research" });
  link("q-learn", "l5", "tests");
  L.notrun.forEach((title, i) => {
    const id = ["t1", "t2", "arm", "hw"][i];
    objs.push({ id, kind: "test", title, sub: L.status.notrun, status: "notrun", text: RR.notRun[i], props: [], href: "/results#r1" });
    link("q-robot", id, "tests");
    if (id === "hw") link("q-learn", id, "tests");
  });

  // Chains: each result led to the next question
  for (const [a, b] of [["l1", "l2"], ["l2", "l3"], ["l3", "l4"], ["l4", "l5"], ["day0", "r1"], ["r1", "r2"], ["r2", "t1"], ["dk1", "dk2"], ["dk2", "dk3"], ["dk3", "dk4"]]) link(a, b, "led");

  // Instruments
  const ins: [string, keyof typeof L.i, string][] = [
    ["i-impact", "impact", "/lab"],
    ["i-kernel", "kernel", "/kernel"],
    ["i-contact", "contact", "/test"],
    ["i-dk", "dk", "/dk"],
    ["i-task", "task", "/model"],
  ];
  for (const [id, k, href] of ins) {
    const [title, sub, text] = L.i[k];
    objs.push({ id, kind: "instrument", title, sub, status: id === "i-task" ? "failed" : "open", text, props: [], href });
  }
  for (const t of ["l1", "l2", "l3"]) link(t, "i-impact", "shown");
  link("day0", "i-kernel", "shown");
  link("r1", "i-kernel", "shown");
  link("r2", "i-kernel", "shown");
  link("v1", "i-contact", "changed");
  // DK1's failed mark changed the engine (1.1.0, tested by DK2); a flaw found while testing the page changed it again
  // (1.2.0, tested by DK3).
  link("dk1", "i-dk", "changed");
  link("dk2", "i-dk", "shown");
  link("dk3", "i-dk", "shown");
  link("dk4", "i-dk", "shown");
  link("task", "i-task", "shown");

  // Question totals
  for (const q of objs.filter((o) => o.kind === "question")) {
    const ts = links.filter((l) => l.from === q.id && l.rel === "tests").map((l) => objs.find((o) => o.id === l.to)!);
    const done = ts.filter((t) => t.dots);
    const met = done.reduce((a, t) => a + t.dots!.filter(Boolean).length, 0);
    const all = done.reduce((a, t) => a + t.dots!.length, 0);
    q.props = [
      [L.p.tests, `${done.length}${ts.length > done.length ? ` + ${ts.length - done.length} ${L.status.next}/${L.status.notrun}` : ""}`],
      [L.p.marks, `${met} / ${all}`],
    ];
  }

  return { objs, links, ui: { kinds: L.kinds, rels: L.rels, relsIn: L.relsIn, status: L.status } };
}

export type Ontology = ReturnType<typeof ontology>;
