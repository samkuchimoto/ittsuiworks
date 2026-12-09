import { CONFIG_FIELDS, DK, LIMITATIONS, LIMITS, METRICS, SEED, selfCheck } from "@/lib/dk/engine";
import { CORS, json } from "@/lib/model-api";

/**
 * DK API (10 Dec 2026): Discovering something new, Knowing when it is wrong.
 * GET  /api/v1/dk                  fields, metrics, limits, limitations, a live self-check.
 * POST /api/v1/dk/analyze          { csv | columns + rows, config, marks?, lock? } -> report + SHA-256 evidence.
 * POST /api/v1/dk/lock             { sha256, title?, lock? } -> the time the hash was first registered.
 * GET  /api/v1/dk/lock/{sha256}    that registration.
 */
export async function GET() {
  return json({
    dk: DK,
    config: CONFIG_FIELDS,
    metrics: METRICS,
    limits: { ...LIMITS, seed_default: SEED, without_key: "30 calls an hour per IP", early_access_key: "1,000 calls an hour (free, from https://ittsuiworks.com/test#access)" },
    lock_format: { dk_lock: 1, title: "text", hypothesis: "text", data: "which data will test it", marks: [{ metric: "a metric name", op: "<= | >=", value: 0 }], frozen_at: "ISO time" },
    self_check: selfCheck(),
    limitations: LIMITATIONS,
    docs: "https://ittsuiworks.com/dk#api",
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
