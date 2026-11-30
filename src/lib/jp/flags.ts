/**
 * Japan switches (28 Nov 2026). Two kinds:
 *
 * 1. Regulated activities: constants in code, false. No environment variable can turn them on, so a typo or a
 *    leaked deploy setting can never start them. Each needs Samuel's written approval AND the authorisation named,
 *    then a code change reviewed in a pull request.
 * 2. Commercial switches: environment variables in Vercel. Public acquisition is on (JP_SITE=off turns it off); the
 *    transaction workflows, fee invoicing, AI and LINE stay off until their variables are set.
 */
import { JAPAN_SEEKER_DATA } from "../config";

export const JP_REGULATED = {
  /** 有料職業紹介事業 (職業安定法 第30条): needs a licence from the Minister of Health, Labour and Welfare. Not held. */
  employmentPlacement: false,
  /** 労働者派遣事業 (労働者派遣法 第5条): needs a licence; dispatch into 建設業務 is prohibited outright (第4条第1項第2号). Not held. */
  workerDispatch: false,
  /** 特定募集情報等提供事業 (職業安定法 第43条の2): notification not filed, so no Japanese job-seeker data (config.ts). */
  recruitmentInformation: JAPAN_SEEKER_DATA,
  /** Collecting a client's payment and passing it to a contractor (収納代行 / 資金移動業 risk under 資金決済法). Never built. */
  thirdPartyPaymentCollection: false,
} as const;

/**
 * Public acquisition (Samuel, 29 Nov 2026: "Do not keep the entire Japanese platform disabled merely because certain
 * transaction workflows require legal review"): the Japanese home page, the consult, business and partner forms, the
 * dashboards for following an inquiry, the company and terms pages. On by default; JP_SITE=off is the kill switch
 * (then the Japanese site is exactly the one before 29 Nov 2026). Pages are prerendered, so a change needs a redeploy.
 */
export const jpSiteOn = () => process.env.JP_SITE !== "off";

/**
 * The transaction workflows: offering projects to verified businesses, interest, messages, quotes, agreement records,
 * the businesses' own invoices and payment records, and the public project board. Off until the texts in JP_REVIEW
 * (business terms, agreement and payment notes, licence rules, tax rounding, フリーランス法) are reviewed by a Japanese
 * lawyer or 行政書士 and Samuel sets JP_MATCHING=on. Until then nothing is offered and no quote or invoice can exist.
 */
export const jpMatchingOn = () => jpSiteOn() && process.env.JP_MATCHING === "on";

/** How many eligible businesses an opportunity is offered to automatically when a person publishes it. */
export const JP_AUTO_OFFERS = 5;

/**
 * A lock in the code, not a setting (30 Nov 2026 review). The fee records do not follow the published terms yet:
 * - the business's fee is taken on the agreed subtotal when the agreement is confirmed, while the terms say
 *   JP_FEES.rate (5%) of the money received (tax excluded), invoiced after the business reports it, on contracts within
 *   JP_FEES.months (12) months of the introduction (jp-platform.ts JP_FEES, business-terms 第7条);
 * - a partner's share is taken on the whole project, while the terms say JP_FEES.partnerShare (20%) of the fee Kuchimoto received;
 * - a business cannot report paying Kuchimoto's fee invoice (the pay notice is a client action), and two clicks can
 *   issue two fee invoices.
 * Until lib/jp/platform.ts (accrueFees, issueFeeInvoice, confirmPaid) is fixed and tested, no fee record is created
 * and no fee invoice is issued, whatever the environment says. Set to true only with that fix.
 */
export const FEE_RULES_MATCH_TERMS = false;

/**
 * Kuchimoto LLC invoicing its own agreed fees in yen. Off until all three are set: JP_FEE_INVOICING=approved (Samuel's
 * approval of the fee terms), JP_KUCHIMOTO_REMITTANCE (the remittance text to print, typed by Samuel in Vercel; never
 * in code), and JP_FEE_TAX_MODE (reverse_charge | standard10, chosen with the tax adviser); and the code lock above.
 */
export function feeInvoicing(): { on: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!FEE_RULES_MATCH_TERMS) missing.push("the fee code fix (FEE_RULES_MATCH_TERMS in lib/jp/flags.ts)");
  if (process.env.JP_FEE_INVOICING !== "approved") missing.push("JP_FEE_INVOICING=approved");
  if (!process.env.JP_KUCHIMOTO_REMITTANCE?.trim()) missing.push("JP_KUCHIMOTO_REMITTANCE");
  if (!["reverse_charge", "standard10"].includes(process.env.JP_FEE_TAX_MODE ?? "")) missing.push("JP_FEE_TAX_MODE (reverse_charge | standard10)");
  return { on: missing.length === 0, missing };
}

/** AI assistance (lib/jp/ai.ts): JP_AI=on and an Anthropic API key. Each call is billed by Anthropic per token. */
export const jpAiOn = () => process.env.JP_AI === "on" && Boolean(process.env.ANTHROPIC_API_KEY);

/** The most AI calls a day, all users together (JP_AI_DAILY_LIMIT, default 40): a ceiling on the bill, counted in the database. */
export const jpAiDailyLimit = () => {
  const n = Number(process.env.JP_AI_DAILY_LIMIT ?? 40);
  return Number.isInteger(n) && n >= 0 ? Math.min(n, 1000) : 40;
};

/** LINE Official Account notifications (lib/jp/line.ts): a Messaging API channel's secret and access token. */
export const lineOn = () => Boolean(process.env.LINE_CHANNEL_SECRET && process.env.LINE_CHANNEL_ACCESS_TOKEN);
