/** The public API as OpenAPI 3.1 (15 Dec 2026): served at /api/v1/openapi.json and rendered as the API reference in /docs/api. */
const obj = { type: "object", additionalProperties: true };
const ok = (description: string) => ({ 200: { description, content: { "application/json": { schema: obj } } } });
const errors = { 400: { description: "invalid: problems lists each one" }, 401: { description: "invalid_key" }, 429: { description: "rate_limited" } };
const body = (description: string, schema: object = obj) => ({ required: true, description, content: { "application/json": { schema } } });
const lang = { name: "lang", in: "query", schema: { type: "string", enum: ["en", "ja"] } };
const READ = "Not limited. Cached for up to five minutes.";
const RUN = "Limited: 30 calls an hour per IP without a key, 1,000 with a free key. Nothing you send is kept.";

export const SPEC = {
  openapi: "3.1.0",
  info: {
    title: "Ittsui Works API",
    version: "1.0.0",
    description:
      "The research record (questions, frozen tests, instruments, datasets, prior work, linked) and the instruments: Ittsui Test · Contact, DK, the Impact lab. Free in early access. Reading (GET) is not limited. Running an instrument (POST): 30 calls an hour per IP without a key, 1,000 with a free key (https://ittsuiworks.com/test#access). Simulation and computation; no certification, conformity or novelty claimed.",
    contact: { url: "https://ittsuiworks.com/developers" },
  },
  servers: [{ url: "https://ittsuiworks.com" }],
  components: { securitySchemes: { key: { type: "http", scheme: "bearer", description: "Optional early-access key, itk_..." } } },
  security: [{}, { key: [] }],
  paths: {
    "/api/v1/record": {
      get: {
        operationId: "recordList",
        description: READ,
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
      get: { operationId: "recordGet", description: READ, summary: "One object with its links", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }, lang], responses: { ...ok("object, links"), 404: { description: "not_found" } } },
    },
    "/api/v1/contact": { get: { operationId: "contactSchema", description: READ, summary: "Contact: fields, examples, limitations, self-check", responses: ok("schema") } },
    "/api/v1/contact/evaluate": {
      post: { operationId: "contactEvaluate", description: RUN, summary: "How hard could a robot press on a person", requestBody: body("{ scenario } or { scenarios }; optional pass_on, include_trace, spot_tests"), responses: { ...ok("results with pass and evidence_sha256"), ...errors } },
    },
    "/api/v1/dk": { get: { operationId: "dkSchema", description: READ, summary: "DK: fields, metrics, limits, self-check", responses: ok("schema") } },
    "/api/v1/dk/analyze": {
      post: { operationId: "dkAnalyze", description: RUN, summary: "A model's predictions against what happened", requestBody: body("{ csv } or { columns, rows }, config; optional marks or lock"), responses: { ...ok("report, pass, evidence_sha256"), ...errors } },
    },
    "/api/v1/dk/lock": { post: { operationId: "dkLock", description: "From scripts with a free key (limited as a run); from the page, with a bot check. Keeps the SHA-256, the title if given and the time it was first seen; the prediction's text only if you send it (lock) to publish it.", summary: "Register a prediction's SHA-256 before the test", requestBody: body("{ sha256, title?, lock? }"), responses: { ...ok("registration time"), ...errors } } },
    "/api/v1/dk/lock/{sha256}": {
      get: { operationId: "dkLockGet", description: READ, summary: "When this hash was first registered, and its text if published", parameters: [{ name: "sha256", in: "path", required: true, schema: { type: "string" } }], responses: { ...ok("sha256, registered_at, title, doc"), 404: { description: "not_found" } } },
    },
    "/api/v1/impact": {
      get: { operationId: "impactSchema", description: READ, summary: "Impact lab: pads, impact range, units", responses: ok("schema") },
      post: {
        operationId: "impactStrike",
        description: RUN,
        summary: "Peak force of each simulated pad",
        requestBody: body("{ xc, v0, M } or { impacts: [...] }", { type: "object", properties: { xc: { type: "number" }, v0: { type: "number" }, M: { type: "number" }, impacts: { type: "array", items: { type: "object" } } } }),
        responses: { ...ok("results"), ...errors },
      },
    },
    "/api/mcp": { post: { operationId: "mcp", description: "Reading tools are not limited; instrument tools are limited exactly as the API they call.", summary: "Model Context Protocol (JSON-RPC 2.0): the same record and instruments as tools", requestBody: body("JSON-RPC 2.0 message"), responses: ok("JSON-RPC 2.0 answer") } },
  },
};
