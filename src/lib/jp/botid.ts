/**
 * Vercel BotID on the Japan forms (same free Basic mode as /deal; the paths are listed in src/instrumentation-client.ts).
 * A script, curl or a copy of the form elsewhere is refused. On a computer BotID answers "human";
 * BOTID_DEV_BYPASS=BAD-BOT tries the refusal.
 */
import "server-only";
import { checkBotId } from "botid/server";

export async function isHuman(route: string): Promise<boolean> {
  try {
    const verification = await checkBotId({ developmentOptions: { bypass: process.env.BOTID_DEV_BYPASS === "BAD-BOT" ? "BAD-BOT" : "HUMAN" } });
    if (verification.isBot) console.info(`[${route}] BotID refused a request`);
    return !verification.isBot;
  } catch (error) {
    console.error(`[${route}] BotID check failed:`, error instanceof Error ? error.message : "unknown");
    return false;
  }
}
