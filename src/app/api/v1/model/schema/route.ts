import { JSON_SCHEMA } from "@/lib/taskmodel/protocol";
import { CORS } from "@/lib/model-api";

/** The trade-work recording protocol 0.1 as a JSON Schema (draft 2020-12). */
export function GET() {
  return new Response(JSON.stringify(JSON_SCHEMA, null, 2), { headers: { ...CORS, "content-type": "application/schema+json; charset=utf-8", "content-disposition": 'inline; filename="ittsui-trade-work-0.1.schema.json"' } });
}
