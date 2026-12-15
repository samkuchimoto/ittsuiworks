import { CORS } from "@/lib/model-api";

/** GET /api/v1/openapi.json: the public API as OpenAPI 3.1, for client generators and agents (15 Dec 2026). */
const obj = { type: "object", additionalProperties: true };
const ok = (description: string) => ({ 200: { description, content: { "application/json": { schema: obj } } } });
const errors = { 400: { description: "invalid: problems lists each one" }, 401: { description: "invalid_key" }, 429: { description: "rate_limited" } };
const body = (description: string, schema: object = obj) => ({ required: true, description, content: { "application/json": { schema } } });
const lang = { name: "lang", in: "query", schema: { type: "string", enum: ["en", "ja"] } };

const SPEC = {
  openapi: "3.1.0",
  info: {
    title: "Ittsui Works API",
    version: "1.0.0",
    description:
      "The research record (questions, frozen tests, instruments, datasets, prior work, linked) and the instruments: Ittsui Test · Contact, DK, the Impact lab. Free in early access: 30 calls an hour per IP without a key, 1,000 with a free key (https://ittsuiworks.com/test#access). Simulation and computation; no certification, conformity or novelty claimed.",
    contact: { url: "https://ittsuiworks.com/developers" },
  },
  servers: [{ url: "https://ittsuiworks.com" }],
  components: { securitySchemes: { key: { type: "http", scheme: "bearer", description: "Optional early-access key, itk_..." } } },
  security: [{}, { key: [] }],
  paths: {
    "/api/v1/record": {
      get: {
        operationId: "recordList",
        summary: "The record as linked objects",
        parameters: [
          { name: "kind", in: "query", schema: { type: "string", enum: ["question", "test", "instrument", "data", "work"] } },
          { name: "status", in: "query", schema: { type: "string", enum: ["met", "partial", "failed", "next", "notrun", "open"] } },
          { name: "q", in: "query", schema: { type: "string" } },
          lang,
        ],
        responses: { ...ok("objects, links, vocabulary"), 400: errors[400] },
      },
    },
    "/api/v1/record/{id}": {
      get: { operationId: "recordGet", summary: "One object with its links", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }, lang], responses: { ...ok("object, links"), 404: { description: "not_found" } } },
    },
    "/api/v1/contact": { get: { operationId: "contactSchema", summary: "Contact: fields, examples, limitations, self-check", responses: ok("schema") } },
    "/api/v1/contact/evaluate": {
      post: { operationId: "contactEvaluate", summary: "How hard could a robot press on a person", requestBody: body("{ scenario } or { scenarios }; optional pass_on, include_trace, spot_tests"), responses: { ...ok("results with pass and evidence_sha256"), ...errors } },
    },
    "/api/v1/dk": { get: { operationId: "dkSchema", summary: "DK: fields, metrics, limits, self-check", responses: ok("schema") } },
    "/api/v1/dk/analyze": {
      post: { operationId: "dkAnalyze", summary: "A model's predictions against what happened", requestBody: body("{ csv } or { columns, rows }, config; optional marks or lock"), responses: { ...ok("report, pass, evidence_sha256"), ...errors } },
    },
    "/api/v1/dk/lock": { post: { operationId: "dkLock", summary: "Register a prediction's SHA-256 before the test", requestBody: body("{ sha256, title?, lock? }"), responses: { ...ok("registration time"), ...errors } } },
    "/api/v1/impact": {
      get: { operationId: "impactSchema", summary: "Impact lab: pads, impact range, units", responses: ok("schema") },
      post: {
        operationId: "impactStrike",
        summary: "Peak force of each simulated pad",
        requestBody: body("{ xc, v0, M } or { impacts: [...] }", { type: "object", properties: { xc: { type: "number" }, v0: { type: "number" }, M: { type: "number" }, impacts: { type: "array", items: { type: "object" } } } }),
        responses: { ...ok("results"), ...errors },
      },
    },
    "/api/mcp": { post: { operationId: "mcp", summary: "Model Context Protocol (JSON-RPC 2.0): the same record and instruments as tools", requestBody: body("JSON-RPC 2.0 message"), responses: ok("JSON-RPC 2.0 answer") } },
  },
};

export function GET() {
  return Response.json(SPEC, { headers: { ...CORS, "cache-control": "public, max-age=3600" } });
}
