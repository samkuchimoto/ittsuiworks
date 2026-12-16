import { CORS } from "@/lib/model-api";
import { SPEC } from "@/lib/dev/openapi";

/** GET /api/v1/openapi.json: the public API as OpenAPI 3.1, for client generators and agents (15 Dec 2026). */
export function GET() {
  return Response.json(SPEC, { headers: { ...CORS, "cache-control": "public, max-age=3600" } });
}
