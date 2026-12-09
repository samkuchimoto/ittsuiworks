import { checkBotId } from "botid/server";
import { createHash } from "node:crypto";
import { canonical, parseLock } from "@/lib/dk/engine";
import { isSha, registerLock } from "@/lib/dk-locks";
import { fail, refuse } from "@/lib/guard";
import { hasDatabase } from "@/lib/db";
import { CORS, json, readJson } from "@/lib/model-api";
import { admitTest } from "@/lib/test-access";

export const maxDuration = 30;

/**
 * Freeze a prediction: POST { sha256, title?, lock? }. Only the hash is kept, with the time the server first saw it;
 * send lock (the full document) only to publish its text, and its hash must then match. With an early-access key
 * (Authorization: Bearer itk_...) from scripts; from the page, same-site and checked by Vercel BotID.
 */
export async function POST(request: Request) {
  const keyed = (request.headers.get("authorization") ?? "").startsWith("Bearer itk_");
  if (keyed) {
    const admitted = await admitTest(request, "dk-lock");
    if (!admitted.ok) return admitted.response;
    if (!hasDatabase()) return json({ ok: false, error: "not_configured" }, 503);
  } else {
    const refused = refuse(request, "dk-lock", 20);
    if (refused) return refused;
  }
  let body: { sha256?: unknown; title?: unknown; lock?: unknown };
  try {
    body = (await readJson(request, 20_000)) as typeof body;
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  if (!isSha(body.sha256)) return json({ ok: false, error: "invalid", problems: ["sha256: 64 lower-case hex characters"] }, 400);
  let doc: unknown = null;
  if (body.lock !== undefined) {
    const l = parseLock(body.lock);
    if (!l.ok) return json({ ok: false, error: "invalid", problems: l.errors }, 400);
    if (createHash("sha256").update(canonical(l.lock)).digest("hex") !== body.sha256) return json({ ok: false, error: "invalid", problems: ["lock: its SHA-256 differs from sha256"] }, 400);
    doc = l.lock;
  }
  if (!keyed && !(await isHuman())) return fail("bot", 403);
  try {
    const title = typeof body.title === "string" ? body.title.slice(0, 200) : "";
    const record = await registerLock(body.sha256, title, doc, keyed ? "api" : "page");
    return json({ ok: true, ...record, url: `https://ittsuiworks.com/api/v1/dk/lock/${record.sha256}` });
  } catch (error) {
    console.error("[dk-lock]", error instanceof Error ? error.message : "unknown");
    return json({ ok: false, error: "server" }, 500);
  }
}

async function isHuman(): Promise<boolean> {
  try {
    const verification = await checkBotId({ developmentOptions: { bypass: process.env.BOTID_DEV_BYPASS === "BAD-BOT" ? "BAD-BOT" : "HUMAN" } });
    return !verification.isBot;
  } catch (error) {
    console.error("[dk-lock] BotID check failed:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
