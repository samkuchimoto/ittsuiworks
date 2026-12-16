/** The MCP tools of /api/mcp (15 Dec 2026), also rendered in /docs/mcp. */
const lang = { type: "string", enum: ["en", "ja"], description: "Language of titles and texts (default en)" };

export const TOOLS = [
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
