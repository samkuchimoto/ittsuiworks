import { checkBotId } from "botid/server";
import { readAttribution } from "@/lib/attribution";
import { fail, readForm, reader, refuse } from "@/lib/guard";
import { trySendMail } from "@/lib/mail";
import { createInquiry } from "@/lib/pipeline";
import { EMAIL as CONTACT } from "@/lib/site";
import { TOOL } from "@/content/model-site";

export const maxDuration = 30;

const OFFERS = ["report", "api", "protocol", "pilot"] as const;

/**
 * /model#order (6 Dec 2026): a company orders a model run + verification report, an API key, the recording protocol
 * licence or a managed recording pilot. Same-site posts only, 6 per IP every 10 minutes, a hidden bot field, the fields
 * checked here, then Vercel BotID. Lands in the sales pipeline as a project (source "model"); both sides get an email.
 * Nothing is charged here: a person sends a fixed price in writing first.
 */
export async function POST(request: Request) {
  const refused = refuse(request, "model-order", 6);
  if (refused) return refused;
  const form = await readForm(request);
  if (form === "bot") return Response.json({ ok: true });
  if (!form) return fail("bad_request", 400);

  const r = reader(form);
  const lang = r.lang();
  const invalid: string[] = [];
  const offer = r.oneOf("offer", OFFERS);
  if (!offer) invalid.push("offer");
  const scope = r.text("scope", 3000);
  if (scope.length < 10) invalid.push("scope");
  const company = r.text("company", 120);
  if (company.length < 2) invalid.push("company");
  const name = r.text("name", 100);
  if (name.length < 2) invalid.push("name");
  const email = r.email("email");
  if (!email) invalid.push("email");
  const country = r.country("country");
  if (!country) invalid.push("country");
  if (form.get("consent") !== "yes") invalid.push("consent");
  if (invalid.length) return fail("invalid", 400, invalid);
  if (!(await isHuman())) return fail("bot", 403);

  const L = TOOL[lang];
  const chosen = L.offers.find((o) => o.id === offer)!;
  try {
    const id = await createInquiry({
      kind: "project",
      source: "model",
      attribution: readAttribution(form),
      name,
      email: email!,
      phone: "",
      company,
      country: country!,
      place: "",
      trades: [],
      lang,
      consentText: lang === "ja" ? "会社として依頼します。価格を書面でお伝えする前に費用は発生しません。" : "I may order this for my company. Nothing is charged before a written price.",
      acknowledge: false,
      data: {
        Program: "Task model (/model)",
        Offer: TOOL.en.offers.find((o) => o.id === offer)!.title,
        "The work": scope,
        Next: "Answer within 3 business days with a fixed price in writing; paid on delivery. Model v0.1: tested on simulated worlds, and on 151 real projects where a standard method (calibrated index) beat it; say so.",
      },
    });
    const ja = lang === "ja";
    await trySendMail({
      to: email!,
      subject: ja ? `【一対ワークス】ご依頼を受け付けました：${chosen.title}` : `Your order to Ittsui Works: ${chosen.title}`,
      lines: ja
        ? [
            `${name} 様`,
            "",
            `ご依頼ありがとうございます。「${chosen.title}」のご依頼を受け付けました。`,
            "担当者が内容を確認し、3営業日以内に固定価格をご連絡します。ご承諾いただくまで費用は発生しません。",
            "",
            `受付番号：${id.toUpperCase()}`,
            "",
            "作業モデル v0.1 は、シミュレーション上の世界と実際の151件のプロジェクトで検証しました。実プロジェクトでは標準手法が当社モデルを上回りました（https://ittsuiworks.com/ja/tests）。",
            "",
            `ご質問は、このメールへの返信または ${CONTACT} までお寄せください。`,
            "一対ワークスは Kuchimoto LLC（米国ワイオミング州）が運営しています。",
          ]
        : [
            `Hello ${name},`,
            "",
            `Thank you. We received your order: ${chosen.title}.`,
            "A person reads it and sends a fixed price within 3 business days. Nothing is charged before you accept it.",
            "",
            `Your reference: ${id.toUpperCase()}`,
            "",
            "Task model v0.1 has been tested on simulated worlds and on 151 real projects, where a standard method beat it: https://ittsuiworks.com/tests",
            "",
            `Questions: reply to this email or write to ${CONTACT}.`,
            "Ittsui Works is operated by Kuchimoto LLC (Sheridan, WY).",
          ],
    });
    return Response.json({ ok: true, reference: id.toUpperCase() });
  } catch (error) {
    console.error("[model-order] failed:", error instanceof Error ? error.message : "unknown");
    return fail("server", 500);
  }
}

/** Vercel BotID (listed in instrumentation-client.ts). */
async function isHuman(): Promise<boolean> {
  try {
    const verification = await checkBotId({ developmentOptions: { bypass: process.env.BOTID_DEV_BYPASS === "BAD-BOT" ? "BAD-BOT" : "HUMAN" } });
    return !verification.isBot;
  } catch (error) {
    console.error("[model-order] BotID check failed:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}
