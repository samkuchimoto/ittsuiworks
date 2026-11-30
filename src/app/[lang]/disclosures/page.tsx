import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { JAPAN_SHORTLIST } from "@/content/deal";
import { JP, JP_FEES } from "@/content/jp-platform";
import { Card, PageHead, Shell } from "@/components/Shell";
import { Label } from "@/components/Typo";
import { ANTISOCIAL_POLICY } from "@/lib/jp/copy";
import { jpMeta, jpOnly } from "@/lib/jp/page";
import { EMAIL } from "@/lib/site";
import { REGISTRATION, REPRESENTATIVE } from "@/content/jp-platform";
import { jpMatchingOn } from "@/lib/jp/flags";

export async function generateMetadata({ params }: PageProps<"/[lang]/disclosures">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return jpMeta("/disclosures", JP.meta.disclosuresTitle, "一対ワークスの運営者、サービスの内容、料金、お支払い、当社が行わないこと、反社会的勢力に対する基本方針。");
}


/**
 * 事業者情報・取引に関する表示 and 反社会的勢力に対する基本方針 (28 Nov 2026). Business to business, so the 特定商取引法
 * page is not required as such; this states the same facts for trust. The representative is the name kuchimoto.com
 * already publishes (Samuel, 29 Nov 2026: "display ... the representative's name"); JP_REPRESENTATIVE overrides it. No
 * Japanese phone number exists, so none is shown unless Samuel sets JP_PHONE. REVIEW: native and legal reading.
 */
export default async function Disclosures({ params }: PageProps<"/[lang]/disclosures">) {
  const { lang } = await params;
  jpOnly(lang);
  const t = getDictionary("ja");
  const reg = process.env.JP_KUCHIMOTO_INVOICE_REG ?? "";
  const rows: [string, string][] = [
    ["サービスの名称", "一対ワークス（Ittsui Works）"],
    ["運営者", "Kuchimoto LLC（米国ワイオミング州の有限責任会社）"],
    ["代表者", process.env.JP_REPRESENTATIVE || REPRESENTATIVE],
    ["登記", REGISTRATION],
    ["所在地", "30 N Gould St, Ste R, Sheridan, WY 82801, USA"],
    ["日本国内の拠点", "ありません（オンラインで対応しています）"],
    ["電話番号", process.env.JP_PHONE || "日本国内の電話番号はありません。お問い合わせはメールで承ります。"],
    ["メールアドレス", EMAIL],
    [
      "サービスの内容",
      jpMatchingOn()
        ? "法人間の案件のご案内と、見積、メッセージ、合意内容、請求書、入金確認の記録のためのオンラインサービス（日本）"
        : "法人間の案件のご相談、協力会社とパートナーのご登録の受付と確認、担当者による確認済みの協力会社のご紹介（日本）。見積、合意内容、請求書、入金確認をオンラインで記録する機能は、取引に関する書面の専門家による確認の後に開始します。",
    ],
    ["ご利用いただける方", "日本国内で事業を営む法人および個人事業主、ならびに日本での協業を希望する海外の企業（事業のためのご利用に限ります）"],
    [
      "料金",
      `発注企業：無料（ご相談、協力会社のご紹介、見積の受け取り）。協力会社：当社がご紹介した発注企業からご入金があったときだけ、ご入金額（消費税抜き）の${JP_FEES.rate}%（ご紹介の日から${JP_FEES.months}か月以内のご契約が対象）。海外の企業向けの日本の協力会社の候補のご提示：固定料金US$${JAPAN_SHORTLIST.usd.toLocaleString("en-US")}（候補${JAPAN_SHORTLIST.companies}社のご提示の後に請求、ご依頼内容のご確認から${JAPAN_SHORTLIST.businessDays}営業日以内に${JAPAN_SHORTLIST.companies}社に満たない場合は無料）。紹介・代理店パートナーへの報酬：当社が受け取った料金の${JP_FEES.partnerShare}%。同じ案件で、発注側と受注側の両方から料金をいただくことはありません。`,
    ],
    ...JP.fees.rows,
    ["工事代金のお支払い", "協力会社が発注企業に直接ご請求し、請求書に記載の協力会社の口座へ銀行振込でお支払いいただきます。当社が代金をお預かりすることはありません。振込手数料の負担は、当事者間のお取り決めによります。"],
    ["当社の請求書", reg ? `適格請求書発行事業者 登録番号 ${reg}` : "当社は、適格請求書発行事業者の登録をしていません。"],
    ["日本での許認可", "当社は、建設業許可、労働者派遣事業の許可、職業紹介事業の許可を保有していません。工事は、必要な許可を持つ協力会社が、発注企業との直接の契約に基づいて行います。"],
    ["当社が行わないこと", "労働者派遣、日本国内での職業紹介、工事の施工、工事代金のお預かり"],
    ["契約の当事者", "見積の承諾と受注の確定による契約は、発注企業と協力会社の間で成立します。当社は契約の当事者ではありません。"],
    ["個人情報", "「法人向けサービス利用規約」の「個人情報の取扱い」をご覧ください。"],
  ];
  return (
    <Shell lang="ja" t={t}>
      <PageHead lang="ja" t={t} path="/japan" label="事業者情報" title="事業者情報・取引に関する表示" />
      <section className="mx-auto max-w-[1000px] space-y-14 px-4 py-12 sm:px-8 lg:py-16">
        <dl className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          {rows.map(([k, v]) => (
            <div key={k} className="grid border-b border-line last:border-b-0 sm:grid-cols-[220px_1fr]">
              <dt className="bg-sky px-6 pb-1 pt-4 text-[14.5px] font-bold text-navy sm:py-5">{k}</dt>
              <dd className="px-6 pb-4 pt-1 text-[15px] leading-relaxed sm:py-5">
                {k === "個人情報" ? (
                  <a href="/ja/business-terms#privacy" className="font-semibold text-navy underline underline-offset-4">
                    {v}
                  </a>
                ) : (
                  v
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div id="antisocial" className="scroll-mt-24">
          <Label>反社会的勢力の排除</Label>
          <h2 className="font-display mt-4 text-[30px] text-navy">反社会的勢力に対する基本方針</h2>
          <Card className="mt-6">
            <ol className="list-decimal space-y-3 pl-5 text-[15px] leading-relaxed">
              {ANTISOCIAL_POLICY.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
          </Card>
        </div>
      </section>
    </Shell>
  );
}
