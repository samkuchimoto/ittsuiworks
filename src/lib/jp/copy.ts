/**
 * The Japanese words the parties see for statuses, and the shared legal lines (28 Nov 2026). Safe for pages and
 * emails. Lines marked REVIEW are to be confirmed by a Japanese lawyer or 行政書士 before the transaction workflows (JP_MATCHING) go on; the
 * admin page lists them (JP_REVIEW).
 */
import { JP_FEES } from "@/content/jp-platform";

export const ORG_STAGE: Record<string, string> = {
  received: "登録受付",
  verifying: "書類確認中",
  verified: "確認済み",
  active: "提携中",
  suspended: "一時停止中",
  declined: "見送り",
};

export const PROJECT_STAGE: Record<string, string> = {
  received: "受付済み",
  reviewing: "内容を確認中",
  open: "協力会社へご案内中",
  agreed: "受注確定",
  completed: "完了",
  closed: "終了",
  hold: "一般のお問い合わせとして受付",
};

export const OFFER_STATUS: Record<string, string> = {
  offered: "ご案内中（未回答）",
  interested: "関心あり",
  declined: "辞退",
  quoted: "見積提出済み",
  selected: "受注確定",
  not_selected: "今回は見送り",
  withdrawn: "案件終了",
};

export const QUOTE_STATUS: Record<string, string> = { submitted: "ご検討中", accepted: "承諾済み", declined: "辞退", withdrawn: "取り下げ", superseded: "差し替え済み", expired: "有効期限切れ" };
export const AGREEMENT_STATUS: Record<string, string> = { pending_contractor: "協力会社の受注確定待ち", agreed: "合意済み", cancelled: "取消", completed: "完了" };
export const INVOICE_STATUS: Record<string, string> = { issued: "お支払い待ち", paid: "入金確認済み", void: "取消" };

/** What a registrant declares at registration (stored word for word as the consent text). REVIEW */
export const DECLARATION_ORG =
  "登録内容が事実であること、自社および役員が反社会的勢力に該当せず関与もしないこと、ならびに「法人向けサービス利用規約」と「個人情報の取扱い」に同意します。登録した会社情報と確認状況は、案件をご案内する発注企業に表示されることがあります。";
/** A business also agrees the fee at registration (30 Nov 2026); the introduction email confirms it again. REVIEW */
export const DECLARATION_CONTRACTOR = `${DECLARATION_ORG}当社がご紹介した発注企業とのご契約（ご紹介の日から${JP_FEES.months}か月以内に結ばれたもの）でご入金があったときは、当社に報告し、ご入金額（消費税抜き）の${JP_FEES.rate}%を料金としてお支払いすることに同意します（料金の条件 ${JP_FEES.version}版）。`;
export const DECLARATION_PROJECT =
  "ご相談内容が実在する業務に関するものであり、自社として依頼する権限があること、ならびに「法人向けサービス利用規約」と「個人情報の取扱い」に同意します。内容は、担当者の確認後、条件に合う確認済みの協力会社にご案内します（連絡先は受注確定まで開示しません）。";
/** The same, while introductions are made by a person (JP_MATCHING off, 29 Nov 2026). REVIEW */
export const DECLARATION_PROJECT_NOW =
  "ご相談内容が実在する業務に関するものであり、自社として依頼する権限があること、ならびに「法人向けサービス利用規約」と「個人情報の取扱い」に同意します。内容は担当者が確認し、条件に合う確認済みの協力会社をご紹介する場合は、事前に了承をいただいてから連絡先をお伝えします。";
export const DECLARATION_AGENT_PROJECT = "この案件を登録することについて、発注企業のご担当者から了承を得ています。";

/** On every agreement record and quote: who the parties are and what the platform is. REVIEW */
export const AGREEMENT_NOTE = [
  "本記録は、発注企業と協力会社の間で合意された取引条件を、一対ワークス上の操作に基づき記録したものです。",
  "契約の当事者は発注企業と協力会社であり、一対ワークス（Kuchimoto LLC）は契約の当事者ではありません。",
  "本件は、協力会社が自らの責任で作業員を指揮命令して業務を完成させる請負、または業務委託として行うものであり、労働者派遣ではありません。",
  "建設工事に該当する場合は、建設業法第19条に定める事項を記載した契約書面を、当事者間で別途取り交わしてください。",
];
/** Added to an agreement when the business has no employees (フリーランス・事業者間取引適正化等法). REVIEW */
export const FREELANCE_NOTE =
  "協力会社が従業員を使用しない個人事業主等である場合、発注企業は、フリーランス・事業者間取引適正化等法に基づき、業務の内容、報酬の額、支払期日などの取引条件を明示する必要があります。本記録はその明示に用いることができます。支払期日は、給付を受領した日から60日以内の日としてください。";

/** What a referral or agency partner may and may not do (permanent-establishment and placement-law guardrails). REVIEW */
export const PARTNER_RULES = [
  "パートナーは、一対ワークスおよびKuchimoto LLCを代理して契約を締結する権限を持ちません。契約は、発注企業と協力会社の間で直接締結されます。",
  `パートナーへの報酬は、パートナー契約書で合意した条件（標準は、ご紹介いただいたお取引で当社が受け取った料金の${JP_FEES.partnerShare}%）に基づき、法人間の請負・業務委託の取引に対してのみ発生します。人材の紹介や採用に対する報酬の分配は行いません。`,
  "パートナーの担当範囲（地域・業界・お客様）は書面で定めます。独占的な担当範囲は、期間と条件を定めて書面で合意した場合に限ります。",
];

/** 反社会的勢力に対する基本方針 (shown on /ja/disclosures). REVIEW */
export const ANTISOCIAL_POLICY = [
  "一対ワークスの運営者は、暴力団、暴力団員、暴力団関係企業、総会屋その他の反社会的勢力とは一切の関係を持たず、取引を行いません。",
  "協力会社、発注企業、パートナーの皆さまには、登録またはご相談の時点で、反社会的勢力に該当しないこと、関与しないことを誓約いただいています。",
  "誓約に反することが判明した場合は、事前の通知なく登録を停止し、取引への関与を中止します。",
  "反社会的勢力からの不当な要求には一切応じず、必要に応じて警察や弁護士などの外部専門機関と連携して対応します。",
];

/** Shown wherever a payment is discussed. REVIEW */
export const PAYMENT_NOTE = "お支払いは、請求書に記載の協力会社の口座へ、銀行振込で直接お願いいたします。一対ワークスが工事代金をお預かりすることはありません。";

/** The footer of every transactional email. */
export const MAIL_FOOTER = [
  "",
  "このメールは、一対ワークスにご登録・ご相談いただいた方へお送りしている取引のご連絡です。案件のご案内メールは、ダッシュボードの「通知設定」から停止いただけます。",
  "一対ワークスは Kuchimoto LLC（30 N Gould St, Ste R, Sheridan, WY 82801, USA）が運営しています。",
];

/** Texts the admin page lists for professional review before activation. */
export const JP_REVIEW: { where: string; what: string }[] = [
  { where: "/ja/business-terms", what: "法人向けサービス利用規約（全文）と個人情報の取扱い（外国にある第三者への提供、Anthropic・LINEヤフーへの委託を含む）" },
  { where: "/ja/disclosures", what: "事業者情報・取引に関する表示（日本の許認可を保有しない旨、手数料の表示、適格請求書発行事業者でない旨）" },
  { where: "lib/jp/copy.ts", what: "登録時の宣誓文（反社会的勢力の排除を含む）、合意記録の注記、支払いの注記" },
  { where: "lib/jp/data.ts", what: "分野ごとに必要とする許可・登録（建設業許可の500万円基準、電気工事業の登録、第一種フロン類充塡回収業者の登録）" },
  { where: "lib/jp/rules.ts", what: "消費税の端数処理（請求書ごとに切り捨て）と、労働者供給に当たる表現の判定語" },
  { where: "Kuchimoto LLC fee invoices", what: "国外事業者の手数料請求に対する消費税の取扱い（リバースチャージ方式の対象か）、源泉徴収の要否" },
  { where: "Referral partners", what: "紹介報酬の支払いに関する取扱い（弁護士法第72条など他法令に触れない業務範囲か、紹介料の源泉徴収）、パートナーが当社を代理しない旨（恒久的施設の回避）" },
  { where: "FREELANCE_NOTE", what: "フリーランス・事業者間取引適正化等法の取引条件の明示と60日以内の支払期日の表示" },
  { where: "ANTISOCIAL_POLICY", what: "反社会的勢力に対する基本方針の文言" },
  { where: "/ja/process (29 Nov 2026)", what: "取引の流れ・お取引の条件：回答の目安（3営業日・5営業日）、秘密保持契約の申し出、担当者によるご紹介と連絡先の提供（了承の取得）、フリーランス法の支払期日、建設業法第19条の書面の案内" },
  { where: "DECLARATION_PROJECT_NOW / 第6条 / 第三者への提供", what: "担当者によるご紹介の際の連絡先の提供についての同意文と規約・個人情報の取扱いの追記" },
  { where: "Fees (30 Nov 2026)", what: "料金：協力会社の成果報酬（ご入金額の5%、ご紹介から12か月以内のご契約）と登録時の同意文（DECLARATION_CONTRACTOR）、パートナーへの報酬（当社の受領額の20%）、海外企業向けの固定料金（US$1,500、英語の注文）、規約第7条、料金の表示（景品表示法）、国外事業者としての当社の請求書の消費税の取扱い（不課税・リバースチャージ）と振込先" },
  { where: "/ja/request (US hires)", what: "日本語ページから日本企業に米国での採用の人材紹介を案内することが、国外にわたる職業紹介として日本の職業安定法の対象にならないか" },
];
