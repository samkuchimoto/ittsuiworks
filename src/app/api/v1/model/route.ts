import { calibrate, validRecord, type JobRecord, type WorkRecord } from "@/lib/taskmodel/calibrate";
import { TASKS, TRADES } from "@/lib/taskmodel/catalogue";
import { DEFAULT_CONDITIONS, FACTORS, PRIORS, checkJob, simulate, type Job } from "@/lib/taskmodel/model";
import { CORS, admit, json, readJson } from "@/lib/model-api";

/**
 * Ittsui Works task model API v0.1.
 * GET  /api/v1/model   the catalogue (tasks, units, starting values, subtasks), condition factors and priors.
 * POST /api/v1/model   { job, seed?, runs?, records?, jobRecords? } -> the result; with records the model learns first.
 * Same job, seed and records give the same result (fingerprint). Free: 30 calls an hour per IP; keys lift it.
 */
export async function GET() {
  return json({
    model: "ittsui-task-model",
    version: "0.1",
    note: "Starting values are Ittsui Works' assumptions, not measurements; tested on simulated worlds and on 151 real projects (OR&S DSLIB), where a standard method, the calibrated index, beat it (https://ittsuiworks.com/tests).",
    trades: TRADES,
    tasks: TASKS,
    factors: FACTORS,
    priors: PRIORS,
    docs: "https://ittsuiworks.com/model#api",
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function POST(request: Request) {
  const admitted = admit(request, "model-api");
  if (!admitted.ok) return admitted.response;
  let body: { job?: Job; seed?: number; runs?: number; records?: WorkRecord[]; jobRecords?: JobRecord[] };
  try {
    body = (await readJson(request)) as typeof body;
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  // Left out, experience and conditions take the defaults (some experience, ground level, no congestion, 40 h week); the answer lists them.
  const given = body?.job && typeof body.job === "object" ? (body.job as Partial<Job>) : undefined;
  const assumed: string[] = [];
  if (given && given.experience === undefined) assumed.push("experience: some");
  if (given && (given.conditions === undefined || (typeof given.conditions === "object" && given.conditions !== null))) {
    for (const [k, v] of Object.entries(DEFAULT_CONDITIONS)) if ((given.conditions as Record<string, unknown> | undefined)?.[k] === undefined) assumed.push(`conditions.${k}: ${v}`);
  }
  const job = given ? ({ ...given, experience: given.experience ?? "some", conditions: given.conditions === undefined || (typeof given.conditions === "object" && given.conditions !== null) ? { ...DEFAULT_CONDITIONS, ...given.conditions } : given.conditions } as Job) : undefined;
  const problems = job ? checkJob(job) : ["job: required"];
  if (problems.length) return json({ ok: false, error: "invalid", problems }, 400);
  const records = Array.isArray(body.records) ? body.records.slice(0, 5000) : [];
  const jobRecords = Array.isArray(body.jobRecords) ? body.jobRecords.slice(0, 2000) : [];
  const usable = records.filter((r) => {
    try {
      return validRecord(r);
    } catch {
      return false;
    }
  });
  const seed = Number.isInteger(body.seed) ? Number(body.seed) : 1;
  const runs = Math.min(Number(body.runs) || 4000, admitted.keyed ? 20000 : 4000);
  const calibration = usable.length || jobRecords.length ? calibrate(usable, jobRecords.filter((j) => j && Array.isArray(j.waits))) : undefined;
  const result = simulate(job!, { seed, runs, calibration });
  return json({ ok: true, assumed, recordsUsed: usable.length, recordsRefused: records.length - usable.length, learned: calibration ? { rho: calibration.rho, inspection: calibration.inspection } : null, result });
}
