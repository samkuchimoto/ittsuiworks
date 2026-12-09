import { createHash } from "node:crypto";
import { ENGINE, canonical, evaluate, parseInputs, selfCheck } from "@/lib/contact/engine";
import { CORS, json, readJson } from "@/lib/model-api";
import { admitTest } from "@/lib/test-access";

export const maxDuration = 60;

/**
 * POST { scenario } or { scenarios: [...] }, optional pass_on: "nominal" | "band" (default "band") and
 * include_trace: true. Each answer carries the evaluation, pass (for CI: exit non-zero when false) and the SHA-256 of
 * the canonical evaluation, which the page's export computes the same way.
 */
export async function POST(request: Request) {
  const admitted = await admitTest(request);
  if (!admitted.ok) return admitted.response;
  let body: { scenario?: unknown; scenarios?: unknown; pass_on?: unknown; include_trace?: unknown };
  try {
    body = (await readJson(request, 200_000)) as typeof body;
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const list = Array.isArray(body?.scenarios) ? body.scenarios : body?.scenario !== undefined ? [body.scenario] : [];
  const cap = admitted.keyed ? 20 : 4;
  if (!list.length) return json({ ok: false, error: "invalid", problems: ["scenario or scenarios: required (GET /api/v1/contact lists the fields)"] }, 400);
  if (list.length > cap) return json({ ok: false, error: "invalid", problems: [`at most ${cap} scenarios a call${admitted.keyed ? "" : " without a key"}`] }, 400);
  const passOn = body.pass_on === "nominal" ? "nominal" : "band";
  const parsed = list.map(parseInputs);
  const problems = parsed.flatMap((p, n) => (p.ok ? [] : p.errors.map((e) => `scenarios[${n}].${e}`)));
  if (problems.length) return json({ ok: false, error: "invalid", problems }, 400);
  const check = selfCheck();
  const results = parsed.map((p) => {
    const { evaluation, trace } = evaluate((p as { ok: true; inputs: Parameters<typeof evaluate>[0] }).inputs);
    const pass = passOn === "nominal" ? evaluation.verdict !== "exceeds" : evaluation.verdict === "within";
    return {
      label: evaluation.inputs.label,
      pass,
      verdict: evaluation.verdict,
      evidence_sha256: createHash("sha256").update(canonical(evaluation)).digest("hex"),
      evaluation,
      ...(body.include_trace === true ? { trace } : {}),
    };
  });
  return json({
    ok: true,
    engine: ENGINE,
    pass_on: passOn,
    pass: results.every((r) => r.pass),
    self_check: check,
    results,
    note: "Simulation of a one-dimensional contact model. Not a measurement, a certification or a conformity assessment; the limits are the ones you entered.",
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
