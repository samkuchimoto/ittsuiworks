import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead, Shell } from "@/components/Shell";
import { Cta } from "@/components/Typo";
import { getDictionary } from "@/content";
import { EXAMPLES, PROTOCOL_ID } from "@/lib/taskmodel/protocol";
import { alternates } from "@/lib/seo";
import { isLocale, pathFor } from "@/lib/site";

const T = {
  en: {
    metaTitle: "Trade-work recording protocol 0.1 | Ittsui Works",
    metaDescription: "How a licensed trade task is recorded so robot and AI teams can use it: consent first, pseudonymous workers, synchronized views, segments labelled with the task model's subtasks, a quality gate. JSON Schema and validator.",
    label: `Protocol ${PROTOCOL_ID}`,
    title: "How trade work is recorded for robots and AI.",
    intro: "One licensed task, recorded so a robot or AI team can use it, and so the task model can learn from it.",
    holdsTitle: "A record holds",
    holds: [
      ["Task", "Catalogue id, description, trade."],
      ["Site", "Country, facility, the same conditions the model uses."],
      ["Worker", "A pseudonym, never a name. Licence checked on the public register when the task needs one."],
      ["Consent", "Signed before recording, revocable, with the worker's share written down."],
      ["Capture", "Head-mounted, fixed or hand view at 24 fps or more; audio, motion and force when present; one sync mark."],
      ["Segments", "Each stretch of time labelled with the subtask, human / machine-assisted / machine candidate, the reason, and done / rework / abandoned."],
      ["Outcome", "What success means for this task, whether it was inspected, paid hours, crew."],
      ["Privacy", "Other faces, screens with client data and location removed before release."],
    ],
    gateTitle: "The quality gate refuses a record when",
    gate: [
      "consent was signed after recording started, or cannot be withdrawn;",
      "a licensed task has no verified licence;",
      "segments overlap or fall outside the recording;",
      "a label is not in the protocol's lists;",
      "a face, a client screen or the location is still visible.",
    ],
    status: "No recording exists yet. The validator passed its test (S1); agreement between two annotators is not tested yet (N2).",
    downloads: "Files and endpoints",
    schema: "JSON Schema (draft 2020-12)",
    examples: "Three valid example records",
    validate: "Validator: POST a record, get its problems",
    example: "Example record",
    order: "License the protocol or run a pilot",
  },
  ja: {
    metaTitle: "作業記録プロトコル 0.1｜一対ワークス",
    metaDescription: "資格の要る作業を、ロボットやAIのチームが使える形で記録する方法。録画前の同意、仮名、同期した視点、作業モデルと同じ区分のラベル、品質チェック。JSONスキーマと検証API。",
    label: `プロトコル ${PROTOCOL_ID}`,
    title: "ロボットとAIのための、作業の記録方法。",
    intro: "資格の要る作業を1件ずつ、ロボットやAIのチームが使える形で、また作業モデルが学習できる形で記録します。",
    holdsTitle: "記録に含めるもの",
    holds: [
      ["作業", "カタログID、内容、業種。"],
      ["現場", "国、施設の種類、モデルと同じ現場条件。"],
      ["作業者", "仮名のみ（実名は使いません）。資格が要る作業では、公的な登録で資格を確認。"],
      ["同意", "録画前に署名。撤回でき、作業者への分配条件を書面に記載。"],
      ["撮影", "頭部・固定・手元の視点、毎秒24コマ以上。音声・動き・力のデータは可能な場合。同期の合図を1つ。"],
      ["区間", "時間ごとに、作業の細目、人／機械が補助／機械化の候補、その理由、完了／手戻り／中止をラベル付け。"],
      ["結果", "この作業の成功の定義、検査の有無、支払工数、人数。"],
      ["プライバシー", "公開前に、他の人の顔、顧客情報が映る画面、位置情報を削除。"],
    ],
    gateTitle: "品質チェックで不合格となる記録",
    gate: [
      "録画開始後に同意が署名された、または撤回できない；",
      "資格の要る作業で、資格が確認されていない；",
      "区間が重なる、または録画の範囲外；",
      "ラベルがプロトコルの一覧にない；",
      "顔、顧客の画面、位置情報が残っている。",
    ],
    status: "記録はまだありません。検証プログラムは試験S1に合格しました。2人の注釈者の一致度（N2）は未実施です。",
    downloads: "ファイルとAPI",
    schema: "JSONスキーマ（draft 2020-12）",
    examples: "正しい記録の例（3件）",
    validate: "検証API：記録をPOSTすると問題点を返します",
    example: "記録の例",
    order: "プロトコルのライセンス・パイロットのご依頼",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/protocol">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const L = T[lang === "ja" ? "ja" : "en"];
  return { title: L.metaTitle, description: L.metaDescription, alternates: alternates(lang, "/protocol") };
}

/** The trade-work recording protocol 0.1 (src/lib/taskmodel/protocol.ts), 6 Dec 2026. */
export default async function ProtocolPage({ params }: PageProps<"/[lang]/protocol">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const L = T[lang === "ja" ? "ja" : "en"];
  return (
    <Shell lang={lang} t={t} current="/protocol">
      <PageHead lang={lang} t={t} path="/protocol" label={L.label} title={L.title} intro={L.intro} />
      <section className="mx-auto grid max-w-[1280px] gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:py-14">
        <div>
          <h2 className="font-display text-[30px] text-navy sm:text-[36px]">{L.holdsTitle}</h2>
          <dl className="mt-5 divide-y divide-line rounded-2xl bg-white ring-1 ring-navy/10">
            {L.holds.map(([k, v]) => (
              <div key={k} className="grid gap-1 px-5 py-4 sm:grid-cols-[8.5rem_1fr]">
                <dt className="text-[15px] font-semibold text-navy">{k}</dt>
                <dd className="text-[15px] leading-relaxed text-ink/85">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-6">
          <div className="rounded-2xl bg-navy p-6 text-white">
            <h2 className="text-[17px] font-semibold text-amber">{L.gateTitle}</h2>
            <ul className="mt-3 space-y-1.5 text-[15px] leading-relaxed text-white/90">
              {L.gate.map((g) => (
                <li key={g}>· {g}</li>
              ))}
            </ul>
          </div>
          <p className="rounded-xl bg-sky px-5 py-4 text-[15px] leading-relaxed text-navy ring-1 ring-navy/10">{L.status}</p>
          <div>
            <h2 className="text-[17px] font-semibold text-navy">{L.downloads}</h2>
            <ul className="mt-3 space-y-2 text-[15px]">
              <li>
                <a href="/api/v1/model/schema" className="font-semibold text-navy underline underline-offset-4">{L.schema}</a>
              </li>
              <li>
                <a href="/api/v1/protocol/validate" className="font-semibold text-navy underline underline-offset-4">{L.examples}</a>
              </li>
              <li className="text-mute">
                {L.validate}: <code className="font-mono text-[13px] text-navy">POST /api/v1/protocol/validate</code>
              </li>
            </ul>
          </div>
          <Cta href={pathFor(lang, "/model#order")}>{L.order}</Cta>
        </div>
      </section>
      <section className="mx-auto max-w-[1280px] px-4 pb-14 sm:px-8">
        <details className="rounded-xl border border-line bg-white p-5">
          <summary className="cursor-pointer text-[17px] font-semibold text-navy">{L.example}</summary>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-navy-deep p-4 text-[12px] leading-relaxed text-white/90">{JSON.stringify(EXAMPLES[0], null, 2)}</pre>
        </details>
      </section>
    </Shell>
  );
}
