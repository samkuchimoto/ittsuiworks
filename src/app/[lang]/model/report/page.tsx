import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { getDictionary } from "@/content";
import { calibrate, corrections, type JobRecord, type WorkRecord } from "@/lib/taskmodel/calibrate";
import { TASK } from "@/lib/taskmodel/catalogue";
import { conditionFactor, simulate } from "@/lib/taskmodel/model";
import { PRESETS } from "@/lib/taskmodel/presets";
import { makeTruth, randomJob, trueOutcome } from "@/lib/taskmodel/verify";
import { rng } from "@/lib/taskmodel/stats";
import results from "@/lib/taskmodel/results.json";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

const RATE = 95;

const T = {
  en: {
    metaTitle: "Example verification report | Ittsui Works task model",
    metaDescription: "What a model run + verification report contains: scope, conditions, distributions, static-table comparison, risk, human hours, calibration, model status and limits.",
    example: "EXAMPLE",
    title: "Verification report",
    sub: "Data hall fit-out · simulated client records",
    no: "Report EX-0001 · 6 Dec 2026",
    model: "Model",
    s1: "1. Scope",
    task: "Task",
    qty: "Quantity",
    s2: "2. Site and crew",
    crew: (n: number, e: string) => `${n} people, ${e} experience`,
    factor: (f: number) => `Conditions multiply hours by ${f.toFixed(2)}`,
    s3: "3. Result",
    before: "Catalogue only",
    after: "After learning from 60 past jobs",
    days: "Working days",
    hours: "Paid hours",
    cost: `Labour cost at ${RATE}/h`,
    s4: "4. Against a static labour-unit table",
    table: (d: string, e: string) => `The table says ${d} days; ${e} of simulated outcomes take longer.`,
    s5: "5. Where the risk is",
    s6: "6. Who does the hours",
    human: "Human",
    assisted: "Machine-assisted",
    candidate: "Machine candidate",
    automate: "Automate first",
    s7: "7. What the records changed",
    corr: "Correction to the catalogue (x hours, ± doubt, records)",
    learned: (rho: string, w: string, f: string) => `Shared spread ${rho}; inspection wait ${w} days, failure ${f}.`,
    s8: "8. Model status",
    status: (p: number, f: number) => `Task model v0.1: ${p} of 12 pre-registered tests passed, ${f} failed, on simulated worlds. No field record modelled yet.`,
    s9: "9. Limits",
    limits: "Starting values are assumptions; lines run in sequence; noise is lognormal and real data have heavier tails; overtime factors are unsourced.",
    sign: "Checked by: a person at Ittsui Works signs each real report.",
    order: "Order a report for your work",
    simulated: "The records in this example are simulated, from a hidden world: no client data.",
  },
  ja: {
    metaTitle: "検証レポートの例｜一対ワークス 作業モデル",
    metaDescription: "モデル計算＋検証レポートの内容：範囲、条件、分布、歩掛表との比較、リスク、人の作業時間、記録による補正、モデルの状態と限界。",
    example: "例",
    title: "検証レポート",
    sub: "データホールの設備工事・シミュレーションの記録",
    no: "レポート EX-0001・2026年12月6日",
    model: "モデル",
    s1: "1. 範囲",
    task: "作業",
    qty: "数量",
    s2: "2. 現場と人員",
    crew: (n: number, e: string) => `${n}人、経験：${e}`,
    factor: (f: number) => `現場条件による工数の倍率：${f.toFixed(2)}`,
    s3: "3. 結果",
    before: "カタログのみ",
    after: "過去60件から学習した後",
    days: "営業日",
    hours: "支払工数（時間）",
    cost: `労務費（時給${RATE}）`,
    s4: "4. 固定の歩掛表との比較",
    table: (d: string, e: string) => `歩掛表では${d}日。シミュレーション結果の${e}がそれより長くかかります。`,
    s5: "5. リスクの所在",
    s6: "6. 作業時間の担い手",
    human: "人",
    assisted: "機械が補助",
    candidate: "機械化の候補",
    automate: "機械化の優先順位",
    s7: "7. 記録による変化",
    corr: "カタログへの補正（工数の倍率、±不確かさ、記録数）",
    learned: (rho: string, w: string, f: string) => `共通のばらつき ${rho}。検査待ち ${w}日、不合格率 ${f}。`,
    s8: "8. モデルの状態",
    status: (p: number, f: number) => `作業モデル v0.1：事前登録した12の試験のうち、シミュレーション上の世界で${p}件合格、${f}件不合格。実際の現場記録でのモデル化はまだありません。`,
    s9: "9. 限界",
    limits: "初期値は想定です。作業は順番に行う前提です。ばらつきは対数正規で、実データの裾はより重いです。残業の係数には出典がありません。",
    sign: "確認者：実際のレポートには、一対ワークスの担当者が署名します。",
    order: "お客様の作業でレポートを依頼する",
    simulated: "この例の記録は、隠れた世界から生成したシミュレーションで、お客様のデータではありません。",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/model/report">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const L = T[lang === "ja" ? "ja" : "en"];
  return { title: L.metaTitle, description: L.metaDescription, alternates: alternates(lang, "/model/report") };
}

const one = (x: number) => x.toFixed(1);
const whole = (x: number) => Math.round(x).toLocaleString("en-US");
const pct = (x: number) => `${Math.round(x * 100)}%`;

/** An example of the paid deliverable, computed on the server from the same model (seeded, reproducible). */
export default async function ReportPage({ params }: PageProps<"/[lang]/model/report">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const ja = lang === "ja";
  const L = T[ja ? "ja" : "en"];
  const job = { ...PRESETS[0].job, rate: RATE };
  // Simulated "client records": 60 past jobs from a hidden world, as on the model page.
  const world = makeTruth("W1", 20261206);
  const random = rng(7);
  const records: WorkRecord[] = [];
  const jobRecords: JobRecord[] = [];
  for (let i = 0; i < 60; i++) {
    const out = trueOutcome(world, randomJob(random), random, `sim-${i + 1}`);
    records.push(...out.records);
    jobRecords.push(out.inspection);
  }
  const cal = calibrate(records, jobRecords);
  const before = simulate(job, { seed: 1, runs: 4000 });
  const after = simulate(job, { seed: 1, runs: 4000, calibration: cal });
  const name = (id: string) => (ja ? TASK[id].ja : TASK[id].en);
  const passed = Object.values(results.results).filter((r) => r.passed === true).length;
  const failed = Object.values(results.results).filter((r) => r.passed === false).length;
  const exp = { new: ja ? "初めて" : "new", some: ja ? "ある程度" : "some", expert: ja ? "熟練" : "expert" }[job.experience];
  const H = ({ children }: { children: string }) => <h2 className="mt-8 border-b border-line pb-1.5 text-[16px] font-bold text-navy">{children}</h2>;

  return (
    <Shell lang={lang} t={t} current="/model/report">
      <section className="bg-sky px-4 py-10 sm:px-8 lg:py-14">
        <article className="relative mx-auto max-w-[860px] overflow-hidden rounded-2xl bg-white p-6 shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10 sm:p-10">
          <p aria-hidden="true" className="pointer-events-none absolute right-6 top-6 rotate-6 rounded border-2 border-orange px-3 py-1 text-[14px] font-bold tracking-[0.2em] text-orange">{L.example}</p>
          <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-mute">Ittsui Works</p>
          <h1 className="font-display mt-2 text-[36px] leading-tight text-navy sm:text-[44px]">{L.title}</h1>
          <p className="mt-1 text-[16px] text-ink/80">{L.sub}</p>
          <p className="mt-3 text-[13px] text-mute">
            {L.no} · {L.model} ittsui-task-model 0.1 · seed 1 · {after.runs.toLocaleString("en-US")} runs · fingerprint {after.fingerprint}
          </p>

          <H>{L.s1}</H>
          <table className="mt-3 w-full text-left text-[14.5px]">
            <thead>
              <tr className="text-mute">
                <th className="py-1 font-normal">{L.task}</th>
                <th className="py-1 text-right font-normal">{L.qty}</th>
              </tr>
            </thead>
            <tbody>
              {job.lines.map((l) => (
                <tr key={l.task} className="border-t border-line">
                  <td className="py-1.5">{name(l.task)}</td>
                  <td className="py-1.5 text-right">
                    {l.qty} {ja ? TASK[l.task].unitJa : TASK[l.task].unitEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <H>{L.s2}</H>
          <p className="mt-3 text-[14.5px]">{L.crew(job.crew, exp)}. {L.factor(conditionFactor(job.conditions).factor)}.</p>

          <H>{L.s3}</H>
          <table className="mt-3 w-full text-left text-[14.5px]">
            <thead>
              <tr className="text-mute">
                <th className="py-1 font-normal" />
                <th className="py-1 text-right font-normal">P10</th>
                <th className="py-1 text-right font-normal">P50</th>
                <th className="py-1 text-right font-normal">P80</th>
                <th className="py-1 text-right font-normal">P90</th>
              </tr>
            </thead>
            <tbody>
              {[
                [L.before, before],
                [L.after, after],
              ].flatMap(([label, r]) => {
                const res = r as typeof after;
                return [
                  <tr key={`${label}-d`} className="border-t border-line">
                    <td className="py-1.5">
                      <b className="text-navy">{label as string}</b> · {L.days}
                    </td>
                    {[res.days.p10, res.days.p50, res.days.p80, res.days.p90].map((v, i) => (
                      <td key={i} className="py-1.5 text-right">{one(v)}</td>
                    ))}
                  </tr>,
                  <tr key={`${label}-h`}>
                    <td className="py-1 pl-4 text-mute">{L.hours}</td>
                    {[res.hours.p10, res.hours.p50, res.hours.p80, res.hours.p90].map((v, i) => (
                      <td key={i} className="py-1 text-right text-mute">{whole(v)}</td>
                    ))}
                  </tr>,
                  <tr key={`${label}-c`}>
                    <td className="py-1 pl-4 text-mute">{L.cost}</td>
                    {[res.cost!.p10, res.cost!.p50, res.cost!.p80, res.cost!.p90].map((v, i) => (
                      <td key={i} className="py-1 text-right text-mute">{whole(v)}</td>
                    ))}
                  </tr>,
                ];
              })}
            </tbody>
          </table>

          <H>{L.s4}</H>
          <p className="mt-3 text-[14.5px]">{L.table(one(after.table.days), pct(after.table.exceed))}</p>

          <H>{L.s5}</H>
          <ul className="mt-3 space-y-1 text-[14.5px]">
            {[...after.lines].sort((a, b) => b.riskShare - a.riskShare).map((l) => (
              <li key={l.task} className="flex justify-between gap-3">
                <span>{name(l.task)}</span>
                <span className="font-semibold text-navy">{pct(Math.max(0, l.riskShare))}</span>
              </li>
            ))}
          </ul>

          <H>{L.s6}</H>
          <p className="mt-3 text-[14.5px]">
            {L.human} {pct(after.human.human)} · {L.assisted} {pct(after.human.assisted)} · {L.candidate} {pct(after.human.candidate)}
          </p>
          <p className="mt-1 text-[14.5px] text-mute">
            {L.automate}: {after.automateFirst.slice(0, 3).map((a) => `${ja ? a.ja : a.subtask} (${name(a.task)}, ${whole(a.hours)} h)`).join(" · ")}
          </p>

          <H>{L.s7}</H>
          <p className="mt-3 text-[14.5px] text-mute">{L.corr}</p>
          <ul className="mt-2 space-y-1 text-[14.5px]">
            {corrections(cal)
              .filter((c) => job.lines.some((l) => l.task === c.task))
              .map((c) => (
                <li key={c.task} className="flex justify-between gap-3">
                  <span>{name(c.task)}</span>
                  <span>
                    <b className="text-navy">×{c.factor.toFixed(2)}</b> ±{Math.round(c.sd * 100)}% · {c.records}
                  </span>
                </li>
              ))}
          </ul>
          <p className="mt-2 text-[14.5px]">{L.learned(cal.rho.toFixed(2), cal.inspection.waitDays.toFixed(1), pct(cal.inspection.fail))}</p>

          <H>{L.s8}</H>
          <p className="mt-3 text-[14.5px]">
            {L.status(passed, failed)}{" "}
            <a href={pathFor(lang, "/tests")} className="font-semibold text-navy underline underline-offset-2">
              /tests
            </a>
          </p>

          <H>{L.s9}</H>
          <p className="mt-3 text-[14.5px]">{L.limits}</p>

          <p className="mt-8 rounded-lg bg-sky px-4 py-3 text-[14px] text-navy">{L.sign}</p>
          <p className="mt-3 text-[13px] text-mute">{L.simulated}</p>
        </article>
        <p className="mx-auto mt-6 max-w-[860px]">
          <a href={pathFor(lang, "/model#order")} className="inline-flex rounded-md bg-orange px-6 py-3.5 text-[16px] font-semibold text-white hover:bg-orange-deep">
            {L.order}
          </a>
        </p>
      </section>
    </Shell>
  );
}
