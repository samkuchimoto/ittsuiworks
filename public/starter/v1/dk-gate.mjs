#!/usr/bin/env node
// DK build gate, v1 (Ittsui Works, MIT licence). Node 20 or later, no dependencies.
//
// Sends your model's predictions and what really happened to DK (https://ittsuiworks.com/dk) and fails the build when
// a pass mark does not hold. Nothing you send is kept.
//
//   node dk-gate.mjs <data.csv> --config dk-config.json --marks marks.json
//   node dk-gate.mjs <data.csv> --config dk-config.json --lock dk-lock.json [--require-registered]
//
// --marks             pass marks, e.g. [{ "metric": "median_abs_error", "op": "<=", "value": 0.05 }]
// --lock              a lock frozen at https://ittsuiworks.com/dk#freeze before the data existed; its marks are used
// --require-registered  also fail when the server has no record of the lock being frozen first
// ITTSUI_KEY          optional key (1,000 calls an hour instead of 30): https://ittsuiworks.com/test#access
//
// Exit code: 0 every mark held, 1 a mark failed or could not be measured, 2 a usage or network problem.

import { readFileSync } from "node:fs";

const API = process.env.ITTSUI_API ?? "https://ittsuiworks.com/api/v1/dk/analyze";

async function main(args) {
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const file = args.find((a, i) => !a.startsWith("--") && !/^--(config|marks|lock)$/.test(args[i - 1] ?? ""));
  if (!file || !opt("--config") || !(opt("--marks") || opt("--lock"))) {
    console.error("usage: node dk-gate.mjs <data.csv> --config dk-config.json (--marks marks.json | --lock dk-lock.json)");
    return 2;
  }
  const read = (p) => readFileSync(p, "utf8");
  const body = { csv: read(file), config: JSON.parse(read(opt("--config"))) };
  if (opt("--lock")) body.lock = JSON.parse(read(opt("--lock")));
  else body.marks = JSON.parse(read(opt("--marks")));

  const headers = { "content-type": "application/json" };
  if (process.env.ITTSUI_KEY) headers.authorization = `Bearer ${process.env.ITTSUI_KEY}`;
  let res;
  let out;
  try {
    res = await fetch(API, { method: "POST", headers, body: JSON.stringify(body) });
    out = await res.json();
  } catch (e) {
    console.error(`DK could not be reached: ${e.message}`);
    return 2;
  }
  if (!out.ok) {
    console.error(`DK refused the request (${res.status}): ${[out.error, ...(out.problems ?? [])].join("; ")}`);
    return 2;
  }

  for (const m of out.report.marks) {
    const what = m.column ? `${m.metric} (${m.column}, ${m.kind}${m.group ? `, ${m.group}` : ""})` : m.metric;
    const state = m.holds === true ? "held  " : m.holds === false ? "FAILED" : "n/a   ";
    console.log(`${state} ${what} ${m.op} ${m.value}   actual ${m.actual === null ? "not measured" : Number(m.actual.toPrecision(4))}`);
  }
  const registered = out.lock?.registered_at ?? null;
  if (out.lock) console.log(`lock ${out.lock.sha256.slice(0, 16)}…  ${registered ? `frozen first, registered ${registered}` : "not registered on the server"}`);
  console.log(`DK ${out.dk.version} · ${out.report.data.rows_used} rows · evidence SHA-256 ${out.evidence_sha256}`);

  if (args.includes("--require-registered") && !registered) {
    console.error("The lock is not registered: nothing shows it was frozen before the data.");
    return 1;
  }
  return out.pass === true ? 0 : 1;
}

// Set the exit code and let Node finish on its own (exiting at once can crash Node on Windows after a request).
main(process.argv.slice(2)).then(
  (code) => (process.exitCode = code),
  (e) => {
    console.error(e.message);
    process.exitCode = 2;
  },
);
