/** Shared bits of the public task model API (/api/v1/...): access keys, per-caller limits, CORS, JSON replies. */
import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { clientIp, rateLimit } from "./rate-limit";

export const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type, authorization", "access-control-allow-methods": "GET, POST, OPTIONS" };
export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: CORS });

const sha = (s: string) => createHash("sha256").update(s).digest();

/** A key from ITTSUI_MODEL_KEYS (comma-separated) lifts the free limit of 30 calls an hour per IP to 2,000 per key. */
export function admit(request: Request, name: string): { ok: true; keyed: boolean } | { ok: false; response: Response } {
  const header = request.headers.get("authorization") ?? "";
  const key = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const keys = (process.env.ITTSUI_MODEL_KEYS ?? "").split(",").map((k) => k.trim()).filter((k) => k.length >= 16);
  if (key) {
    const valid = keys.some((k) => timingSafeEqual(sha(k), sha(key)));
    if (!valid) return { ok: false, response: json({ ok: false, error: "invalid_key" }, 401) };
    if (!rateLimit(`${name}:key:${sha(key).toString("hex").slice(0, 16)}`, 2000, 60 * 60 * 1000)) return { ok: false, response: json({ ok: false, error: "rate_limited" }, 429) };
    return { ok: true, keyed: true };
  }
  if (!rateLimit(`${name}:${clientIp(request)}`, 30, 60 * 60 * 1000)) return { ok: false, response: json({ ok: false, error: "rate_limited", hint: "30 calls an hour without a key; ask for a key at https://ittsuiworks.com/model#order" }, 429) };
  return { ok: true, keyed: false };
}

export async function readJson(request: Request, maxBytes = 512_000): Promise<unknown> {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("too_large");
  return JSON.parse(text);
}
