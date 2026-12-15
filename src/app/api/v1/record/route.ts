import { CORS } from "@/lib/model-api";
import { langOf, listRecord } from "@/lib/dev/record";

/**
 * GET /api/v1/record?kind=&status=&q=&lang=en|ja: the record as linked objects (questions, tests, instruments, datasets,
 * prior work) and their links. Read-only, no key, the same objects as https://ittsuiworks.com/explore.
 */
export function GET(request: Request) {
  const u = new URL(request.url).searchParams;
  const r = listRecord(langOf(u.get("lang")), { kind: u.get("kind"), status: u.get("status"), q: u.get("q") });
  if (!r.ok) return Response.json({ ok: false, error: "invalid", problems: r.problems }, { status: 400, headers: CORS });
  return Response.json({ ...r, count: r.objects.length, docs: "https://ittsuiworks.com/developers" }, { headers: { ...CORS, "cache-control": "public, max-age=300" } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
