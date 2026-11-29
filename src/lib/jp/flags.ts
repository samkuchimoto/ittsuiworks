/**
 * Japan switches (28 Nov 2026). Two kinds:
 *
 * 1. Regulated activities: constants in code, false. No environment variable can turn them on, so a typo or a
 *    leaked deploy setting can never start them. Each needs Samuel's written approval AND the authorisation named,
 *    then a code change reviewed in a pull request.
 * 2. Commercial switches: environment variables in Vercel, off when unset. Merging and deploying changes nothing
 *    until they are set.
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

/** The pages, forms and dashboards of the Japan B2B platform, and the new Japanese home page. JP_PLATFORM=on. */
export const jpPlatformOn = () => process.env.JP_PLATFORM === "on";

/** How many eligible businesses an opportunity is offered to automatically when a person publishes it. */
export const JP_AUTO_OFFERS = 5;

/**
 * Kuchimoto LLC invoicing its own agreed fees in yen. Off until all three are set: JP_FEE_INVOICING=approved (Samuel's
 * approval of the fee terms), JP_KUCHIMOTO_REMITTANCE (the remittance text to print, typed by Samuel in Vercel; never
 * in code), and JP_FEE_TAX_MODE (reverse_charge | standard10, chosen with the tax adviser).
 */
export function feeInvoicing(): { on: boolean; missing: string[] } {
  const missing: string[] = [];
  if (process.env.JP_FEE_INVOICING !== "approved") missing.push("JP_FEE_INVOICING=approved");
  if (!process.env.JP_KUCHIMOTO_REMITTANCE?.trim()) missing.push("JP_KUCHIMOTO_REMITTANCE");
  if (!["reverse_charge", "standard10"].includes(process.env.JP_FEE_TAX_MODE ?? "")) missing.push("JP_FEE_TAX_MODE (reverse_charge | standard10)");
  return { on: missing.length === 0, missing };
}

/** AI assistance (lib/jp/ai.ts): JP_AI=on and an Anthropic API key. Each call is billed by Anthropic per token. */
export const jpAiOn = () => process.env.JP_AI === "on" && Boolean(process.env.ANTHROPIC_API_KEY);

/** LINE Official Account notifications (lib/jp/line.ts): a Messaging API channel's secret and access token. */
export const lineOn = () => Boolean(process.env.LINE_CHANNEL_SECRET && process.env.LINE_CHANNEL_ACCESS_TOKEN);
