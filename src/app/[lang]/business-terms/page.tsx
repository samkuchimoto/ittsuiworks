import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { Card, PageHead, Shell } from "@/components/Shell";
import { Label } from "@/components/Typo";
import { PARTNER_RULES } from "@/lib/jp/copy";
import { jpMeta, jpOnly } from "@/lib/jp/page";
import { EMAIL } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/business-terms">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return jpMeta("/business-terms", JP.meta.termsTitle, "一対ワークスの日本向け法人サービスの利用規約と、個人情報の取扱い。");
}

/**
 * 法人向けサービス利用規約 and 個人情報の取扱い for the Japan platform (28 Nov 2026). Separate from /terms and /privacy,
 * which keep covering the US services unchanged. REVIEW: a Japanese lawyer confirms the whole text, and adds the
 * governing law and court, before the transaction workflows (JP_MATCHING) are switched on (deliberately not chosen here).
 */
const ARTICLES: { h: string; p: string[] }[] = [
  { h: "第1条（適用）", p: ["本規約は、Kuchimoto LLC（以下「当社」）が運営する一対ワークスの日本向け法人サービス（以下「本サービス」）の利用に適用されます。"] },
  { h: "第2条（ご利用いただける方）", p: ["本サービスは、日本国内で事業を営む法人および個人事業主、ならびに日本での協業を希望する海外の企業（紹介・代理店パートナーとしてのお申し込みに限ります）が、事業のために利用するものです。事業以外の目的でのご利用はできません。"] },
  {
    h: "第3条（登録と確認）",
    p: [
      "登録者は、事実に基づく情報を登録し、変更があった場合は速やかに更新するものとします。",
      "当社は、法人番号、ご担当者、保険、許可・登録などを確認し、その結果を「確認済み」「未確認」として表示します。確認は、表示時点で当社が確認した事実を示すもので、登録者の業務の内容や法令への適合を保証するものではありません。",
      "当社は、登録内容が事実と異なる場合、本規約に違反した場合その他当社が不適当と判断した場合、登録を停止し、または見送ることができます。",
    ],
  },
  {
    h: "第4条（本サービスの内容）",
    p: [
      "本サービスは、案件のご案内、関心の表明、メッセージ、見積、合意内容の記録、請求書の作成と入金確認の記録の機能を提供します。",
      "これらの機能は順次提供します。案件のご相談、協力会社とパートナーのご登録の受付と確認以外の機能は、当社が本サービス上で提供の開始をお知らせした時点から利用できます。",
      "見積の承諾と受注の確定による契約は、発注企業と協力会社の間で直接成立します。当社は契約の当事者ではなく、工事や業務は、必要な許可を持つ協力会社が自らの責任で行います。",
      "建設工事に該当する場合、当事者は、建設業法に定める事項を記載した契約書面を別途取り交わすものとします。",
    ],
  },
  {
    h: "第5条（禁止事項）",
    p: [
      "登録者は、次の行為をしてはなりません。(1) 虚偽の登録または依頼 (2) 労働者派遣、労働者供給、職業紹介に当たる依頼、応募または取引（請負や業務委託の形式をとるものを含みます） (3) 必要な許可・登録を持たずに行う工事の受注 (4) 法令で禁止された一括下請負その他の法令違反 (5) 他の登録者のダッシュボードのリンクの不正な利用 (6) 反社会的勢力への利益供与その他の関与 (7) 本サービスの運営を妨げる行為",
    ],
  },
  { h: "第6条（情報の開示）", p: ["発注企業の社名は、協力会社が関心を表明した後に、双方のご連絡先は、受注の確定後に、それぞれ相手方に表示されます。"] },
  { h: "第7条（料金）", p: ["現在、本サービスの利用に料金はかかりません。手数料などが生じる場合は、事前に書面でご提示し、合意をいただいた場合にのみ発生します。"] },
  { h: "第8条（代金のお支払い）", p: ["工事代金その他の代金は、協力会社が発注企業に直接請求し、発注企業は協力会社に直接支払います。当社が代金を受け取り、または支払うことはありません。"] },
  { h: "第9条（紹介・代理店パートナー）", p: PARTNER_RULES },
  {
    h: "第10条（反社会的勢力の排除）",
    p: ["登録者は、自らおよびその役員が反社会的勢力に該当せず、これと関与しないことを表明し、保証します。これに反することが判明した場合、当社は事前の通知なく登録を停止し、取引への関与を中止できます。"],
  },
  {
    h: "第11条（免責）",
    p: ["当社は、案件の成立、取引の相手方の信用、協力会社の業務の結果を保証しません。当社は、当社の故意または重大な過失による場合を除き、登録者間の取引に関して生じた損害について責任を負いません。"],
  },
  { h: "第12条（リンクの管理）", p: ["ダッシュボードのリンクは、パスワードと同様に社内で適切に管理してください。第三者に知られた可能性がある場合は、ダッシュボードから再発行してください。"] },
  { h: "第13条（規約の変更）", p: ["当社は本規約を変更することがあります。変更後の規約は、本ページに掲載した時点から適用されます。"] },
];

const PRIVACY: { h: string; p: string }[] = [
  { h: "取得する情報", p: "会社情報（会社名、法人番号、所在地、電話番号、ウェブサイト）、ご担当者の氏名・フリガナ・役職・メールアドレス・電話番号、対応分野・地域・許可・資格・保険・体制、アップロードされた書類、案件の内容、メッセージ、見積、合意内容、請求書と入金確認の記録、請求書に記載する振込先、LINEと連携した場合のLINEのユーザーID。" },
  { h: "利用目的", p: "登録内容の確認、案件のご案内と取引の記録、取引の相手方への必要な範囲での表示、ご連絡と通知、不正の防止、法令に基づく対応。" },
  { h: "第三者への提供", p: "取引の相手方への表示（社名は関心表明の後、連絡先は受注確定の後）と、紹介・代理店パートナーの紹介リンクから届いたご相談・ご登録についてそのパートナーへの社名と進捗状況の表示を除き、法令に基づく場合を除いて、本人の同意なく第三者に提供しません。個人情報を販売することはありません。" },
  {
    h: "委託と外国にある第三者",
    p: "当社は米国の法人であり、次の事業者に情報の取り扱いを委託しています。Vercel Inc.（米国、ホスティング）、Neon（米国、データベース）、Resend（米国、メール送信）、AI機能を利用する場合はAnthropic PBC（米国、内容の整理・翻訳）、LINE連携を利用する場合はLINEヤフー株式会社（日本、通知）。米国には、日本の個人情報保護法に相当する包括的な連邦法はなく、分野ごとの連邦法と州法によって保護されています。当社は、これらの事業者との契約により安全管理を求めています。",
  },
  { h: "安全管理", p: "通信の暗号化、推測できない専用リンクと再発行、管理画面の認証、アクセスの記録、ご連絡先の段階的な開示などにより、情報を保護しています。" },
  { h: "保存期間", p: "最後のお取引またはご連絡から24か月間保存し、その後削除します。ただし、見積書、請求書、合意内容の記録は、当事者が確認できるよう、取引の完了から7年間保存します。" },
  { h: "開示等のご請求", p: `ご自身の情報の開示、訂正、削除、利用停止は、${EMAIL} までご請求ください。` },
];

export default async function BusinessTerms({ params }: PageProps<"/[lang]/business-terms">) {
  const { lang } = await params;
  jpOnly(lang);
  const t = getDictionary("ja");
  return (
    <Shell lang="ja" t={t}>
      <PageHead lang="ja" t={t} path="/" label="利用規約" title="法人向けサービス利用規約" intro="一対ワークスの日本向け法人サービス（案件のご相談、協力会社登録、紹介・代理店パートナー）に適用されます。" />
      <section className="mx-auto max-w-[1000px] space-y-14 px-4 py-12 sm:px-8 lg:py-16">
        <Card>
          <div className="space-y-7">
            {ARTICLES.map((a) => (
              <div key={a.h}>
                <h2 className="text-[17px] font-bold text-navy">{a.h}</h2>
                {a.p.map((p) => (
                  <p key={p} className="mt-2 text-[15px] leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </Card>
        <div id="privacy" className="scroll-mt-24">
          <Label>個人情報の取扱い</Label>
          <h2 className="font-display mt-4 text-[30px] text-navy">個人情報の取扱い（法人向けサービス）</h2>
          <Card className="mt-6">
            <dl className="space-y-6">
              {PRIVACY.map((s) => (
                <div key={s.h}>
                  <dt className="text-[16px] font-bold text-navy">{s.h}</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed">{s.p}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </section>
    </Shell>
  );
}
