import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead, Shell } from "@/components/Shell";
import { getDictionary } from "@/content";
import prereg from "@/lib/taskmodel/preregistered.json";
import results from "@/lib/taskmodel/results.json";
import benchPrereg from "@/lib/taskmodel/benchmark-prereg.json";
import bench from "@/lib/taskmodel/benchmark-results.json";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor, type Locale } from "@/lib/site";

type M = { mdape: number; tableMdape: number; cov50: number; cov80: number; cov90: number; tableExceed: number; floor: number; rho: number };
const metrics = results.metrics as Record<string, M>;
const PREREG_COMMIT = "8c68e77";
const CODE_COMMIT = "d602ea0";
const BENCH_COMMIT = "2dec663";

const T = {
  en: {
    metaTitle: "Tests | Ittsui Works task model",
    metaDescription: "Pre-registered tests of the Ittsui Works task model on simulated worlds and 151 real projects: pass marks frozen before running, each run once, failures included.",
    label: "Verification v0.1",
    title: "Tests, failures included.",
    intro: `Pass marks were frozen and pushed before each run (simulated worlds ${PREREG_COMMIT}; real projects ${BENCH_COMMIT}). Below: each run, once.`,
    real: "on real projects",
    realTitle: "151 real projects",
    realIntro: "OR&S DSLIB: construction, IT and engineering projects with planned and actual durations. At 0%, 25% and 50% of a project's activities done, each method forecasts the work left, learning only from the other 150 projects.",
    method: "Method",
    pinball: "Error score at 0 / 25 / 50% (lower is better)",
    mdapeHalf: "Typical miss at 50%",
    coverHalf: "10-90 range holds at 50% (target 80%)",
    names: { B0: "Plan", B1: "Reference class", B2: "Calibrated index", B3: "Independent Monte Carlo", M: "Ittsui: shared project effect", Me: "Ittsui, empirical residuals" } as Record<string, string>,
    best: "best",
    ours: "ours",
    realLesson: "The strongest standard method won: the project's own ratio so far, times past projects' errors. Ours lost at every checkpoint. Why, read after the run: 61% of activities finished exactly on time, short tasks overran most, long tasks carry the work; one lognormal spread for every task inflated the expected work by about a fifth. Next: forecast jobs under way with the calibrated index (a known method, credited); model task size and on-time work separately; test the next model on projects added in the next DSLIB release, frozen first.",
    explore: "Tried after the run, on the same data, so not evidence: shrinking the project's ratio toward the reference class did not beat the calibrated index either (0.107 against 0.086 at 50%).",
    cite: "Data: Batselier, J. & Vanhoucke, M. (2015), International Journal of Project Management 33(3), 697-710; Vanhoucke, M. (2023, 2024), Springer. DSLIB v3.4, cited, not redistributed here.",
    simTitle: "Simulated worlds",
    passed: "passed",
    failed: "failed",
    notTested: "not tested",
    frozen: "As frozen",
    withJobs: "With job records",
    withJobsNote: "Added after the freeze: records also carry their job id and inspection outcome. Shown beside, never instead.",
    claim: "Claim",
    mark: "Pass mark",
    predicted: "We predicted",
    result: "Result",
    lesson: "What it taught",
    floorTitle: "The noise floor",
    floor: "Even a model that knows the true world misses the typical job by about 24% here: work varies. The model reached that floor; two pass marks were set below it.",
    worldsTitle: "Worlds, seeds and record",
    simulated: "These 14 tests ran on simulated worlds. No client field record has been modelled yet (N1).",
    sources: "Starting values against published data",
    record: (ran: string) => `Plan ${PREREG_COMMIT} (pushed before any run) · code ${CODE_COMMIT} · run ${ran} UTC · development used other seeds only.`,
    status: { true: "Passed", false: "Failed", null: "Not tested" } as Record<string, string>,
  },
  ja: {
    metaTitle: "検証｜一対ワークス 作業モデル",
    metaDescription: "一対ワークスの作業モデルの事前登録試験（シミュレーションと実際の151件のプロジェクト）。合格基準は実行前に固定し、一度だけ実行。不合格も公開しています。",
    label: "検証 v0.1",
    title: "検証。不合格も含めて。",
    intro: `合格基準は、毎回の実行前に固定して公開しました（シミュレーション ${PREREG_COMMIT}、実プロジェクト ${BENCH_COMMIT}）。以下は、それぞれ一度だけの実行結果です。`,
    real: "実プロジェクト",
    realTitle: "実際の151件のプロジェクト",
    realIntro: "OR&S DSLIB：計画と実績の工期が記録された、建設・IT・エンジニアリングのプロジェクト。作業の0%・25%・50%が終わった時点で、残りの作業量を予測します。各手法は、他の150件だけから学習します。",
    method: "手法",
    pinball: "誤差スコア 0 / 25 / 50%（小さいほど良い）",
    mdapeHalf: "50%時点の誤差（中央値）",
    coverHalf: "50%時点で10〜90%の範囲に入った割合（目標80%）",
    names: { B0: "計画どおり", B1: "参照クラス予測", B2: "校正済み指数", B3: "独立モンテカルロ", M: "一対ワークス：プロジェクト共通効果", Me: "一対ワークス：経験残差" } as Record<string, string>,
    best: "最良",
    ours: "当社",
    realLesson: "最強の標準手法が勝ちました。プロジェクト自身のここまでの比率に、過去のプロジェクトの誤差を掛ける方法です。当社の手法は、どの時点でも負けました。実行後に分析した理由：作業の61%がちょうど予定どおりに終わり、短い作業ほど大きく遅れ、作業量の大半は長い作業にあります。すべての作業に同じ対数正規のばらつきを置いたため、予想作業量が約2割過大になりました。次：進行中の案件は校正済み指数（既知の手法、出典を明記）で予測します。作業の大きさと予定どおりの作業を分けてモデル化し、次のモデルは、次回のDSLIB公開で追加されるプロジェクトで、事前に固定してから検証します。",
    explore: "実行後に同じデータで試したもので、証拠にはなりません：プロジェクトの比率を参照クラスに寄せる方法も、校正済み指数を上回りませんでした（50%時点で0.107、指数は0.086）。",
    cite: "データ：Batselier, J. & Vanhoucke, M. (2015), International Journal of Project Management 33(3), 697-710；Vanhoucke, M. (2023, 2024), Springer。DSLIB v3.4（出典を明記し、データの再配布はしていません）。",
    simTitle: "シミュレーション上の世界",
    passed: "合格",
    failed: "不合格",
    notTested: "未実施",
    frozen: "固定した手順",
    withJobs: "案件IDつきの記録",
    withJobsNote: "固定後に追加：記録に案件IDと検査結果を含めた場合。固定した手順の結果と並べて示し、置き換えません。",
    claim: "主張",
    mark: "合格基準",
    predicted: "事前の予想",
    result: "結果",
    lesson: "得られた教訓",
    floorTitle: "原理的な下限",
    floor: "真の世界を知るモデルでも、ここでは典型的な案件で約24%外れます。作業そのものがばらつくためです。モデルはこの下限に到達しました。2つの合格基準は下限より低く設定されていました。",
    worldsTitle: "世界・シード値・記録",
    simulated: "この14件はシミュレーション上の世界での試験です。お客様の現場記録でのモデル化はまだありません（N1）。",
    sources: "初期値と公表データの比較",
    record: (ran: string) => `計画 ${PREREG_COMMIT}（実行前に公開）・コード ${CODE_COMMIT}・実行 ${ran} UTC・開発には別のシード値のみを使用。`,
    status: { true: "合格", false: "不合格", null: "未実施" } as Record<string, string>,
  },
};

const JA_CLAIM: Record<string, [string, string, string]> = {
  V1: ["再現性：同じ案件・同じシード値なら同じ結果、別のシード値なら別の結果。", "同じシード値で同一、別のシード値で異なる", "合格"],
  V2: ["分割できない作業に人を増やしすぎると、節約より費用が大きい。", "全19作業で、班の2倍の人数のとき支払工数の中央値が25%以上増え、日数の短縮は40%以下", "合格"],
  T1: ["記録がない段階でも、モデルは自分の不確かさを把握している（W1、H=0）。", "P80の的中率が0.70〜0.90", "合格"],
  T2: ["記録から学習する（W1、H=60）。", "H=60の誤差中央値がH=0の0.6倍以下", "合格"],
  T3: ["学習後、P80は80%を意味する（W1、H=60）。", "P80の的中率が0.75〜0.85", "合格"],
  T4: ["固定の歩掛表より正確（W1、H=60）。", "誤差中央値が歩掛表の0.7倍以下", "合格"],
  T5: ["固定の歩掛表は過小評価：表より長くかかる案件の方が多い（W1）。", "60%以上の案件が歩掛表より長い", "合格"],
  T6: ["ばらつきの形が違っても校正が保たれる（W2、H=60）。", "P80の的中率が0.75〜0.85", "不明：右裾が軽く0.85を超える可能性"],
  T7: ["モデルが知らない突発的な遅れに対してもP90が保たれる（W3、H=60）。", "P90の的中率が0.85以上", "不合格の可能性が高い"],
  T8: ["ばらつきの多くが案件全体で共通でも校正が保たれる（W4、H=60）。", "P80の的中率が0.75〜0.85", "不合格：共通のばらつき30%の想定では過小"],
  T9: ["過去20件でも役に立つ（W1、H=20）。", "H=20の誤差中央値がH=0の0.8倍以下", "合格"],
  S1: ["作業記録のスキーマは、正しい記録を受け入れ、壊れた記録を拒否する。", "正しい例3件が有効、壊れた記録5件がそれぞれ想定の項目で拒否", "合格"],
  N1: ["実際の現場記録での精度。", "未実施：2026年12月6日時点で現場記録0件", "未実施"],
  N2: ["2人の注釈者が同じ記録に同じラベルを付ける（プロトコル）。", "未実施：記録はまだありません", "未実施"],
};

const JA_BENCH: Record<string, [string, string, string]> = {
  D1: ["半分の時点で、プロジェクト自身の効果を学習すると参照クラス予測を上回る。", "c=0.5で、Mの平均誤差スコアがB1より小さい", "合格"],
  D2: ["半分の時点で、最強の標準手法（校正済み指数）を上回る。", "c=0.5で、Mの平均誤差スコアがB2より小さい", "不合格の可能性が高い：B2も同じ信号（プロジェクト自身の比率）を、経験的な誤差分布とともに使うため"],
  D3: ["半分の時点で、10〜90%の範囲が80%を意味する。", "c=0.5で、MのP10〜P90的中率が0.70〜0.90", "不明：作業の61%がちょうど予定どおりで、正規分布では表せず、0.90を超える可能性"],
  D4: ["開始前、作業を独立とみなすとリスクを過小評価する。共通効果ではそうならない。", "c=0で、B3のP10〜P90的中率が0.60未満、かつMが0.70〜0.90", "合格"],
  D5: ["4分の1の時点で、すでに参照クラス予測を上回る。", "c=0.25で、Mの平均誤差スコアがB1より小さい", "合格"],
};
type BS = { pinball: number; mdape: number; coverage80: number };
const BSUM = bench.summary as Record<string, Record<string, BS>>;
const BV = bench.verdicts as Record<string, boolean>;

/** The figures behind each real-project test, from benchmark-results.json (never typed by hand). */
function benchLine(id: string, lang: Locale): string {
  const ja = lang === "ja";
  const s = (c: string, m: string) => BSUM[c][m];
  const sc = ja ? "誤差スコア" : "score";
  const cov = ja ? "的中率" : "coverage";
  switch (id) {
    case "D1":
      return `${sc}: M ${f3(s("0.5", "M").pinball)}, B1 ${f3(s("0.5", "B1").pinball)}`;
    case "D2":
      return `${sc}: M ${f3(s("0.5", "M").pinball)}, B2 ${f3(s("0.5", "B2").pinball)}`;
    case "D3":
      return `M ${cov} ${f3(s("0.5", "M").coverage80)}`;
    case "D4":
      return `${cov}: B3 ${f3(s("0", "B3").coverage80)}, M ${f3(s("0", "M").coverage80)}`;
    default:
      return `${sc}: M ${f3(s("0.25", "M").pinball)}, B1 ${f3(s("0.25", "B1").pinball)}`;
  }
}

/** Written after the run (6 Dec 2026), never edited into the frozen plan. */
const LESSON: Record<string, { en: string; ja: string }> = {
  T1: {
    en: "Missed by 0.003. In this world the catalogue was slower than the starting doubt allowed. Next: wider doubt and heavier tails (published activity data: kurtosis about 10).",
    ja: "0.003差で不合格。この世界ではカタログが想定以上に遅く、初期の不確かさの幅に収まりませんでした。次：幅を広げ、裾の重い分布へ（公表データの尖度は約10）。",
  },
  T2: {
    en: "The model reached the noise floor (24.5% against 24.3%). The pass mark, 17.5%, was below what any model can reach here. Next: set accuracy marks against the floor.",
    ja: "モデルは原理的な下限に到達しました（24.5%、下限24.3%）。合格基準17.5%は、どのモデルにも達成できない値でした。次：精度の基準は下限を基準に設定。",
  },
  T3: {
    en: "Records must carry their job: treated as independent, lines of one job made the model too sure. With job ids it passed (0.753).",
    ja: "記録には案件IDが必要です。同じ案件の作業を独立とみなすと、モデルが自信過剰になりました。案件IDありでは0.753で合格。",
  },
  T7: {
    en: "Disruptions the model does not know (5% of lines taking 2-4x) pull the P90 down. Next: a heavy-tail term learned from records.",
    ja: "モデルが知らない突発的な遅れ（作業の5%が2〜4倍）でP90が下がりました。次：記録から学ぶ、裾の重い項。",
  },
  T8: {
    en: "Without job ids the model cannot see spread a job shares. With them it learned 0.63 (true 0.60) and passed (0.770).",
    ja: "案件IDがないと、案件全体で共通のばらつきが見えません。案件IDありでは0.63（真値0.60）を学習し、0.770で合格。",
  },
  T9: {
    en: "Same floor as T2: 20 past jobs bring it within 0.8 points of the floor (25.1% against 24.3%).",
    ja: "T2と同じ下限の問題です。過去20件で下限との差は0.8ポイント（25.1%、下限24.3%）。",
  },
};

const p = (x: number) => `${(x * 100).toFixed(1)}%`;
const f3 = (x: number) => x.toFixed(3);

/** The figures behind each world test, from results.json (never typed by hand). */
function resultLine(id: string, lang: Locale, job: boolean): string | null {
  const k = (w: string, h: number) => metrics[`${w}-H${h}${job ? "-job" : ""}`];
  const ja = lang === "ja";
  const cov = ja ? "的中率" : "coverage";
  switch (id) {
    case "T1":
      return `P80 ${cov} ${f3(k("W1", 0).cov80)}`;
    case "T2":
      return ja ? `誤差 ${p(k("W1", 60).mdape)}（H=0：${p(k("W1", 0).mdape)}、下限 ${p(k("W1", 60).floor)}）` : `typical miss ${p(k("W1", 60).mdape)} (H = 0: ${p(k("W1", 0).mdape)}; floor ${p(k("W1", 60).floor)})`;
    case "T3":
      return `P80 ${cov} ${f3(k("W1", 60).cov80)}`;
    case "T4":
      return ja ? `誤差 ${p(k("W1", 60).mdape)}、歩掛表 ${p(k("W1", 60).tableMdape)}` : `typical miss ${p(k("W1", 60).mdape)}; static table ${p(k("W1", 60).tableMdape)}`;
    case "T5":
      return ja ? `${p(k("W1", 0).tableExceed)}の案件が歩掛表より長い` : `${p(k("W1", 0).tableExceed)} of jobs took longer than the table`;
    case "T6":
      return `P80 ${cov} ${f3(k("W2", 60).cov80)}`;
    case "T7":
      return `P90 ${cov} ${f3(k("W3", 60).cov90)}`;
    case "T8":
      return ja ? `P80 的中率 ${f3(k("W4", 60).cov80)}、学習した共通割合 ${k("W4", 60).rho.toFixed(2)}（真値0.60）` : `P80 coverage ${f3(k("W4", 60).cov80)}; learned shared spread ${k("W4", 60).rho.toFixed(2)} (true 0.60)`;
    case "T9":
      return ja ? `誤差 ${p(k("W1", 20).mdape)}（H=0：${p(k("W1", 0).mdape)}）` : `typical miss ${p(k("W1", 20).mdape)} (H = 0: ${p(k("W1", 0).mdape)})`;
    default:
      return null;
  }
}

function fixedLine(id: string, lang: Locale): string {
  const ja = lang === "ja";
  if (id === "V1") return ja ? "同じシード値で同一、別のシード値で異なる" : "same seed identical; other seed different";
  if (id === "V2") {
    const o = results.overmanning;
    return ja ? `${o.filter((x) => x.pass).length}/${o.length}作業、支払工数 ×${o[0].paidRatio.toFixed(2)}、日数 ×${o[0].daysRatio.toFixed(2)}` : `${o.filter((x) => x.pass).length}/${o.length} tasks; paid hours x${o[0].paidRatio.toFixed(2)}, days x${o[0].daysRatio.toFixed(2)}`;
  }
  if (id === "S1") return ja ? "正しい例3/3が有効、壊れた記録5/5を拒否" : "3/3 examples valid; 5/5 broken records rejected";
  return ja ? "未実施" : "not tested";
}

export async function generateMetadata({ params }: PageProps<"/[lang]/tests">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const L = T[lang === "ja" ? "ja" : "en"];
  return { title: L.metaTitle, description: L.metaDescription, alternates: alternates(lang, "/tests") };
}

function Chip({ passed, label }: { passed: boolean | null; label: string }) {
  const tone = passed === null ? "bg-line text-mute" : passed ? "bg-navy text-white" : "bg-orange text-white";
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12.5px] font-bold ${tone}`}>{label}</span>;
}

export default async function TestsPage({ params }: PageProps<"/[lang]/tests">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const ja = lang === "ja";
  const L = T[ja ? "ja" : "en"];
  const all = results.results as Record<string, { passed: boolean | null }>;
  const withJobs = results.withJobRecords as Record<string, { passed: boolean | null }>;
  const counts = { pass: Object.values(all).filter((r) => r.passed === true).length, fail: Object.values(all).filter((r) => r.passed === false).length, none: Object.values(all).filter((r) => r.passed === null).length };
  const benchPass = Object.values(BV).filter(Boolean).length;
  const benchRun = Object.values(BV).length;
  const methods = ["B0", "B1", "B2", "B3", "M", "Me"];
  const bestAtHalf = methods.reduce((b, m) => (BSUM["0.5"][m].pinball < BSUM["0.5"][b].pinball ? m : b), "B1");
  return (
    <Shell lang={lang} t={t} current="/tests">
      <PageHead lang={lang} t={t} path="/tests" label={L.label} title={L.title} intro={L.intro} />
      <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 lg:py-14">
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            [`${benchPass} / ${benchRun}`, `${L.passed} · ${L.real}`, "text-orange"],
            [String(counts.pass + benchPass), L.passed, "text-navy"],
            [String(counts.fail + benchRun - benchPass), L.failed, "text-orange"],
            [String(counts.none), L.notTested, "text-mute"],
          ].map(([v, label, tone]) => (
            <div key={label} className="rounded-2xl bg-white p-5 ring-1 ring-navy/10">
              <p className={`font-display text-[44px] leading-none ${tone}`}>{v}</p>
              <p className="mt-2 text-[14px] text-mute">{label}</p>
            </div>
          ))}
        </div>

        <h2 id="real" className="font-display mt-12 text-[30px] text-navy sm:text-[36px]">{L.realTitle}</h2>
        <p className="mt-2 max-w-[860px] text-[15px] leading-relaxed text-ink/85">{L.realIntro}</p>
        <div className="mt-5 overflow-x-auto rounded-2xl bg-white ring-1 ring-navy/10">
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-line text-[12.5px] text-mute">
                <th className="px-4 py-3 font-semibold">{L.method}</th>
                <th className="px-4 py-3 font-semibold">{L.pinball}</th>
                <th className="px-4 py-3 font-semibold">{L.mdapeHalf}</th>
                <th className="px-4 py-3 font-semibold">{L.coverHalf}</th>
              </tr>
            </thead>
            <tbody>
              {methods.map((m) => (
                <tr key={m} className={`border-b border-line last:border-0 ${m === bestAtHalf ? "bg-sky" : ""}`}>
                  <td className="px-4 py-2.5 font-semibold text-navy">
                    <span className="font-mono text-[12.5px] text-mute">{m}</span> {L.names[m]}
                    {m === bestAtHalf && <span className="ml-2 rounded-full bg-navy px-2 py-0.5 text-[11.5px] font-bold text-white">{L.best}</span>}
                    {m === "M" && <span className="ml-2 rounded-full bg-orange px-2 py-0.5 text-[11.5px] font-bold text-white">{L.ours}</span>}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[13px]">{["0", "0.25", "0.5"].map((c) => f3(BSUM[c][m].pinball)).join(" / ")}</td>
                  <td className="px-4 py-2.5 font-mono text-[13px]">{p(BSUM["0.5"][m].mdape)}</td>
                  <td className="px-4 py-2.5 font-mono text-[13px]">{f3(BSUM["0.5"][m].coverage80)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-[860px] rounded-xl bg-sky px-5 py-4 text-[15px] leading-relaxed text-navy ring-1 ring-navy/10">
          <b>{L.lesson}: </b>
          {L.realLesson}
        </p>
        <ol className="mt-5 space-y-3">
          {benchPrereg.tests.map((test) => {
            const jaRow = JA_BENCH[test.id];
            return (
              <li key={test.id} id={test.id} className="rounded-2xl bg-white p-5 ring-1 ring-navy/10 sm:p-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[14px] font-bold text-navy">{test.id}</span>
                  <Chip passed={BV[test.id]} label={L.status[String(BV[test.id])]} />
                </div>
                <p className="mt-2 text-[16.5px] font-semibold leading-snug text-navy">{ja ? jaRow[0] : test.claim}</p>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-[14px] leading-relaxed sm:grid-cols-[9rem_1fr]">
                  <dt className="text-mute">{L.mark}</dt>
                  <dd>{ja ? jaRow[1] : test.pass}</dd>
                  <dt className="text-mute">{L.predicted}</dt>
                  <dd>{ja ? jaRow[2] : test.predicted}</dd>
                  <dt className="text-mute">{L.result}</dt>
                  <dd className="font-semibold text-navy">{benchLine(test.id, lang)}</dd>
                </dl>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-[13.5px] leading-relaxed text-mute">{L.explore}</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-mute">
          {L.cite} {ja ? `計画 ${BENCH_COMMIT}（実行前に公開）・実行 ${bench.ranAt.slice(0, 16).replace("T", " ")} UTC・データ SHA-256 ${bench.dataSha256.slice(0, 12)}…` : `Plan ${BENCH_COMMIT} (pushed before the run) · run ${bench.ranAt.slice(0, 16).replace("T", " ")} UTC · data SHA-256 ${bench.dataSha256.slice(0, 12)}…`}
        </p>

        <h2 id="simulated" className="font-display mt-14 text-[30px] text-navy sm:text-[36px]">{L.simTitle}</h2>
        <p className="mt-2 text-[14.5px] text-mute">{L.simulated}</p>

        <ol className="mt-6 space-y-3">
          {prereg.tests.map((test) => {
            const r = all[test.id];
            const j = withJobs[test.id];
            const lesson = LESSON[test.id];
            const jaRow = JA_CLAIM[test.id];
            return (
              <li key={test.id} id={test.id} className="rounded-2xl bg-white p-5 ring-1 ring-navy/10 sm:p-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[14px] font-bold text-navy">{test.id}</span>
                  <Chip passed={r.passed} label={L.status[String(r.passed)]} />
                  {j && j.passed !== r.passed && <Chip passed={j.passed} label={`${L.withJobs}: ${L.status[String(j.passed)]}`} />}
                </div>
                <p className="mt-2 text-[16.5px] font-semibold leading-snug text-navy">{ja ? jaRow[0] : test.claim}</p>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-[14px] leading-relaxed sm:grid-cols-[9rem_1fr]">
                  <dt className="text-mute">{L.mark}</dt>
                  <dd>{ja ? jaRow[1] : test.pass}</dd>
                  <dt className="text-mute">{L.predicted}</dt>
                  <dd>{ja ? jaRow[2] : test.predicted}</dd>
                  <dt className="text-mute">{L.result}</dt>
                  <dd className="font-semibold text-navy">
                    {resultLine(test.id, lang, false) ?? fixedLine(test.id, lang)}
                    {j && <span className="block font-normal text-mute">{L.withJobs}: {resultLine(test.id, lang, true)}</span>}
                  </dd>
                  {lesson && (
                    <>
                      <dt className="text-mute">{L.lesson}</dt>
                      <dd>{ja ? lesson.ja : lesson.en}</dd>
                    </>
                  )}
                </dl>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-[13.5px] text-mute">{L.withJobsNote}</p>

        <details className="mt-8 rounded-xl border border-line bg-white p-5">
          <summary className="cursor-pointer text-[17px] font-semibold text-navy">{L.floorTitle}</summary>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/85">{L.floor}</p>
        </details>
        <details className="mt-3 rounded-xl border border-line bg-white p-5">
          <summary className="cursor-pointer text-[17px] font-semibold text-navy">{L.worldsTitle}</summary>
          <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-ink/85">
            {Object.entries(prereg.worlds).map(([id, text]) => (
              <li key={id}>
                <b className="font-mono text-navy">{id}</b> {text}
              </li>
            ))}
            <li>{prereg.protocol}</li>
            <li className="text-mute">{L.record(results.ranAt.slice(0, 16).replace("T", " "))}</li>
          </ul>
        </details>
        <p className="mt-6">
          <a href={pathFor(lang, "/model#sources")} className="text-[15px] font-semibold text-navy underline underline-offset-4">
            {L.sources}
          </a>
        </p>
      </section>
    </Shell>
  );
}
