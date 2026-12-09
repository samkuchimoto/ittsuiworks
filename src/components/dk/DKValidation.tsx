import { DKS } from "@/content/dk-site";
import { LIMITATIONS } from "@/lib/dk/engine";
import dk1 from "@/lib/lab/dk1.json";
import dk2 from "@/lib/lab/dk2.json";
import dk3 from "@/lib/lab/dk3.json";
import v1 from "@/lib/lab/v1.json";

type Run = { id: string; date: string; where: string; lock_sha256: string; engine: { version: string }; n_per_arm: number; marks: { id: string; rule: string; op: string; value: number | number[]; actual: number; met: boolean }[]; met: number; of: number; reading: string; limitations: string[]; csv: { runs: { path: string; sha256: string } } };

const bound = (op: string, v: number | number[]) => (Array.isArray(v) ? `${v[0]}–${v[1]}` : `${op === "<=" ? "≤" : "≥"} ${v}`);
const share = (x: number) => (x >= 0.995 ? x.toFixed(2) : x.toFixed(4).replace(/0+$/, "").replace(/\.$/, ""));

function RunTable({ run }: { run: Run }) {
  return (
    <div className="mt-6">
      <h3 className="text-[15px]">
        {run.id} · DK {run.engine.version} · {run.met} of {run.of} marks met
      </h3>
      <p className="mt-1 text-[13.5px] leading-relaxed text-[#121417]/75">{run.reading}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-[12.5px]">
          <thead className="text-[#121417]/55">
            <tr>
              <th className="pb-1 pr-3 font-normal">Mark</th>
              <th className="pb-1 pr-3 font-normal">Measure ({run.n_per_arm.toLocaleString("en-US")} datasets each)</th>
              <th className="pb-1 pr-3 text-right font-normal">Pass</th>
              <th className="pb-1 pr-3 text-right font-normal">Result</th>
              <th className="pb-1 font-normal" />
            </tr>
          </thead>
          <tbody>
            {run.marks.map((m) => (
              <tr key={m.id} className="border-t border-[#121417]/10">
                <td className="py-1.5 pr-3 font-mono">{m.id}</td>
                <td className="py-1.5 pr-3">{m.rule}</td>
                <td className="whitespace-nowrap py-1.5 pr-3 text-right font-mono">{bound(m.op, m.value)}</td>
                <td className={`py-1.5 pr-3 text-right font-mono ${m.met ? "" : "font-semibold"}`}>{share(m.actual)}</td>
                <td className="whitespace-nowrap py-1.5">{m.met ? "✓ met" : "✕ failed"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px] text-[#121417]/60">
        <a href={`/${run.csv.runs.path}`} className="underline underline-offset-2">
          per-dataset results (CSV)
        </a>
        <span>{run.where}</span>
        <span>lock {run.lock_sha256.slice(0, 12)}…</span>
      </p>
    </div>
  );
}

const RUNS = [dk1, dk2, dk3] as Run[];

/** DK1 to DK3 (10 Dec 2026): DK tested on simulated data with known answers. Outcomes only, from the lab exports. */
export function DKValidation() {
  const V = DKS.validation;
  const M = DKS.methods;
  return (
    <>
      <section id="validation" aria-labelledby="dk-val" className="mt-6 scroll-mt-24 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
        <h2 id="dk-val" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
          {V.title}
        </h2>
        <p className="mt-3 text-[14.5px] leading-relaxed text-[#121417]/80">{V.text}</p>
        {RUNS.map((run) => (
          <RunTable key={run.id} run={run} />
        ))}
        <p className="mt-6 text-[13.5px] leading-relaxed text-[#121417]/80">
          {V.v1} Model {(v1.held_out.all.engine_factor * 100).toFixed(1)} %, straight line {(v1.held_out.all.linear * 100).toFixed(1)} % (
          <a href="/test#v1" className="underline">
            test V1
          </a>
          ).
        </p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-[12.5px] text-[#121417]/65">
          {[...new Set(RUNS.flatMap((run) => run.limitations))].map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="dk-limits" className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
          <h2 id="dk-limits" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
            {DKS.limitsTitle}
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-[#121417]/80">
            {LIMITATIONS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
          <h2 className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">{M.title}</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-[#121417]/80">
            {M.items.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] leading-relaxed text-[#121417]/65">{M.note}</p>
        </div>
      </section>
    </>
  );
}
