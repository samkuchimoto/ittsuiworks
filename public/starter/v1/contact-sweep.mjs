#!/usr/bin/env node
// Contact sweep, v1 (Ittsui Works, MIT licence). Node 20 or later, no dependencies.
//
// Runs one robot application at several speeds and reaction times through Ittsui Test · Contact
// (https://ittsuiworks.com/test) and prints where the force on the body crosses your limit. Nothing you send is kept.
// It is a simulation, not a measurement: no certification or conformity is claimed. Check the result on the real cell.
//
//   node contact-sweep.mjs [scenario.json] [--speeds 100,150,200,250] [--latencies 20,40,80] [--at 200]
//
// scenario.json  one scenario with the fields of GET https://ittsuiworks.com/api/v1/contact; without it, example B
// --at           the speed you plan to run (mm/s): exit 1 if it is over your limit at any reaction time swept
// ITTSUI_KEY     optional key (20 scenarios a call and 1,000 calls an hour, instead of 4 and 30)
//
// Exit code: 0 inside your limits (or no --at given), 1 --at is over a limit, 2 a usage or network problem.

import { readFileSync } from "node:fs";

const BASE = process.env.ITTSUI_API ?? "https://ittsuiworks.com/api/v1/contact";

async function main(args) {
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const list = (name, fallback) => (opt(name) ? opt(name).split(",").map(Number) : fallback);
  const headers = { "content-type": "application/json" };
  if (process.env.ITTSUI_KEY) headers.authorization = `Bearer ${process.env.ITTSUI_KEY}`;

  const file = args.find((a, i) => !a.startsWith("--") && !/^--(speeds|latencies|at)$/.test(args[i - 1] ?? ""));
  let scenario;
  try {
    scenario = file ? JSON.parse(readFileSync(file, "utf8")) : (await (await fetch(BASE)).json()).examples[1];
  } catch (e) {
    console.error(`No scenario: ${e.message}`);
    return 2;
  }
  const speeds = list("--speeds", [50, 100, 150, 200, 250, 300]);
  const latencies = list("--latencies", [scenario.latency_ms]);
  const at = opt("--at") === undefined ? null : Number(opt("--at"));
  if ([...speeds, ...latencies].some((x) => !Number.isFinite(x)) || (at !== null && !Number.isFinite(at))) {
    console.error("usage: node contact-sweep.mjs [scenario.json] [--speeds 100,150,200] [--latencies 20,40,80] [--at 200]");
    return 2;
  }

  const grid = latencies.flatMap((l) => [...speeds, ...(at !== null && !speeds.includes(at) ? [at] : [])].map((v) => ({ ...scenario, label: `${l} ms, ${v} mm/s`, latency_ms: l, speed_mm_s: v })));
  const per = process.env.ITTSUI_KEY ? 20 : 4;
  const results = [];
  for (let i = 0; i < grid.length; i += per) {
    let out;
    try {
      const res = await fetch(`${BASE}/evaluate`, { method: "POST", headers, body: JSON.stringify({ scenarios: grid.slice(i, i + per), pass_on: "band" }) });
      out = await res.json();
      if (!out.ok) throw new Error(`${res.status} ${[out.error, ...(out.problems ?? [])].join("; ")}`);
    } catch (e) {
      console.error(`Ittsui Test refused or could not be reached: ${e.message}`);
      return 2;
    }
    results.push(...out.results);
  }

  const limit = scenario.force_limit_N;
  console.log(`${scenario.label ?? "scenario"} · force limit ${limit} N · ${grid.length} runs, band ±${scenario.tolerance_pct} %`);
  console.log("reaction  speed     peak force   inside the band");
  for (const r of results) {
    const e = r.evaluation;
    console.log(`${String(e.inputs.latency_ms).padStart(5)} ms ${String(e.inputs.speed_mm_s).padStart(6)} mm/s ${String(Math.round(e.nominal.peak_force_N)).padStart(8)} N   ${r.pass ? "yes" : "NO"}`);
  }
  let over = false;
  for (const l of latencies) {
    const r = results.find((x) => x.evaluation.inputs.latency_ms === l);
    const m = r.evaluation.max_speed;
    console.log(`reaction ${l} ms: highest speed inside your limits ${Math.round(m.nominal_mm_s)} mm/s (${Math.round(m.adverse_mm_s)} mm/s at the band's adverse corner; the usual estimate says ${Math.round(m.closed_form_mm_s)})`);
    if (at !== null) {
      const p = results.find((x) => x.evaluation.inputs.latency_ms === l && x.evaluation.inputs.speed_mm_s === at);
      if (p && !p.pass) over = true;
    }
  }
  console.log(`engine ${results[0].evaluation.engine.version} · simulation; check it on the real cell`);
  if (at !== null) console.log(over ? `${at} mm/s is over your limit for at least one reaction time.` : `${at} mm/s stays inside your limits for every reaction time swept.`);
  return over ? 1 : 0;
}

// Set the exit code and let Node finish on its own (exiting at once can crash Node on Windows after a request).
main(process.argv.slice(2)).then(
  (code) => (process.exitCode = code),
  (e) => {
    console.error(e.message);
    process.exitCode = 2;
  },
);
