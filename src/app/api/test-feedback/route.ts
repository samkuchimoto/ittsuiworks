import { checkBotId } from "botid/server";
import { fail, readForm, reader, refuse } from "@/lib/guard";
import { trySendMail } from "@/lib/mail";
import { EMAIL as CONTACT } from "@/lib/site";
import { saveFeedback } from "@/lib/test-access";

export const maxDuration = 30;

/** Ittsui Test feedback (9 Dec 2026): stored, and one line to Ittsui Works' own inbox. Nothing is sent to the person. */
export async function POST(request: Request) {
  const refused = refuse(request, "test-feedback", 6);
  if (refused) return refused;
  const form = await readForm(request);
  if (form === "bot") return Response.json({ ok: true });
  if (!form) return fail("bad_request", 400);
  const r = reader(form);
  const useful = r.oneOf("useful", ["yes", "partly", "no"] as const);
  if (!useful) return fail("invalid", 400, ["useful"]);
  const f = {
    useful,
    task: r.text("task", 1500),
    missing: r.text("missing", 1500),
    pay: r.text("pay", 1500),
    role: r.text("role", 60),
    email: r.email("email") ?? "",
    evidence: /^[0-9a-f]{64}$/.test(r.text("evidence", 64)) ? r.text("evidence", 64) : "",
  };
  if (!(await isHuman())) return fail("bot", 403);
  try {
    const id = await saveFeedback(f);
    await trySendMail({
      to: CONTACT,
      subject: `ITTSUI TEST FEEDBACK: ${useful.toUpperCase()}`,
      lines: [`Useful: ${useful}`, `Task: ${f.task || "-"}`, `Missing: ${f.missing || "-"}`, `Worth paying for if: ${f.pay || "-"}`, `Role: ${f.role || "-"}`, `Email: ${f.email || "-"}`, `Evidence: ${f.evidence || "-"}`, `Record: test_feedback ${id}`],
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[test-feedback]", error instanceof Error ? error.message : "unknown");
    return fail("server", 500);
  }
}

async function isHuman(): Promise<boolean> {
  try {
    const verification = await checkBotId({ developmentOptions: { bypass: process.env.BOTID_DEV_BYPASS === "BAD-BOT" ? "BAD-BOT" : "HUMAN" } });
    return !verification.isBot;
  } catch (error) {
    console.error("[test-feedback] BotID check failed:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}
