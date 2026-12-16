/**
 * Ittsui Test early access (9 Dec 2026): self-serve API keys and feedback, no founder step in between. A key is
 * "itk_" + 32 random characters, shown once on the page and stored only as its SHA-256. Free during early access; no
 * payment is taken anywhere (paid plans stay closed until the seller's payment account is approved).
 */
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { admit, json } from "./model-api";
import { newId, query } from "./db";
import { rateLimit } from "./rate-limit";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** Early-access calls per hour for one key (free callers without a key: 30 an hour per IP). */
export const KEY_LIMIT = 1000;

export async function issueKey(input: { email: string; role: string; company: string; useCase: string; consentText: string }): Promise<{ id: string; key: string }> {
  const key = `itk_${randomBytes(24).toString("base64url")}`;
  const id = newId();
  await query(
    "INSERT INTO test_access (id, email, role, company, use_case, key_hash, key_hint, consent_text) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
    [id, input.email, input.role, input.company, input.useCase, sha(key), `${key.slice(0, 8)}…${key.slice(-4)}`, input.consentText],
  );
  return { id, key };
}

/** Keys issued to one address today (a soft cap against misuse). */
export async function keysToday(email: string): Promise<number> {
  const rows = await query<{ n: string }>("SELECT count(*) AS n FROM test_access WHERE lower(email) = lower($1) AND created_at > now() - interval '1 day'", [email]);
  return Number(rows[0]?.n ?? 0);
}

/**
 * Admission for the contact API: an early-access key (itk_...) from the database, else the shared rule of the other
 * public APIs (environment keys, or 30 calls an hour per IP).
 */
export async function admitTest(request: Request, name = "contact-api"): Promise<{ ok: true; keyed: boolean } | { ok: false; response: Response }> {
  const header = request.headers.get("authorization") ?? "";
  const key = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!key.startsWith("itk_")) {
    const admitted = admit(request, name);
    // Without a key the way up is the free early-access key, not the older model-API order path admit() names.
    if (!admitted.ok && admitted.response.status === 429 && !key)
      return { ok: false, response: json({ ok: false, error: "rate_limited", hint: "30 calls an hour per IP without a key; a free key gives 1,000: https://ittsuiworks.com/test#access" }, 429) };
    return admitted;
  }
  let rows: { id: string }[] = [];
  try {
    rows = await query<{ id: string }>("UPDATE test_access SET calls = calls + 1, last_used_at = now() WHERE key_hash = $1 AND NOT revoked RETURNING id", [sha(key)]);
  } catch {
    return { ok: false, response: json({ ok: false, error: "keys_unavailable" }, 503) };
  }
  if (!rows.length) return { ok: false, response: json({ ok: false, error: "invalid_key" }, 401) };
  if (!rateLimit(`${name}:itk:${rows[0].id}`, KEY_LIMIT, 60 * 60 * 1000)) return { ok: false, response: json({ ok: false, error: "rate_limited" }, 429) };
  return { ok: true, keyed: true };
}

export async function saveFeedback(f: { useful: string; task: string; missing: string; pay: string; role: string; email: string; evidence: string }): Promise<string> {
  const id = newId();
  await query("INSERT INTO test_feedback (id, useful, task, missing, pay, role, email, evidence_sha256) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)", [
    id,
    f.useful,
    f.task,
    f.missing,
    f.pay,
    f.role,
    f.email,
    f.evidence,
  ]);
  return id;
}
