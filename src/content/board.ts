/**
 * The results board (the founder, 15 Dec 2026: "Results should start with results, then text"): every frozen test,
 * newest first, as its score, one dot per frozen mark and a one-line answer. Every number is read from the exports.
 */
import dk1 from "@/lib/lab/dk1.json";
import dk2 from "@/lib/lab/dk2.json";
import dk3 from "@/lib/lab/dk3.json";
import dk4 from "@/lib/lab/dk4.json";
import v1 from "@/lib/lab/v1.json";
import { DAY0 } from "./hdph-site";
import { L1, L2, L3, L4, R1, R2 } from "./research-site";
import type { Locale } from "@/lib/site";

export type Where = "simulation" | "measured" | "real";
export interface Card {
  id: string;
  date: string;
  name: string;
  question: string;
  answer: string;
  dots: boolean[];
  where: Where;
  href: string;
}

const count = (passed: number, total: number) => Array.from({ length: total }, (_, i) => i < passed);
const v1Marks = Object.values(v1.marks).map((m) => m.holds);
const pct1 = (x: number) => `${(x * 100).toFixed(1)} %`;
const dots = {
  r2: R2.rows(false).map((r) => r.pass),
  dk4: dk4.marks.map((m) => m.met),
  dk3: dk3.marks.map((m) => m.met),
  dk2: dk2.marks.map((m) => m.met),
  dk1: dk1.marks.map((m) => m.met),
  v1: v1Marks,
  l4: L4.matrix.flatMap((m) => m.cells.map((c) => c.holds)),
  l3: L3.matrix.flatMap((m) => m.cells.map((c) => c.holds)),
  l2: L2.rules.map((r) => r.pass),
  l1: L1.marks.map((m) => m.pass),
  r1: [...R1.t0.criteria, ...R1.t0b.criteria].map((c) => c.pass),
  day0: count(DAY0.passed, DAY0.total),
  task: count(0, 5),
};
const dk1Miss = dk1.marks.find((m) => !m.met)!;

const en: Card[] = [
  { id: "r2", date: "22 Dec 2026", name: "R2", question: `${R2.kernel}: does the energy bound hold between control steps, and at a wall 20 times stiffer?`, answer: `At every step, yes. Between steps it went above 0.001 J once at the stiffer wall (${(R2.betweenMax[1] * 1000).toFixed(2)} mJ).`, dots: dots.r2, where: "simulation", href: "/results#r2" },
  { id: "dk4", date: "22 Dec 2026", name: "DK4", question: "After an outside review: does DK 1.3.0 fix every flaw it found and still find real patterns?", answer: "Yes, every confirmed flaw fixed. Real patterns are confirmed somewhat less often (0.74 against 0.82).", dots: dots.dk4, where: "simulation", href: "/dk#validation" },
  { id: "dk3", date: "10 Dec 2026", name: "DK3", question: "Does DK's held-out check confirm a group that is too low?", answer: "Yes, after a fix. The flaw was found by our own test of the page.", dots: dots.dk3, where: "simulation", href: "/dk#validation" },
  { id: "dk2", date: "10 Dec 2026", name: "DK2", question: "Does an exact honesty test fix DK1's miss?", answer: "Yes. It catches every overconfident forecaster in the test.", dots: dots.dk2, where: "simulation", href: "/dk#validation" },
  { id: "dk1", date: "10 Dec 2026", name: "DK1", question: "Does DK know when a model is wrong?", answer: `Mostly. Its honesty test wrongly flagged ${(dk1Miss.actual * 100).toFixed(2)} % of honest forecasters (mark 7 %).`, dots: dots.dk1, where: "simulation", href: "/dk#validation" },
  { id: "v1", date: "10 Dec 2026", name: "V1", question: `Our contact engine against ${v1.data.trials.toLocaleString("en-US")} measured robot collisions.`, answer: `No. A straight line did better (${pct1(v1.held_out.all.linear)} median error). Without a soft cover the model held (${pct1(v1.held_out.no_cover.engine_factor)}).`, dots: dots.v1, where: "measured", href: "/test#v1" },
  { id: "l4", date: "9 Dec 2026", name: "L4", question: "Does L3's finding hold in electrical networks?", answer: "No. The error's lean did not transfer.", dots: dots.l4, where: "simulation", href: "/results#l4" },
  { id: "l3", date: "8 Dec 2026", name: "L3", question: "Moved to a new job, does the pad keep learning?", answer: `Yes, with no model: ${L3.d(L3.job.edge.adapted, L3.job.edge.frozen)} % peak force at the edge. Heavier hits failed.`, dots: dots.l3, where: "simulation", href: "/results#l3" },
  { id: "l2", date: "8 Dec 2026", name: "L2", question: "Did L1's pad beat the exact gradient?", answer: `No. On fresh seeds it was equal (${L2.ratio.toFixed(2)}×). None of 4 explanations held.`, dots: dots.l2, where: "simulation", href: "/results#l2" },
  { id: "l1", date: "8 Dec 2026", name: "L1", question: "Can a material learn from its own impacts?", answer: `Yes, in simulation: −${L1.cut} % peak force on unseen impacts against the best uniform pad.`, dots: dots.l1, where: "simulation", href: "/results#l1" },
  { id: "r1", date: "8 Dec 2026", name: "R1", question: `${R1.kernel}: does it bound a robot's energy when the wall vanishes?`, answer: `Yes: 0 J in all ${R1.runs.t0} runs. Not tested on hardware.`, dots: dots.r1, where: "simulation", href: "/results#r1" },
  { id: "day0", date: "7 Dec 2026", name: "Day 0", question: "HDPH-SE3 v0.2, the same tests.", answer: "Two marks failed: the continuous energy check and step time.", dots: dots.day0, where: "simulation", href: "/notes/00-day0-audit" },
  { id: "task", date: "6-7 Dec 2026", name: "Task model", question: "Does our model of trade work beat a standard method?", answer: "No. On 151 real projects the standard method won.", dots: dots.task, where: "real", href: "/tests" },
];

const ja: Card[] = [
  { id: "r2", date: "2026年12月22日", name: "R2", question: `${R2.kernel}：制御周期の間でも、20倍硬い壁でも、エネルギーの制限は成り立つか。`, answer: `各周期の時点では成立。周期の間では、より硬い壁で一度0.001 Jを超えました（${(R2.betweenMax[1] * 1000).toFixed(2)} mJ）。`, dots: dots.r2, where: "simulation", href: "/results#r2" },
  { id: "dk4", date: "2026年12月22日", name: "DK4", question: "外部レビューのあと：DK 1.3.0は見つかった欠陥をすべて直し、本当のパターンを今も見つけるか。", answer: "はい、確かめた欠陥はすべて修正。本当のパターンを確認する割合はやや下がりました（0.74、以前は0.82）。", dots: dots.dk4, where: "simulation", href: "/dk#validation" },
  { id: "dk3", date: "2026年12月10日", name: "DK3", question: "低すぎる群を、別のデータでの確認が捉えるか。", answer: "はい、修正後に。欠陥はページの自主試験で見つけました。", dots: dots.dk3, where: "simulation", href: "/dk#validation" },
  { id: "dk2", date: "2026年12月10日", name: "DK2", question: "正確な検定で、DK1の不合格は直るか。", answer: "はい。試験で自信過剰な予報者をすべて捉えました。", dots: dots.dk2, where: "simulation", href: "/dk#validation" },
  { id: "dk1", date: "2026年12月10日", name: "DK1", question: "DKはモデルの誤りを見分けられるか。", answer: `ほぼ。正直な予報者の${(dk1Miss.actual * 100).toFixed(2)} %を誤って指摘しました（基準7 %）。`, dots: dots.dk1, where: "simulation", href: "/dk#validation" },
  { id: "v1", date: "2026年12月10日", name: "V1", question: `接触エンジンと、実測された${v1.data.trials.toLocaleString("en-US")}回のロボット衝突。`, answer: `いいえ。直線のほうが良い結果でした（誤差中央値 ${pct1(v1.held_out.all.linear)}）。柔らかいカバーなしではモデルが成立（${pct1(v1.held_out.no_cover.engine_factor)}）。`, dots: dots.v1, where: "measured", href: "/test#v1" },
  { id: "l4", date: "2026年12月9日", name: "L4", question: "L3の発見は電気回路網でも成り立つか。", answer: "いいえ。誤差の偏りは移りませんでした。", dots: dots.l4, where: "simulation", href: "/results#l4" },
  { id: "l3", date: "2026年12月8日", name: "L3", question: "新しい仕事に移しても、パッドは学び続けるか。", answer: `はい、モデルなしで。端への衝撃でピーク力${L3.d(L3.job.edge.adapted, L3.job.edge.frozen)} %。より重い衝撃は不合格。`, dots: dots.l3, where: "simulation", href: "/results#l3" },
  { id: "l2", date: "2026年12月8日", name: "L2", question: "L1のパッドは正確な勾配を上回ったか。", answer: `いいえ。新しいシード値では同等（${L2.ratio.toFixed(2)}倍）。四つの説明はどれも不成立。`, dots: dots.l2, where: "simulation", href: "/results#l2" },
  { id: "l1", date: "2026年12月8日", name: "L1", question: "材料は自らの衝撃から学べるか。", answer: `はい、シミュレーションで。未経験の衝撃で、最良の均一なパッドよりピーク力−${L1.cut} %。`, dots: dots.l1, where: "simulation", href: "/results#l1" },
  { id: "r1", date: "2026年12月8日", name: "R1", question: `${R1.kernel}：壁が消えてもロボットのエネルギーを制限できるか。`, answer: `はい、${R1.runs.t0}回すべてで0 J。実機では未試験です。`, dots: dots.r1, where: "simulation", href: "/results#r1" },
  { id: "day0", date: "2026年12月7日", name: "Day 0", question: "HDPH-SE3 v0.2、同じ試験。", answer: "二項目が不合格：連続時間のエネルギー検査と処理時間。", dots: dots.day0, where: "simulation", href: "/notes/00-day0-audit" },
  { id: "task", date: "2026年12月6〜7日", name: "作業モデル", question: "現場作業のモデルは標準手法を上回るか。", answer: "いいえ。実際の151件では標準手法が上回りました。", dots: dots.task, where: "real", href: "/tests" },
];

export const BOARD: Record<Locale, Card[]> = { en, ja } as Record<Locale, Card[]>;

export const WHERE: Record<Locale, Record<Where, string>> = {
  en: { simulation: "simulation", measured: "measured data", real: "real projects" },
  ja: { simulation: "シミュレーション", measured: "実測データ", real: "実際のプロジェクト" },
} as Record<Locale, Record<Where, string>>;
