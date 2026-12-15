import { CORS } from "@/lib/model-api";
import { getRecord, langOf } from "@/lib/dev/record";

/** GET /api/v1/record/{id}?lang=en|ja: one object, with every link in and out. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = getRecord(langOf(new URL(request.url).searchParams.get("lang")), id.slice(0, 80));
  if (!r) return Response.json({ ok: false, error: "not_found", hint: "GET /api/v1/record lists every id" }, { status: 404, headers: CORS });
  return Response.json({ ok: true, ...r }, { headers: { ...CORS, "cache-control": "public, max-age=300" } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
