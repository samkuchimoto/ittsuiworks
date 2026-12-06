import { EXAMPLES, validateRecording, type Recording } from "@/lib/taskmodel/protocol";
import { CORS, admit, json, readJson } from "@/lib/model-api";

/**
 * POST /api/v1/protocol/validate  a recording record (or { records: [...] }) -> the problems per record, including the
 * rules a JSON Schema cannot hold (consent signed before capture, no overlapping segments, licence for licensed tasks).
 * GET returns the three valid examples.
 */
export function GET() {
  return json({ protocol: "ittsui-trade-work/0.1", examples: EXAMPLES });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function POST(request: Request) {
  const admitted = admit(request, "protocol-api");
  if (!admitted.ok) return admitted.response;
  let body: unknown;
  try {
    body = await readJson(request);
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const list = (body && typeof body === "object" && Array.isArray((body as { records?: unknown[] }).records) ? (body as { records: Recording[] }).records : [body as Recording]).slice(0, 200);
  const results = list.map((r) => {
    let problems;
    try {
      problems = validateRecording(r);
    } catch {
      problems = [{ field: "record", message: "not a recording object" }];
    }
    return { recordingId: (r as Recording)?.recordingId ?? null, valid: problems.length === 0, problems };
  });
  return json({ ok: true, results });
}
