import { checkBotId } from "botid/server";
import { fail, refuse } from "@/lib/guard";
import { hasDatabase } from "@/lib/db";
import { parseImpact, readRecord, recordStrike } from "@/lib/lab-strikes";

export const maxDuration = 15;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** The public record of "Find where it fails" (/lab). */
export async function GET() {
  if (!hasDatabase()) return json({ ok: false, error: "not_configured" }, 503);
  try {
    return json({ ok: true, ...(await readRecord()) });
  } catch (error) {
    console.error("[lab-strikes]", error instanceof Error ? error.message : "unknown");
    return json({ ok: false, error: "server" }, 500);
  }
}

/** One visitor strike { xc, v0, M }: simulated again here (learned pad against the best uniform pad), kept, and the record returned. */
export async function POST(request: Request) {
  const refused = refuse(request, "lab-strike", 120);
  if (refused) return refused;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const imp = parseImpact(body);
  if (!imp) return json({ ok: false, error: "invalid" }, 400);
  if (!(await isHuman())) return fail("bot", 403);
  try {
    const strike = await recordStrike(imp);
    return json({ ok: true, strike, ...(await readRecord()) });
  } catch (error) {
    console.error("[lab-strikes]", error instanceof Error ? error.message : "unknown");
    return json({ ok: false, error: "server" }, 500);
  }
}

async function isHuman(): Promise<boolean> {
  try {
    const verification = await checkBotId({ developmentOptions: { bypass: process.env.BOTID_DEV_BYPASS === "BAD-BOT" ? "BAD-BOT" : "HUMAN" } });
    return !verification.isBot;
  } catch (error) {
    console.error("[lab-strikes] BotID check failed:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}
