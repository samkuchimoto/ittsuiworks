/**
 * LINE Official Account notifications (28 Nov 2026), prepared beside email. Off until a Messaging API channel exists:
 * LINE_CHANNEL_SECRET and LINE_CHANNEL_ACCESS_TOKEN in Vercel, the webhook URL set to /api/line/webhook, and
 * LINE_ADD_FRIEND_URL (the account's "友だち追加" link) shown on dashboards.
 *
 * Only businesses that add the account as a friend AND send their own link code from their dashboard receive
 * anything: no message ever goes to someone who did not ask for it. Push messages count against the plan's monthly
 * free quota (200 on the free コミュニケーションプラン, Nov 2026); replies to their messages are free.
 */
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { lineOn } from "./flags";

const API = "https://api.line.me/v2/bot/message";

/** True when the X-Line-Signature header is the base64 HMAC-SHA256 of the raw body under the channel secret. */
export function validLineSignature(body: string, signature: string | null): boolean {
  const secret = process.env.LINE_CHANNEL_SECRET;
  if (!secret || !signature) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(body).digest("base64"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

async function call(path: "push" | "reply", payload: Record<string, unknown>): Promise<boolean> {
  if (!lineOn()) return false;
  try {
    const response = await fetch(`${API}/${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) console.error(`[line] ${path} responded ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error("[line] failed:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}

/** A text message to a business that linked its LINE account (5,000 characters at most per LINE's limit). */
export const linePush = (userId: string, text: string) => call("push", { to: userId, messages: [{ type: "text", text: text.slice(0, 4900) }] });
export const lineReply = (replyToken: string, text: string) => call("reply", { replyToken, messages: [{ type: "text", text: text.slice(0, 4900) }] });

/** The code a business sends to the official account to link it: "IW-" and 6 characters. */
export const LINE_CODE = /^IW-[A-HJ-NP-Z2-9]{6}$/;
