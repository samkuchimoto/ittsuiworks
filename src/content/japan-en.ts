/**
 * /japan (English, Samuel, 30 Nov 2026): Ittsui Works Japan for companies outside Japan that need Japanese contractors
 * for work in Japan. One page states the problem, the service, what is delivered and when, and how payment works; the
 * order goes through the same verified order form as /deal (kind "japan", terms in deal.ts TERMS.japan), and the
 * invoice through Mercury on delivery. No statement here may claim a Japan office, client, project or figure we do
 * not have. "**text**" marks bold.
 */
import { JAPAN_SHORTLIST } from "./deal";

const { usd, companies, businessDays, netDays } = JAPAN_SHORTLIST;

export const JAPAN_EN = {
  metaTitle: "Japanese contractors for your work in Japan, paid on delivery | Ittsui Works",
  metaDescription: `A shortlist of ${companies} Japanese contractors who confirmed interest and capacity for your scope, each checked on Japan's public registries and reported in English. US$${usd.toLocaleString("en-US")} flat, invoiced only on delivery.`,
  eyebrow: "ITTSUI WORKS JAPAN · FOR COMPANIES OUTSIDE JAPAN",
  title: "Licensed Japanese contractors for your work in Japan. You pay only when we deliver.",
  intro:
    "Commercial electrical, HVAC and refrigeration, data centers, industrial plant and marine work. We find and check Japanese companies for your scope, in Japanese, and report to you in English.",
  // 8 Dec 2026 (Samuel, founder-approved): one mission for the company, word for word; supersedes the 30 Nov line.
  mission: "Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention.",
  facts: [`US$${usd.toLocaleString("en-US")} flat, on delivery`, `${companies} companies or you pay nothing`, `${businessDays} business days`, "You contract with them directly"],
  problem: {
    label: "The problem",
    title: "Your work is in Japan. The contractors you need are hard to reach from abroad.",
    items: [
      { title: "Language", text: "Most Japanese contractors work in Japanese only: their websites, their quotes and their contracts." },
      {
        title: "Licences",
        text: "Japan has its own licences. Construction work of ¥5 million or more needs a Japanese construction business licence (建設業許可), and electrical work needs a registered electrical contractor. A licence from your country does not count there.",
      },
      { title: "Trust", text: "A first email from an unknown company abroad is easily ignored, and from abroad it is hard to tell a real contractor from a broker." },
    ],
  },
  offer: {
    tag: "Japan Contractor Shortlist",
    badge: "Companies outside Japan",
    big: `US$${usd.toLocaleString("en-US")}`,
    sub: "flat, invoiced only on delivery",
    rows: [
      { label: "Who it is for", text: "Companies outside Japan with commercial electrical, HVAC, refrigeration, data center, plant, marine or building-maintenance work in Japan." },
      { label: "You receive", text: `**${companies} Japanese companies** that confirmed in writing their interest and capacity for your scope, each checked on Japan's public registries, in an English report.` },
      { label: "The deal", text: `**$0** upfront. **US$${usd.toLocaleString("en-US")}** when the shortlist is delivered. Fewer than ${companies} companies confirm: you pay **nothing**.`, deal: true },
      { label: "Timing", text: `We answer within **3 business days**. The shortlist is due **${businessDays} business days** after you confirm the scope in writing.` },
    ],
  },
  report: {
    label: "What you receive",
    title: `${companies} companies, and the evidence for each.`,
    intro: "For each company, the English report gives what we checked, where, and what is still for you to check before you sign.",
    items: [
      "Company name in Japanese and English, address, website and the person who confirmed",
      "Corporate number, checked on the National Tax Agency's corporate number site",
      "Construction business licence (建設業許可): number, type and expiry, checked on the register of the Ministry of Land, Infrastructure, Transport and Tourism, where your work needs one",
      "Electrical contractor registration or refrigerant-handler registration, where your work needs one",
      "Invoice registration number (Japan's qualified invoice system), where they have one, checked on the National Tax Agency's register",
      "Their written confirmation of interest, capacity and earliest start for your scope",
      "Our notes: size, trades, languages, and anything to clarify before a contract",
    ],
  },
  steps: {
    label: "How it works",
    title: "Six steps, each with a date.",
    items: [
      { title: "Place an order", when: "2 minutes", text: "Your scope, place and start date, and your official billing details. Nothing is charged." },
      { title: "We confirm the scope", when: "within 3 business days", text: "We ask what is missing and send a 1-page order confirmation and the Kuchimoto LLC W-9. If we cannot do your scope well, we say so. NDA on request, before you send drawings." },
      { title: "We search and check", when: "in Japanese", text: "We contact Japanese companies that fit your trade, region and licence needs, and check each on the public registries." },
      { title: "Shortlist delivered", when: `within ${businessDays} business days`, text: `${companies} companies that confirmed in writing, with the evidence, in English.` },
      { title: "You pay on delivery", when: `Net ${netDays}`, text: `A Mercury invoice for US$${usd.toLocaleString("en-US")}, paid by ACH or wire to Kuchimoto LLC. Fewer than ${companies} companies: no invoice.` },
      { title: "You contract directly", when: "your decision", text: "You and the Japanese company quote, sign and pay each other directly. For construction work, Japanese law requires a written contract with set items (Construction Business Act, Article 19)." },
    ],
  },
  honest: {
    title: "Why you pay only on delivery",
    text: `Ittsui Works opened in Japan in November 2026. We have no completed Japan project to show you yet. So you carry no risk: you pay nothing until the shortlist is in your hands, and nothing at all if fewer than ${companies} companies confirm. The Japanese companies we introduce pay us nothing for your project, so the shortlist is chosen for your scope only.`,
  },
  notDo: {
    title: "What we do not do",
    items: [
      "We do not dispatch workers or place employees in Japan: those need licences we do not hold.",
      "We do not do the construction work ourselves; licensed Japanese companies do, under their own contract with you.",
      "We never hold or pass on your payments to contractors.",
      "We do not invent companies, licences, references or availability.",
    ],
  },
  faq: [
    {
      q: "What if we choose none of the three companies?",
      a: `The fee is still due once ${companies} companies have confirmed in writing and the report is delivered: the search and the checks are the work. If fewer than ${companies} confirm within ${businessDays} business days of your written scope confirmation, there is no fee.`,
    },
    { q: "Do the Japanese companies pay you too?", a: "No. For a shortlist you order, the Japanese companies pay us nothing. We are paid by one side only." },
    { q: "Can you work on a trade or region not listed here?", a: "Tell us in the order. If we cannot do it well, we say so within 3 business days and you owe nothing." },
    { q: "How do we pay?", a: `By bank transfer (ACH or wire) in US dollars, through the Mercury invoice that quotes your order reference, Net ${netDays} from delivery. There is no card payment and no deposit.` },
    { q: "Who signs the contract for the work?", a: "You and the Japanese company. Ittsui Works is not a party to it and never holds your money." },
  ],
  company: {
    title: "Who you deal with",
    rows: [
      ["Operator", "Kuchimoto LLC, a Wyoming limited liability company"],
      ["Registration", "Wyoming Secretary of State, filing ID 2026-002122100"],
      ["Representative", "Samuel Louissaint, founder"],
      ["Address", "30 N Gould St, Ste R, Sheridan, WY 82801, USA"],
      ["Office in Japan", "None. We work online, in English and Japanese."],
      ["Contact", "contact@ittsuiworks.com"],
    ] as [string, string][],
  },
  formTitle: "Order a Japan Contractor Shortlist",
  formIntro: "Takes about two minutes. A person checks every order before anything else happens. Nothing is charged here.",
  japanese: { text: "日本の企業の方は、日本語のページをご覧ください。", link: "/ja", label: "日本語のページへ" },
} as const;
