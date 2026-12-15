import { createHash } from "node:crypto";
import { GET as contactSchema } from "@/app/api/v1/contact/route";
import { POST as contactEvaluate } from "@/app/api/v1/contact/evaluate/route";
import { GET as dkSchema } from "@/app/api/v1/dk/route";
import { POST as dkAnalyze } from "@/app/api/v1/dk/analyze/route";
import { GET as impactSchema, POST as impactStrike } from "@/app/api/v1/impact/route";
import { getRecord, langOf, listRecord } from "@/lib/dev/record";
import { ontology } from "@/content/ontology";
import { SITE_URL } from "@/lib/site";

export const maxDuration = 60;

/**
 * POST /api/mcp: the Model Context Protocol over HTTP (JSON-RPC 2.0, answered as JSON, stateless), 15 Dec 2026.
 * AI agents read the record and run the instruments as tools. Each instrument tool runs the same public API handler,
 * with the caller's own headers, so results, limits, keys and errors are identical to the API.
 */
const SUPPORTED = ["2025-06-18", "2025-03-26", "2024-11-05"];
const VERSION = "1.0.0";
const lang = { type: "string", enum: ["en", "ja"], description: "Language of titles and texts (default en)" };

const TOOLS = [
  {
    name: "record_search",
    title: "Search the Ittsui Works record",
    description:
      "Questions, frozen tests (with pass marks met, lock SHA-256 and dates), instruments, datasets (with file URL and SHA-256) and prior work, and how they link. Filter by kind, status or text. Failures are kept and returned like passes.",
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", enum: ["question", "test", "instrument", "data", "work"] },
        status: { type: "string", enum: ["met", "partial", "failed", "next", "notrun", "open"], description: "met: every frozen mark met; partial: some failed; failed: none met" },
        q: { type: "string", description: "Text to find in titles and texts" },
        lang,
      },
    },
  },
  {
    name: "record_object",
    title: "One object of the record, with its links",
    description: "One object by id (for example l4, dk3, v1, q-learn, i-contact) with every link in and out.",
    inputSchema: { type: "object", properties: { id: { type: "string" }, lang }, required: ["id"] },
  },
  {
    name: "verify_dataset",
    title: "Check a published dataset's SHA-256",
    description: "Downloads a dataset of the record and compares its SHA-256 with the published one. Give a dataset id from record_search (kind data).",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
  },
  {
    name: "instrument_schema",
    title: "Fields, limits and limitations of an instrument",
    description: "contact: robot-to-body contact (Ittsui Test). dk: model predictions against what happened. impact: the Impact lab's simulated pads.",
    inputSchema: { type: "object", properties: { instrument: { type: "string", enum: ["contact", "dk", "impact"] } }, required: ["instrument"] },
  },
  {
    name: "contact_evaluate",
    title: "How hard could this robot press on a person?",
    description:
      "Robot-to-body contact with the robot's detection, latency and braking in the loop: peak force and pressure, the highest speed inside the limits, an uncertainty band, SHA-256 evidence. Body: { scenario } or { scenarios }, as POST /api/v1/contact/evaluate (instrument_schema contact gives the fields). Simulation; no certification or conformity claimed.",
    inputSchema: { type: "object", additionalProperties: true },
  },
  {
    name: "dk_analyze",
    title: "Where is this model wrong, and does it know?",
    description:
      "Predictions against what happened (a CSV, or columns and rows, and a config): how wrong, whether it beats a straight line or the base rate, whether its intervals are honest, which error patterns survive correction for every pattern tried and a held-out half. Body as POST /api/v1/dk/analyze (instrument_schema dk gives the fields).",
    inputSchema: { type: "object", additionalProperties: true },
  },
  {
    name: "impact_strike",
    title: "Strike the simulated pads",
    description: "Peak force of each Impact lab pad (learned, exact-gradient reference, best uniform, uniform same budget) on given impacts. Body: { xc, v0, M } or { impacts: [...] }. Simulation only, model units.",
    inputSchema: { type: "object", properties: { xc: { type: "number" }, v0: { type: "number" }, M: { type: "number" }, impacts: { type: "array", items: { type: "object" } } } },
  },
];

type Args = Record<string, unknown>;
const pass = (req: Request, url: string, method: "GET" | "POST", body?: unknown) =>
  new Request(url, {
    method,
    headers: Object.fromEntries(["authorization", "x-forwarded-for", "x-real-ip", "user-agent"].flatMap((h) => (req.headers.get(h) ? [[h, req.headers.get(h)!]] : [])).concat([["content-type", "application/json"]])),
    body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
  });

async function run(req: Request, name: string, a: Args): Promise<{ status: number; body: unknown }> {
  const l = langOf(typeof a.lang === "string" ? a.lang : null);
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  const out = async (r: Response) => ({ status: r.status, body: await r.json() });
  switch (name) {
    case "record_search": {
      const r = listRecord(l, { kind: str(a.kind), status: str(a.status), q: str(a.q) });
      return r.ok ? { status: 200, body: { count: r.objects.length, objects: r.objects, links: r.links } } : { status: 400, body: r };
    }
    case "record_object": {
      const r = getRecord(l, String(a.id ?? ""));
      return r ? { status: 200, body: r } : { status: 404, body: { error: "not_found" } };
    }
    case "verify_dataset": {
      const o = ontology("en").objs.find((x) => x.id === a.id && x.kind === "data");
      if (!o?.file || !o.hash) return { status: 404, body: { error: "not_found", hint: "record_search with kind data lists the datasets" } };
      const res = await fetch(`${SITE_URL}${o.file}`, { cache: "no-store" });
      if (!res.ok) return { status: 502, body: { error: "fetch_failed", status: res.status } };
      const got = createHash("sha256").update(Buffer.from(await res.arrayBuffer())).digest("hex");
      return { status: 200, body: { id: o.id, file: `${SITE_URL}${o.file}`, published_sha256: o.hash, computed_sha256: got, same: got === o.hash } };
    }
    case "instrument_schema":
      return a.instrument === "contact" ? out(await contactSchema()) : a.instrument === "dk" ? out(await dkSchema()) : a.instrument === "impact" ? out(impactSchema()) : { status: 400, body: { error: "instrument: contact, dk or impact" } };
    case "contact_evaluate":
      return out(await contactEvaluate(pass(req, `${SITE_URL}/api/v1/contact/evaluate`, "POST", a)));
    case "dk_analyze":
      return out(await dkAnalyze(pass(req, `${SITE_URL}/api/v1/dk/analyze`, "POST", a)));
    case "impact_strike":
      return out(await impactStrike(pass(req, `${SITE_URL}/api/v1/impact`, "POST", a)));
  }
  return { status: 404, body: { error: "unknown_tool" } };
}

type Msg = { jsonrpc?: string; id?: string | number | null; method?: string; params?: { protocolVersion?: string; name?: string; arguments?: Args } };

async function answer(req: Request, msg: Msg) {
  const id = msg?.id ?? null;
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  const err = (code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return err(-32600, "Invalid request");
  if (msg.id === undefined) return null;
  const p = msg.params ?? {};
  switch (msg.method) {
    case "initialize":
      return ok({
        protocolVersion: SUPPORTED.includes(p.protocolVersion ?? "") ? p.protocolVersion : SUPPORTED[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "ittsuiworks", title: "Ittsui Works", version: VERSION },
        instructions:
          "The Ittsui Works research record and instruments. Every test was frozen (SHA-256) before it ran; failures are kept. Instruments are simulation or computation on your data; no certification, conformity or novelty is claimed.",
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call": {
      if (!TOOLS.some((t) => t.name === p.name)) return err(-32602, `Unknown tool: ${p.name}`);
      const { status, body } = await run(req, p.name!, p.arguments ?? {});
      return ok({ content: [{ type: "text", text: JSON.stringify(body, null, 2) }], structuredContent: body && typeof body === "object" && !Array.isArray(body) ? body : { value: body }, isError: status >= 400 });
    }
  }
  return err(-32601, `Method not found: ${msg.method}`);
}

const HEADERS = { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type, authorization, mcp-session-id, mcp-protocol-version", "cache-control": "no-store" };

export async function POST(request: Request) {
  let msg: Msg | Msg[];
  try {
    const text = await request.text();
    if (text.length > 2_100_000) throw new Error("too large");
    msg = JSON.parse(text);
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400, headers: HEADERS });
  }
  try {
    if (Array.isArray(msg)) {
      const out = (await Promise.all(msg.slice(0, 20).map((m) => answer(request, m)))).filter(Boolean);
      return out.length ? Response.json(out, { headers: HEADERS }) : new Response(null, { status: 202, headers: HEADERS });
    }
    const out = await answer(request, msg);
    return out ? Response.json(out, { headers: HEADERS }) : new Response(null, { status: 202, headers: HEADERS });
  } catch (e) {
    console.error("mcp error:", String((e as Error)?.message ?? e).slice(0, 200));
    return Response.json({ jsonrpc: "2.0", id: (msg as Msg)?.id ?? null, error: { code: -32603, message: "Internal error" } }, { status: 500, headers: HEADERS });
  }
}

export function GET() {
  return Response.json({ error: "POST JSON-RPC messages to this endpoint (Model Context Protocol). See https://ittsuiworks.com/developers#mcp" }, { status: 405, headers: HEADERS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: HEADERS });
}
