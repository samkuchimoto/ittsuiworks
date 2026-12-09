import { checkBotId } from "botid/server";
import { fail, readForm, reader, refuse } from "@/lib/guard";
import { trySendMail } from "@/lib/mail";
import { EMAIL as CONTACT } from "@/lib/site";
import { issueKey, keysToday } from "@/lib/test-access";
import { TEST } from "@/content/test-site";

export const maxDuration = 30;

const ROLES = ["robot_maker", "integrator", "end_user", "safety", "startup", "research", "other"] as const;

/**
 * Ittsui Test early access (9 Dec 2026): a person asks for an API key and gets it on the page at once. No email goes
 * to them (no outside correspondence from the site); Ittsui Works' own inbox gets one line. Same-site posts only,
 * 6 per IP every 10 minutes, a hidden bot field, 3 keys per address a day, then Vercel BotID.
 */
export async function POST(request: Request) {
  const refused = refuse(request, "test-access", 6);
  if (refused) return refused;
  const form = await readForm(request);
  if (form === "bot") return Response.json({ ok: true, key: null });
  if (!form) return fail("bad_request", 400);
  const r = reader(form);
  const invalid: string[] = [];
  const email = r.email("email");
  if (!email) invalid.push("email");
  const role = r.oneOf("role", ROLES);
  if (!role) invalid.push("role");
  const company = r.text("company", 120);
  const useCase = r.text("use", 1000);
  if (form.get("consent") !== "yes") invalid.push("consent");
  if (invalid.length) return fail("invalid", 400, invalid);
  if (!(await isHuman())) return fail("bot", 403);
  try {
    if ((await keysToday(email!)) >= 3) return fail("too_many_keys", 429);
    const { id, key } = await issueKey({ email: email!, role: role!, company, useCase, consentText: TEST.access.consent });
    await trySendMail({
      to: CONTACT,
      subject: "ITTSUI TEST: EARLY ACCESS KEY",
      lines: [`Role: ${TEST.access.roles[role!]}`, `Company: ${company || "-"}`, `Email: ${email}`, `Use: ${useCase || "-"}`, `Record: test_access ${id}`, "", "Issued automatically. Nothing was sent to them."],
    });
    return Response.json({ ok: true, key });
  } catch (error) {
    console.error("[test-access]", error instanceof Error ? error.message : "unknown");
    return fail("server", 500);
  }
}

async function isHuman(): Promise<boolean> {
  try {
    const verification = await checkBotId({ developmentOptions: { bypass: process.env.BOTID_DEV_BYPASS === "BAD-BOT" ? "BAD-BOT" : "HUMAN" } });
    return !verification.isBot;
  } catch (error) {
    console.error("[test-access] BotID check failed:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}
