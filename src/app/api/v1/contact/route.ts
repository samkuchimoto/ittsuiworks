import { EXAMPLES, ENGINE, FIELDS, LIMITATIONS, selfCheck } from "@/lib/contact/engine";
import { CORS, json } from "@/lib/model-api";

/**
 * Ittsui Test · Contact API (9 Dec 2026).
 * GET  /api/v1/contact            the fields (units, ranges, meaning), two illustrative examples, limitations, a live self-check.
 * POST /api/v1/contact/evaluate   one scenario or up to 4 (20 with a key) -> evaluations, pass/fail and SHA-256 evidence hashes.
 */
export async function GET() {
  return json({
    engine: ENGINE,
    fields: FIELDS,
    choices: { mode: ["transient", "clamping"], reaction: ["free", "stop", "retract"] },
    examples: EXAMPLES,
    self_check: selfCheck(),
    limitations: LIMITATIONS,
    limits: { without_key: "30 calls an hour per IP, 4 scenarios a call", early_access_key: "1,000 calls an hour, 20 scenarios a call (free, from https://ittsuiworks.com/test#access)" },
    docs: "https://ittsuiworks.com/test#api",
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
