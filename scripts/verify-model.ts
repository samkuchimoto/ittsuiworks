/**
 * Runs the task model's verification suite.
 *   node scripts/verify-model.ts            development run on seeds 1001-1004 (prints, writes nothing)
 *   node scripts/verify-model.ts --final    the one run on the frozen seeds of preregistered.json; writes results.json
 * Each world test runs twice: "frozen" = the protocol as frozen (line records only); "job" = records also carry their
 * job id and inspection outcome (added during development, after the freeze; reported separately, never instead).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { checkOvermanning, checkProtocol, checkReproducible, evaluate, type Metrics, type WorldId } from "../src/lib/taskmodel/verify.ts";

const final = process.argv.includes("--final");
const prereg = JSON.parse(readFileSync("src/lib/taskmodel/preregistered.json", "utf8"));
const out = "src/lib/taskmodel/results.json";
if (final && existsSync(out)) {
  console.error("results.json exists: the final run happens once. Delete it only to record a re-run as a deviation.");
  process.exit(1);
}
const seeds = final ? prereg.seeds : { world: 1001, history: 1002, heldOut: 1003, simulation: 1004 };
const started = Date.now();
const metrics: Record<string, Metrics> = {};
const get = (w: WorldId, h: number, jobInfo: boolean) => {
  const key = `${w}-H${h}${jobInfo ? "-job" : ""}`;
  if (!metrics[key]) {
    metrics[key] = evaluate(w, h, { seeds, jobInfo });
    const m = metrics[key];
    console.log(
      key.padEnd(11),
      `floor ${(m.floor * 100).toFixed(1)}%  MdAPE ${(m.mdape * 100).toFixed(1)}%  table ${(m.tableMdape * 100).toFixed(1)}%  P50 ${m.cov50.toFixed(3)}  P80 ${m.cov80.toFixed(3)}  P90 ${m.cov90.toFixed(3)}  >table ${m.tableExceed.toFixed(3)}  rho ${m.rho.toFixed(2)}`,
    );
  }
  return metrics[key];
};

const between = (x: number, a: number, b: number) => x >= a && x <= b;
const fmt = (x: number) => x.toFixed(3);
type Outcome = { result: string; passed: boolean | null };

function worldTests(jobInfo: boolean): Record<string, Outcome> {
  const W1H0 = get("W1", 0, jobInfo);
  const W1H20 = get("W1", 20, jobInfo);
  const W1H60 = get("W1", 60, jobInfo);
  const W2H60 = get("W2", 60, jobInfo);
  const W3H60 = get("W3", 60, jobInfo);
  const W4H60 = get("W4", 60, jobInfo);
  return {
    T1: { result: `P80 coverage ${fmt(W1H0.cov80)}`, passed: between(W1H0.cov80, 0.7, 0.9) },
    T2: { result: `MdAPE ${fmt(W1H60.mdape)} vs ${fmt(W1H0.mdape)} at H = 0 (ratio ${fmt(W1H60.mdape / W1H0.mdape)}); noise floor ${fmt(W1H60.floor)}`, passed: W1H60.mdape <= 0.6 * W1H0.mdape },
    T3: { result: `P80 coverage ${fmt(W1H60.cov80)}`, passed: between(W1H60.cov80, 0.75, 0.85) },
    T4: { result: `MdAPE ${fmt(W1H60.mdape)} vs static table ${fmt(W1H60.tableMdape)} (ratio ${fmt(W1H60.mdape / W1H60.tableMdape)})`, passed: W1H60.mdape <= 0.7 * W1H60.tableMdape },
    T5: { result: `${fmt(W1H0.tableExceed)} of jobs took longer than the static table`, passed: W1H0.tableExceed >= 0.6 },
    T6: { result: `P80 coverage ${fmt(W2H60.cov80)}`, passed: between(W2H60.cov80, 0.75, 0.85) },
    T7: { result: `P90 coverage ${fmt(W3H60.cov90)}`, passed: W3H60.cov90 >= 0.85 },
    T8: { result: `P80 coverage ${fmt(W4H60.cov80)}; learned shared spread ${fmt(W4H60.rho)} (true 0.6)`, passed: between(W4H60.cov80, 0.75, 0.85) },
    T9: { result: `MdAPE ${fmt(W1H20.mdape)} vs ${fmt(W1H0.mdape)} at H = 0 (ratio ${fmt(W1H20.mdape / W1H0.mdape)})`, passed: W1H20.mdape <= 0.8 * W1H0.mdape },
  };
}

const rep = checkReproducible();
const over = checkOvermanning();
const proto = checkProtocol();
const fixed: Record<string, Outcome> = {
  V1: { result: `same seed identical: ${rep.same}; other seed different: ${rep.different}`, passed: rep.same && rep.different },
  V2: {
    result: `${over.filter((o) => o.pass).length}/${over.length} tasks; paid hours x${fmt(Math.min(...over.map((o) => o.paidRatio)))}-${fmt(Math.max(...over.map((o) => o.paidRatio)))}, days x${fmt(Math.min(...over.map((o) => o.daysRatio)))}-${fmt(Math.max(...over.map((o) => o.daysRatio)))}`,
    passed: over.every((o) => o.pass),
  },
  S1: {
    result: `${proto.valid.filter(Boolean).length}/3 examples valid; ${proto.rejected.filter((r) => r.pass).length}/5 broken records rejected for the expected field`,
    passed: proto.valid.every(Boolean) && proto.rejected.every((r) => r.pass),
  },
  N1: { result: "not tested: 0 field records", passed: null },
  N2: { result: "not tested: no recordings", passed: null },
};
const frozen = worldTests(false);
const withJobs = worldTests(true);
const label = (r: Outcome) => (r.passed === null ? "NOT TESTED" : r.passed ? "PASSED" : "FAILED");
for (const id of ["V1", "V2", "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "S1", "N1", "N2"]) {
  const r = fixed[id] ?? frozen[id];
  const j = withJobs[id];
  console.log(id.padEnd(3), label(r).padEnd(10), r.result, j ? ` || with job records: ${label(j)} ${j.result}` : "");
}
console.log(`${((Date.now() - started) / 1000).toFixed(1)} s`);

if (final) {
  const commit = execSync("git rev-parse --short HEAD").toString().trim();
  writeFileSync(out, JSON.stringify({ ranAt: new Date().toISOString(), commit, seeds, results: { ...fixed, ...frozen }, withJobRecords: withJobs, metrics, overmanning: over, protocol: proto }, null, 2) + "\n");
  console.log("wrote", out);
}
