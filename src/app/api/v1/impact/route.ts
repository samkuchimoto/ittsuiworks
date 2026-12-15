import data from "@/lib/lab/l1-materials.json";
import { simulate, type Material, type Model } from "@/lib/lab/impact-engine";
import { RANGE, parseImpact } from "@/lib/lab-strikes";
import { CORS, json, readJson } from "@/lib/model-api";
import { admitTest } from "@/lib/test-access";

const MODEL = data as unknown as Model & { materials: Record<string, Material> };
const PADS = ["learned_in_material", "exact_gradient_reference", "best_uniform", "uniform_same_budget"] as const;

/**
 * The Impact lab as an API (15 Dec 2026).
 * GET  /api/v1/impact   the pads, the impact range (the frozen L1 test's unseen range), units.
 * POST /api/v1/impact   { xc, v0, M } or { impacts: [...] } (up to 8, 32 with a key) -> each pad's peak force.
 * The open engine (src/lib/lab/impact-engine.ts), simulation only, model units. Not recorded; the lab's public
 * "find where it fails" record takes strikes from the page.
 */
export function GET() {
  return json({
    pads: PADS,
    range: RANGE,
    fields: { xc: "where it hits, along the pad (model units)", v0: "impact speed (model units)", M: "impactor mass (model units)" },
    units: "model units; simulation only",
    limits: { without_key: "30 calls an hour per IP, 8 impacts a call", early_access_key: "1,000 calls an hour, 32 impacts a call (free, from https://ittsuiworks.com/test#access)" },
    docs: "https://ittsuiworks.com/developers",
    page: "https://ittsuiworks.com/lab",
  });
}

export async function POST(request: Request) {
  const admitted = await admitTest(request, "impact-api");
  if (!admitted.ok) return admitted.response;
  let body: { impacts?: unknown; xc?: unknown };
  try {
    body = (await readJson(request, 20_000)) as typeof body;
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const list = Array.isArray(body?.impacts) ? body.impacts : body?.xc !== undefined ? [body] : [];
  const cap = admitted.keyed ? 32 : 8;
  if (!list.length) return json({ ok: false, error: "invalid", problems: ["xc, v0 and M, or impacts: [...]: required (GET /api/v1/impact gives the range)"] }, 400);
  if (list.length > cap) return json({ ok: false, error: "invalid", problems: [`at most ${cap} impacts a call${admitted.keyed ? "" : " without a key"}`] }, 400);
  const parsed = list.map(parseImpact);
  const bad = parsed.flatMap((p, n) => (p ? [] : [`impacts[${n}]: xc in [${RANGE.xc}], v0 in [${RANGE.v0}], M in [${RANGE.M}]`]));
  if (bad.length) return json({ ok: false, error: "invalid", problems: bad }, 400);
  const results = parsed.map((imp) => {
    const peak = Object.fromEntries(PADS.map((p) => [p, simulate(MODEL, MODEL.materials[p], imp!, 0).peak]));
    return { impact: imp, peak, learned_vs_best_uniform: peak.learned_in_material / peak.best_uniform - 1 };
  });
  return json({ ok: true, units: "model units; simulation only", results });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
