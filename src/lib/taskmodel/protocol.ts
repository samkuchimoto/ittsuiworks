/**
 * The Ittsui trade-work recording protocol v0.1 (6 Dec 2026): how one licensed trade task is recorded so a robot maker
 * or AI lab can use it, and so the task model can learn from it. A record = the task, the site conditions, the worker
 * (pseudonymous, licence checked), the consent, the capture set-up, time segments labelled with the same subtasks,
 * statuses and reasons as the task model, the outcome, and privacy checks.
 *
 * validateRecording() is the protocol's quality gate. Test S1 (preregistered.json) checks it on the examples below.
 * Nothing here records anyone: there are no recordings on 6 Dec 2026 (test N2 is "not tested").
 */
import { TASK } from "./catalogue.ts";
import { FACTORS, type Conditions } from "./model.ts";

export const PROTOCOL_ID = "ittsui-trade-work/0.1";
export const VIEWS = ["pov", "fixed", "hand"] as const;
export const STATUSES = ["human", "assisted", "candidate"] as const;
export const REASONS = ["judgment", "licence", "repair", "teaching", "routine", "instrument"] as const;
export const OUTCOMES = ["done", "rework", "abandoned"] as const;
export const SCOPES = ["recording", "annotation", "model-training", "resale"] as const;

export type Recording = {
  protocol: string;
  recordingId: string;
  task: { catalogueId?: string; description: string; trade: string };
  site: { country: string; facility: string; conditions: Conditions };
  worker: { pseudonym: string; licence: { type: string; jurisdiction: string; verified: boolean } | null; experienceYears: number };
  consent: { version: string; signedAt: string; scope: string[]; revocable: boolean; revenueShare: string };
  capture: { views: { id: string; device: string; fps: number }[]; audio: boolean; imu: boolean; force: boolean; start: string; end: string; sync: string };
  segments: { start: number; end: number; subtask: string; status: string; reason: string; outcome: string }[];
  outcome: { success: boolean; criteria: string; inspected: boolean; actualHours: number; crew: number };
  privacy: { facesBlurred: boolean; screensBlurred: boolean; locationRemoved: boolean };
};

export type Problem = { field: string; message: string };

const isDate = (s: unknown) => typeof s === "string" && !Number.isNaN(Date.parse(s));

/** All the protocol's rules; an empty list means the record can be released. */
export function validateRecording(r: Recording): Problem[] {
  const out: Problem[] = [];
  const bad = (field: string, message: string) => out.push({ field, message });
  if (r?.protocol !== PROTOCOL_ID) bad("protocol", `must be ${PROTOCOL_ID}`);
  if (!r?.recordingId || typeof r.recordingId !== "string") bad("recordingId", "required");
  if (!r?.task?.description) bad("task.description", "required");
  if (r?.task?.catalogueId && !TASK[r.task.catalogueId]) bad("task.catalogueId", "unknown catalogue task");
  const c = r?.site?.conditions;
  if (!c || !(c.access in FACTORS.access) || !(c.congestion in FACTORS.congestion) || !(c.week in FACTORS.week)) bad("site.conditions", "access, congestion and week are required");
  if (!r?.worker?.pseudonym) bad("worker.pseudonym", "required (never a real name)");
  const licensed = r?.task?.catalogueId ? TASK[r.task.catalogueId]?.subtasks.some((s) => s.reason === "licence") : false;
  if (licensed && !r?.worker?.licence?.verified) bad("worker.licence", "licensed task: the licence must be verified against the public register");
  if (!r?.consent || !isDate(r.consent.signedAt)) bad("consent.signedAt", "a signed consent with a date is required");
  else if (isDate(r.capture?.start) && Date.parse(r.consent.signedAt) > Date.parse(r.capture.start)) bad("consent.signedAt", "consent must be signed before recording starts");
  if (!r?.consent?.scope?.includes("recording")) bad("consent.scope", "must include recording");
  if (r?.consent?.scope?.some((s) => !(SCOPES as readonly string[]).includes(s))) bad("consent.scope", "unknown scope");
  if (r?.consent && r.consent.revocable !== true) bad("consent.revocable", "consent must be revocable");
  if (!r?.consent?.revenueShare) bad("consent.revenueShare", "the worker's share must be written");
  if (!r?.capture?.views?.length || r.capture.views.some((v) => !(VIEWS as readonly string[]).includes(v.id) || !(v.fps >= 24))) bad("capture.views", "at least one view (pov, fixed or hand) at 24 fps or more");
  const duration = isDate(r?.capture?.start) && isDate(r?.capture?.end) ? (Date.parse(r.capture.end) - Date.parse(r.capture.start)) / 1000 : NaN;
  if (!(duration > 0)) bad("capture.end", "must be after start");
  const segs = r?.segments ?? [];
  if (segs.length === 0) bad("segments", "at least one labelled segment");
  segs.forEach((s, i) => {
    if (!(s.end > s.start) || s.start < 0 || (duration > 0 && s.end > duration + 1)) bad(`segments[${i}]`, "times must lie inside the recording");
    if (i > 0 && s.start < segs[i - 1].end) bad(`segments[${i}]`, "segments must not overlap");
    if (!(STATUSES as readonly string[]).includes(s.status)) bad(`segments[${i}].status`, "human, assisted or candidate");
    if (!(REASONS as readonly string[]).includes(s.reason)) bad(`segments[${i}].reason`, "unknown reason");
    if (!(OUTCOMES as readonly string[]).includes(s.outcome)) bad(`segments[${i}].outcome`, "done, rework or abandoned");
    if (!s.subtask) bad(`segments[${i}].subtask`, "required");
  });
  if (!r?.outcome?.criteria) bad("outcome.criteria", "write what success means for this task");
  if (!(r?.outcome?.actualHours > 0) || !(Number.isInteger(r?.outcome?.crew) && r.outcome.crew >= 1)) bad("outcome", "actual hours and crew are required");
  if (!r?.privacy?.facesBlurred) bad("privacy.facesBlurred", "faces of everyone but the consenting worker must be blurred");
  if (!r?.privacy?.screensBlurred) bad("privacy.screensBlurred", "screens and labels with client data must be blurred");
  if (!r?.privacy?.locationRemoved) bad("privacy.locationRemoved", "location data must be removed");
  return out;
}

const base: Recording = {
  protocol: PROTOCOL_ID,
  recordingId: "example-001",
  task: { catalogueId: "e-term", description: "Terminate and test 12 branch circuits in a 225 A panel", trade: "electrical" },
  site: { country: "US", facility: "commercial", conditions: { access: "ground", live: false, congestion: "some", night: false, week: 40, outdoor: false, inspection: true } },
  worker: { pseudonym: "W-0001", licence: { type: "Journeyman electrician", jurisdiction: "US-TX", verified: true }, experienceYears: 9 },
  consent: { version: "consent-0.1", signedAt: "2026-12-01T08:00:00Z", scope: ["recording", "annotation", "model-training"], revocable: true, revenueShare: "Written per task before recording" },
  capture: { views: [{ id: "pov", device: "head-mounted camera", fps: 30 }, { id: "fixed", device: "tripod camera", fps: 30 }], audio: true, imu: true, force: false, start: "2026-12-01T09:00:00Z", end: "2026-12-01T12:30:00Z", sync: "clap" },
  segments: [
    { start: 0, end: 7200, subtask: "Terminate", status: "human", reason: "licence", outcome: "done" },
    { start: 7200, end: 10800, subtask: "Test insulation and continuity", status: "assisted", reason: "instrument", outcome: "done" },
    { start: 10800, end: 12600, subtask: "Record results", status: "candidate", reason: "routine", outcome: "done" },
  ],
  outcome: { success: true, criteria: "All circuits pass insulation and continuity tests; labels match the schedule", inspected: true, actualHours: 3.5, crew: 1 },
  privacy: { facesBlurred: true, screensBlurred: true, locationRemoved: true },
};

/** Three valid examples. */
export const EXAMPLES: Recording[] = [
  base,
  {
    ...base,
    recordingId: "example-002",
    task: { catalogueId: "d-cdu", description: "Fill, purge and pressure test one liquid-cooling CDU", trade: "datacenter" },
    site: { ...base.site, facility: "datacenter", conditions: { ...base.site.conditions, live: true } },
    worker: { pseudonym: "W-0002", licence: null, experienceYears: 4 },
    segments: [{ start: 0, end: 5400, subtask: "Fill, purge and pressure test", status: "assisted", reason: "instrument", outcome: "done" }],
    outcome: { success: true, criteria: "Loop holds test pressure for 30 minutes with no leak", inspected: false, actualHours: 3, crew: 2 },
  },
  {
    ...base,
    recordingId: "example-003",
    task: { catalogueId: "r-harness", description: "Replace the axis 4-6 cable harness of a 6-axis robot", trade: "robotics" },
    site: { ...base.site, country: "JP", facility: "industrial" },
    worker: { pseudonym: "W-0003", licence: null, experienceYears: 12 },
    segments: [
      { start: 0, end: 3600, subtask: "Lock out and remove", status: "human", reason: "judgment", outcome: "done" },
      { start: 3600, end: 10800, subtask: "Route and fit", status: "human", reason: "repair", outcome: "rework" },
      { start: 10800, end: 12600, subtask: "Recalibrate and test", status: "assisted", reason: "instrument", outcome: "done" },
    ],
    outcome: { success: true, criteria: "Robot reaches its master position and runs the test program without alarms", inspected: false, actualHours: 3.5, crew: 1 },
  },
];

/** Five broken records and the field each must be rejected for. */
export const BROKEN: { record: Recording; field: string }[] = [
  { record: { ...base, recordingId: "broken-consent", consent: { ...base.consent, signedAt: "2026-12-01T10:00:00Z" } }, field: "consent.signedAt" },
  { record: { ...base, recordingId: "broken-overlap", segments: [base.segments[0], { ...base.segments[1], start: 7000 }] }, field: "segments[1]" },
  { record: { ...base, recordingId: "broken-licence", worker: { ...base.worker, licence: { ...base.worker.licence!, verified: false } } }, field: "worker.licence" },
  { record: { ...base, recordingId: "broken-status", segments: [{ ...base.segments[0], status: "robot" }] }, field: "segments[0].status" },
  { record: { ...base, recordingId: "broken-privacy", privacy: { ...base.privacy, facesBlurred: false } }, field: "privacy.facesBlurred" },
];

/** The same rules as a JSON Schema (draft 2020-12) for teams that validate with their own tools; ordering and
 * cross-field rules (consent before capture, no overlap, licence for licensed tasks) live in validateRecording(). */
export const JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://ittsuiworks.com/protocol/schema.json",
  title: "Ittsui trade-work recording 0.1",
  type: "object",
  required: ["protocol", "recordingId", "task", "site", "worker", "consent", "capture", "segments", "outcome", "privacy"],
  properties: {
    protocol: { const: PROTOCOL_ID },
    recordingId: { type: "string", minLength: 1 },
    task: { type: "object", required: ["description", "trade"], properties: { catalogueId: { type: "string" }, description: { type: "string" }, trade: { enum: ["electrical", "hvac", "datacenter", "marine", "robotics"] } } },
    site: {
      type: "object",
      required: ["country", "facility", "conditions"],
      properties: {
        country: { type: "string", minLength: 2, maxLength: 2 },
        facility: { enum: ["datacenter", "industrial", "commercial", "marine", "other"] },
        conditions: {
          type: "object",
          required: ["access", "live", "congestion", "night", "week", "outdoor", "inspection"],
          properties: {
            access: { enum: ["ground", "ladder", "lift", "confined"] },
            live: { type: "boolean" },
            congestion: { enum: ["none", "some", "heavy"] },
            night: { type: "boolean" },
            week: { enum: [40, 50, 60] },
            outdoor: { type: "boolean" },
            inspection: { type: "boolean" },
          },
        },
      },
    },
    worker: {
      type: "object",
      required: ["pseudonym", "licence", "experienceYears"],
      properties: {
        pseudonym: { type: "string" },
        licence: { oneOf: [{ type: "null" }, { type: "object", required: ["type", "jurisdiction", "verified"], properties: { type: { type: "string" }, jurisdiction: { type: "string" }, verified: { type: "boolean" } } }] },
        experienceYears: { type: "number", minimum: 0 },
      },
    },
    consent: {
      type: "object",
      required: ["version", "signedAt", "scope", "revocable", "revenueShare"],
      properties: { version: { type: "string" }, signedAt: { type: "string", format: "date-time" }, scope: { type: "array", items: { enum: [...SCOPES] }, contains: { const: "recording" } }, revocable: { const: true }, revenueShare: { type: "string", minLength: 1 } },
    },
    capture: {
      type: "object",
      required: ["views", "audio", "imu", "force", "start", "end", "sync"],
      properties: {
        views: { type: "array", minItems: 1, items: { type: "object", required: ["id", "device", "fps"], properties: { id: { enum: [...VIEWS] }, device: { type: "string" }, fps: { type: "number", minimum: 24 } } } },
        audio: { type: "boolean" },
        imu: { type: "boolean" },
        force: { type: "boolean" },
        start: { type: "string", format: "date-time" },
        end: { type: "string", format: "date-time" },
        sync: { enum: ["clap", "timecode", "none"] },
      },
    },
    segments: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        required: ["start", "end", "subtask", "status", "reason", "outcome"],
        properties: { start: { type: "number", minimum: 0 }, end: { type: "number" }, subtask: { type: "string" }, status: { enum: [...STATUSES] }, reason: { enum: [...REASONS] }, outcome: { enum: [...OUTCOMES] } },
      },
    },
    outcome: { type: "object", required: ["success", "criteria", "inspected", "actualHours", "crew"], properties: { success: { type: "boolean" }, criteria: { type: "string", minLength: 1 }, inspected: { type: "boolean" }, actualHours: { type: "number", exclusiveMinimum: 0 }, crew: { type: "integer", minimum: 1 } } },
    privacy: { type: "object", required: ["facesBlurred", "screensBlurred", "locationRemoved"], properties: { facesBlurred: { const: true }, screensBlurred: { const: true }, locationRemoved: { const: true } } },
  },
} as const;
