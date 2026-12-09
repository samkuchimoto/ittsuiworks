import { createHash } from "node:crypto";
import { DK, analyze, canonical, parseCSV, parseConfig, parseLock, parseMarks, selfCheck, LIMITS, type Table } from "@/lib/dk/engine";
import { findLock } from "@/lib/dk-locks";
import { hasDatabase } from "@/lib/db";
import { CORS, json, readJson } from "@/lib/model-api";
import { admitTest } from "@/lib/test-access";

export const maxDuration = 60;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/**
 * POST { csv: "..." } or { columns: [...], rows: [[...]] }, config: { mode, measured, predicted, x, unit, ... },
 * optional marks: [{ metric, op, value }] or lock: { dk_lock: 1, ... } (its marks are used and its hash is looked up).
 * Returns the report, pass (every mark held; null without marks) and the SHA-256 of the canonical report.
 */
export async function POST(request: Request) {
  const admitted = await admitTest(request, "dk-api");
  if (!admitted.ok) return admitted.response;
  let body: { csv?: unknown; columns?: unknown; rows?: unknown; config?: unknown; marks?: unknown; lock?: unknown };
  try {
    body = (await readJson(request, 2_000_000)) as typeof body;
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  let table: Table;
  if (typeof body.csv === "string") {
    const p = parseCSV(body.csv);
    if (!p.ok) return json({ ok: false, error: "invalid", problems: [`csv: ${p.error}`] }, 400);
    table = p.table;
  } else if (Array.isArray(body.columns) && Array.isArray(body.rows)) {
    if (body.columns.length > LIMITS.columns || body.rows.length > LIMITS.rows) return json({ ok: false, error: "invalid", problems: [`at most ${LIMITS.columns} columns and ${LIMITS.rows} rows`] }, 400);
    const columns = body.columns.map((c) => String(c).slice(0, LIMITS.cell));
    table = { columns, rows: body.rows.map((r) => columns.map((_, n) => String((Array.isArray(r) ? r[n] : "") ?? "").slice(0, LIMITS.cell))) };
  } else return json({ ok: false, error: "invalid", problems: ["csv, or columns and rows: required (GET /api/v1/dk lists the fields)"] }, 400);
  const cfg = parseConfig(body.config, table);
  if (!cfg.ok) return json({ ok: false, error: "invalid", problems: cfg.errors }, 400);
  let marks = parseMarks(body.marks, cfg.config.mode);
  let lockSha: string | null = null;
  let registered: string | null = null;
  if (body.lock !== undefined) {
    const l = parseLock(body.lock);
    if (!l.ok) return json({ ok: false, error: "invalid", problems: l.errors }, 400);
    lockSha = sha(canonical(l.lock));
    marks = parseMarks(l.lock.marks, cfg.config.mode);
    if (hasDatabase()) {
      try {
        registered = (await findLock(lockSha))?.registered_at ?? null;
      } catch {
        registered = null;
      }
    }
  }
  if (!marks.ok) return json({ ok: false, error: "invalid", problems: marks.errors }, 400);
  const report = analyze(table, cfg.config, { marks: marks.marks, lock_sha256: lockSha });
  const evidence = sha(canonical(report));
  return json({
    ok: true,
    dk: DK,
    pass: report.marks.length ? report.marks.every((m) => m.holds === true) : null,
    evidence_sha256: evidence,
    lock: lockSha ? { sha256: lockSha, registered_at: registered, note: registered ? "registered before this analysis" : "not registered: freeze it at https://ittsuiworks.com/dk#freeze before the test" } : null,
    self_check: selfCheck(),
    report,
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
