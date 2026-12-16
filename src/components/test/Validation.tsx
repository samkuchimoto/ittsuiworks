import { TEST } from "@/content/test-site";
import { TEST_JA } from "@/content/test-site-ja";
import v1 from "@/lib/lab/v1.json";

const COLS = ["all", "no_cover", "cover", "top_speed"] as const;
const FITS = ["engine_factor", "linear", "energy_push", "constant"] as const;
const pct = (x: number) => `${(x * 100).toFixed(1)} %`;
const ratio = (x: number) => `${x.toFixed(2)}×`;

/** Test V1 (10 Dec 2026): the engine against published collision measurements. Outcomes only, from the lab export. */
export function Validation({ lang = "en" }: { lang?: "en" | "ja" }) {
  const V = (lang === "ja" ? TEST_JA : TEST).validation;
  const marks = Object.entries(v1.marks);
  const held = marks.filter(([, m]) => m.holds).length;
  // Bold every fit that shows the best value at the precision displayed (ties shown as ties).
  const best = Object.fromEntries(COLS.map((c) => [c, pct(Math.min(...FITS.filter((f) => f !== "constant").map((f) => v1.held_out[c][f])))]));
  const ap = v1.a_priori_measured_over_model;
  return (
    <section id="v1" aria-labelledby="v1-title" className="mt-6 scroll-mt-24 rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10 sm:p-7">
      <h2 id="v1-title" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
        {V.title}
      </h2>
      <p className="mt-3 text-[14.5px] leading-relaxed text-[#121417]/80">{V.text(v1.data.trials.toLocaleString("en-US"))}</p>
      <p className="mt-3 font-mono text-[13px] text-[#121417]">{V.held(held, marks.length)}</p>
      <ul className="mt-2 space-y-1 text-[13px] text-[#121417]/75">
        {marks.map(([k, m]) => (
          <li key={k}>
            <span className="font-mono">{m.holds ? V.holds : V.fails}</span> · {k}: {m.rule}
          </li>
        ))}
      </ul>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[13px]">
          <thead className="text-[#121417]/55">
            <tr>
              <th className="pb-1 pr-3 font-normal">{V.cols.fit}</th>
              <th className="pb-1 pr-3 text-right font-normal">{V.cols.all}</th>
              <th className="pb-1 pr-3 text-right font-normal">{V.cols.noCover}</th>
              <th className="pb-1 pr-3 text-right font-normal">{V.cols.cover}</th>
              <th className="pb-1 text-right font-normal">{V.cols.top}</th>
            </tr>
          </thead>
          <tbody>
            {FITS.map((f) => (
              <tr key={f} className="border-t border-[#121417]/10">
                <td className="py-1.5 pr-3">{V.fits[f]}</td>
                {COLS.map((c) => (
                  <td key={c} className={`py-1.5 pr-3 text-right font-mono ${pct(v1.held_out[c][f]) === best[c] ? "font-semibold text-[#121417]" : "text-[#121417]/75"}`}>
                    {pct(v1.held_out[c][f])}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-[#121417]/10 text-[#121417]/55">
              <td className="py-1.5 pr-3">n</td>
              {COLS.map((c) => (
                <td key={c} className="py-1.5 pr-3 text-right font-mono">
                  {v1.held_out[c].folds}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13.5px] leading-relaxed text-[#121417]/75">{V.note}</p>
      <p className="mt-2 text-[13.5px] leading-relaxed text-[#121417]/75">{V.apriori(ratio(ap.no_cover.median), ratio(ap.cover.median), ratio(ap.cover.max))}</p>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px] text-[#121417]/60">
        <a href={`/${v1.csv.folds.path}`} className="underline underline-offset-2">
          {V.data}
        </a>
        <span>{V.source}</span>
        <span>
          {V.lock} {v1.lock_sha256.slice(0, 12)}…
        </span>
      </p>
    </section>
  );
}
