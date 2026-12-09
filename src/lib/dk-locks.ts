/**
 * DK locks (10 Dec 2026): a prediction frozen before its test. Only the SHA-256 of the canonical lock is stored, with
 * the time the server first saw it; the text too only when its author chooses to publish it. The first registration
 * wins: registering the same hash again never moves its time.
 */
import "server-only";
import { query } from "./db";

export interface LockRecord {
  sha256: string;
  registered_at: string;
  title: string;
  doc: unknown | null;
}

export const isSha = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{64}$/.test(s);

export async function registerLock(sha256: string, title: string, doc: unknown | null, source: "page" | "api"): Promise<LockRecord> {
  await query("INSERT INTO dk_locks (sha256, title, doc, source) VALUES ($1, $2, $3, $4) ON CONFLICT (sha256) DO NOTHING", [sha256, title, doc === null ? null : JSON.stringify(doc), source]);
  return (await findLock(sha256))!;
}

export async function findLock(sha256: string): Promise<LockRecord | null> {
  const rows = await query<{ sha256: string; registered_at: Date; title: string; doc: unknown }>("SELECT sha256, registered_at, title, doc FROM dk_locks WHERE sha256 = $1", [sha256]);
  const r = rows[0];
  return r ? { sha256: r.sha256, registered_at: new Date(r.registered_at).toISOString(), title: r.title, doc: r.doc ?? null } : null;
}
