/**
 * Benchmark R: the task model's principle on real projects (OR&S DSLIB v3.4), against standard methods.
 *   node scripts/bench-dslib.ts --dev          development run on synthetic projects (seeds 1000-1999), writes nothing
 *   node scripts/bench-dslib.ts --final <projects.json>
 *                                              the one run on the real data, with the frozen seed of
 *                                              benchmark-prereg.json; writes benchmark-results.json once
 * The data are not in this repository: download DSLIB v3.4 from the authors' GitHub release (URL and SHA-256 in
 * benchmark-prereg.json) and convert it with the parser described there.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { METHODS, bootstrapDiff, prepare, runAll, summarize, synthetic, type Project, type Row } from "../src/lib/taskmodel/benchmark.ts";

const final = process.argv.includes("--final");
const prereg = JSON.parse(readFileSync("src/lib/taskmodel/benchmark-prereg.json", "utf8"));
const out = "src/lib/taskmodel/benchmark-results.json";
if (final && existsSync(out)) {
  console.error("benchmark-results.json exists: the final run happens once.");
  process.exit(1);
}
const checkpoints: number[] = prereg.checkpoints;
const seed: number = final ? prereg.seed : 1000;
const runs: number = prereg.runs;

let projects: Project[];
let dataHash = "synthetic";
if (final) {
  const path = process.argv[process.argv.indexOf("--final") + 1];
  const text = readFileSync(path, "utf8");
  dataHash = createHash("sha256").update(text).digest("hex");
  projects = prepare(JSON.parse(text));
} else {
  projects = synthetic(1001);
}
const started = Date.now();
const rows: Row[] = runAll(projects, checkpoints, seed, runs);
const summary: Record<string, Record<string, ReturnType<typeof summarize>>> = {};
for (const c of checkpoints) {
  summary[String(c)] = {};
  for (const m of METHODS) summary[String(c)][m] = summarize(rows, m, c);
}
const ci: Record<string, [number, number]> = {};
for (const c of checkpoints) for (const b of ["B1", "B2", "B3"] as const) ci[`M-${b}@${c}`] = bootstrapDiff(rows, "M", b, c, seed + 7);

console.log(`${projects.length} projects, ${projects.reduce((s, p) => s + p.activities.length, 0)} activities, ${((Date.now() - started) / 1000).toFixed(1)} s`);
for (const c of checkpoints) {
  console.log(`\ncheckpoint ${c}`);
  for (const m of METHODS) {
    const s = summary[String(c)][m];
    console.log(`  ${m.padEnd(3)} pinball ${s.pinball.toFixed(4)}  MdAPE ${(s.mdape * 100).toFixed(1)}%  P10-P90 coverage ${s.coverage80.toFixed(3)}`);
  }
  for (const b of ["B1", "B2", "B3"]) console.log(`  M - ${b} pinball, 95% CI [${ci[`M-${b}@${c}`].map((x) => x.toFixed(4)).join(", ")}]`);
}

// Pass marks, exactly as frozen.
const S = (c: number, m: string) => summary[String(c)][m];
const verdicts = {
  D1: S(0.5, "M").pinball < S(0.5, "B1").pinball,
  D2: S(0.5, "M").pinball < S(0.5, "B2").pinball,
  D3: S(0.5, "M").coverage80 >= 0.7 && S(0.5, "M").coverage80 <= 0.9,
  D4: S(0, "B3").coverage80 < 0.6 && S(0, "M").coverage80 >= 0.7 && S(0, "M").coverage80 <= 0.9,
  D5: S(0.25, "M").pinball < S(0.25, "B1").pinball,
};
console.log("\n", verdicts);

if (final) {
  const commit = execSync("git rev-parse --short HEAD").toString().trim();
  const sectors: Record<string, number> = {};
  for (const p of projects) sectors[p.sector] = (sectors[p.sector] ?? 0) + 1;
  writeFileSync(
    out,
    JSON.stringify(
      {
        ranAt: new Date().toISOString(),
        commit,
        dataSha256: dataHash,
        projects: projects.length,
        activities: projects.reduce((s, p) => s + p.activities.length, 0),
        sectors,
        seed,
        runs,
        seconds: Math.round((Date.now() - started) / 1000),
        summary,
        ci,
        verdicts,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`wrote ${out}`);
}
