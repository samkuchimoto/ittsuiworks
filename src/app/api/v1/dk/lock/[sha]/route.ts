import { findLock, isSha } from "@/lib/dk-locks";
import { hasDatabase } from "@/lib/db";
import { CORS, json } from "@/lib/model-api";

/** GET /api/v1/dk/lock/{sha256}: when this hash was first registered (and its text, if its author published it). */
export async function GET(_request: Request, { params }: { params: Promise<{ sha: string }> }) {
  const { sha } = await params;
  if (!isSha(sha)) return json({ ok: false, error: "invalid" }, 400);
  if (!hasDatabase()) return json({ ok: false, error: "not_configured" }, 503);
  try {
    const record = await findLock(sha);
    return record ? json({ ok: true, ...record }) : json({ ok: false, error: "not_found" }, 404);
  } catch {
    return json({ ok: false, error: "server" }, 500);
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
