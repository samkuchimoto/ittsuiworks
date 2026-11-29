import { checkBotId } from "botid/server";
import { readAttribution } from "@/lib/attribution";
import { fail, readForm, reader, refuse } from "@/lib/guard";
import { trySendMail } from "@/lib/mail";
import { createInquiry } from "@/lib/pipeline";
import { EMAIL as CONTACT } from "@/lib/site";
import { PHYSICAL_AI } from "@/content/physical-ai";

export const maxDuration = 30;

const NEEDS = ["robots", "datacenter", "data", "other"] as const;

/**
 * /physical-ai (Samuel, 30 Nov 2026): a company asks for the physical AI human force (robots, data centers, the Field
 * Data pilot), or a licensed US technician joins the Field Data pilot. Same-site posts only, 6 per IP every 10 minutes,
 * a hidden bot field, the fields checked here, then Vercel BotID. Each lands in the sales pipeline (a company as a
 * project, a technician as a technician, source "physical-ai"); both sides get an email. Nothing is charged, recorded
 * or shared from here: the pilot needs a written agreement per task first. Technicians: US only (no Japanese job-seeker
 * data, lib/config.ts).
 */
export async function POST(request: Request) {
  const refused = refuse(request, "physical-ai", 6);
  if (refused) return refused;
  const form = await readForm(request);
  if (form === "bot") return Response.json({ ok: true });
  if (!form) return fail("bad_request", 400);

  const r = reader(form);
  const invalid: string[] = [];
  const need = <T,>(name: string, value: T, ok: boolean) => {
    if (!ok) invalid.push(name);
    return value;
  };
  const side = need("side", r.oneOf("side", ["company", "technician"] as const), Boolean(r.oneOf("side", ["company", "technician"] as const)));
  const name = need("name", r.text("name", 100), r.text("name", 100).length >= 2);
  const email = need("email", r.email("email"), Boolean(r.email("email")));
  const phone = r.text("phone", 40);
  const country = need("country", r.country("country"), Boolean(r.country("country")));
  const place = need("place", r.text("place", 120), r.text("place", 120).length >= 2);
  const company = side === "company" ? need("company", r.text("company", 120), r.text("company", 120).length >= 2) : "";
  const website = side === "company" ? r.website("website") : "";
  if (side === "company" && website === null) invalid.push("website");
  const needKind = side === "company" ? need("need", r.oneOf("need", NEEDS), Boolean(r.oneOf("need", NEEDS))) : null;
  const scope = side === "company" ? need("scope", r.text("scope", 3000), r.text("scope", 3000).length >= 20) : "";
  const trade = side === "technician" ? need("trade", r.text("trade", 120), r.text("trade", 120).length >= 3) : "";
  const licenses = side === "technician" ? r.text("licenses", 400) : "";
  // The pilot records US technicians only: no Japanese job-seeker data is collected (JAPAN_SEEKER_DATA, lib/config.ts).
  if (side === "technician" && country && country !== "US") invalid.push("country");
  if (form.get("consent") !== "yes") invalid.push("consent");
  if (invalid.length) return fail("invalid", 400, [...new Set(invalid)]);
  if (!(await isHuman())) return fail("bot", 403);

  const P = PHYSICAL_AI.form;
  const consentText = side === "company" ? P.consentCompany : P.consentTechnician;
  try {
    const id = await createInquiry({
      kind: side === "company" ? "project" : "technician",
      source: "physical-ai",
      attribution: readAttribution(form),
      name: name!,
      email: email!,
      phone,
      company: company ?? "",
      country: country!,
      place: place!,
      trades: [],
      lang: "en",
      consentText,
      acknowledge: false,
      data:
        side === "company"
          ? {
              Program: "Physical AI (/physical-ai)",
              Need: P.needs[needKind!],
              "The work": scope!,
              Website: website ?? "",
              Next: needKind === "data" ? "Field Data pilot: answer within 3 business days; price each task in writing; nothing is recorded before the technician's written consent for that task." : "Answer within 3 business days. US: the /deal terms (hire 25%, project partners 8% to 12%). Japan: /japan or /ja/consult.",
            }
          : {
              Program: "Field Data pilot (/physical-ai)",
              Trade: trade!,
              "Licenses and certifications": licenses,
              Next: "Field Data pilot: answer within 3 business days. No recording before a buyer, a per-task price and the technician's written consent for that task.",
            },
    });
    await trySendMail({
      to: email!,
      subject: side === "company" ? "Your request to Ittsui Works: physical AI" : "You joined the Ittsui Works Field Data pilot",
      lines: [
        `Hello ${name},`,
        "",
        side === "company"
          ? `Thank you. We received your request: ${P.needs[needKind!]}.`
          : "Thank you for joining the Field Data pilot: licensed technicians paid to record their own work so machines can learn the trades.",
        "A person reads it and answers within 3 business days.",
        side === "company"
          ? "Nothing is charged before a written agreement, and every fee is paid on results."
          : "Nothing is recorded or shared without your separate written consent for each task, and you can withdraw at any time. Each task's pay and your share of what it earns are agreed in writing before you record.",
        "",
        `Your reference: ${id.toUpperCase()}`,
        "",
        PHYSICAL_AI.pilot.honest,
        "",
        `Questions: reply to this email or write to ${CONTACT}.`,
        "Ittsui Works is operated by Kuchimoto LLC (Sheridan, WY).",
      ],
    });
    return Response.json({ ok: true, reference: id.toUpperCase() });
  } catch (error) {
    console.error("[physical-ai] failed:", error instanceof Error ? error.message : "unknown");
    return fail("server", 500);
  }
}

/** Vercel BotID, as on the order form: a script or a copy of the form elsewhere is refused (listed in instrumentation-client.ts). */
async function isHuman(): Promise<boolean> {
  try {
    const verification = await checkBotId({ developmentOptions: { bypass: process.env.BOTID_DEV_BYPASS === "BAD-BOT" ? "BAD-BOT" : "HUMAN" } });
    return !verification.isBot;
  } catch (error) {
    console.error("[physical-ai] BotID check failed:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}
