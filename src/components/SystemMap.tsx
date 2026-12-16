import { MAP } from "@/content/map-site";
import { hrefFor } from "@/lib/links";
import type { Locale } from "@/lib/site";

/**
 * How the parts fit (16 Dec 2026): questions → instruments → one record → interfaces, then two ways in. Used on the
 * home page and /research. `tracks={false}` shows the map alone.
 */
export function SystemMap({ lang, tracks = true }: { lang: Locale; tracks?: boolean }) {
  const M = MAP[lang];
  return (
    <section aria-labelledby="map-title">
      <h2 id="map-title" className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-[#121417]/55">
        {M.label}
      </h2>
      <ol className="mt-5 grid gap-3 md:grid-cols-4">
        {M.steps.map((s, i) => (
          <li key={s.name} className="relative flex flex-col rounded-2xl bg-white p-5 ring-1 ring-[#121417]/10">
            <p className="font-mono text-[12px] text-[#c8461b]">0{i + 1}</p>
            <p className="font-display mt-1 text-[22px] leading-tight">{s.name}</p>
            <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-[#121417]/70 [word-break:auto-phrase]">{s.text}</p>
            <p className="mt-3 flex flex-wrap gap-1.5">
              {s.links.map(([label, href]) => (
                <a key={href} href={hrefFor(lang, href)} className="rounded-full px-2.5 py-1 text-[13px] font-semibold ring-1 ring-[#121417]/15 hover:ring-[#121417]/45">
                  {label}
                </a>
              ))}
            </p>
            {i < M.steps.length - 1 && (
              <span aria-hidden className="absolute -bottom-3 left-1/2 z-10 grid size-6 -translate-x-1/2 place-items-center rounded-full bg-[#121417] text-[12px] text-white md:-right-3 md:bottom-auto md:left-auto md:top-1/2 md:-translate-y-1/2 md:translate-x-0">
                <span className="md:hidden">↓</span>
                <span className="hidden md:inline">→</span>
              </span>
            )}
          </li>
        ))}
      </ol>
      {tracks && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {M.tracks.map((t, i) => (
            <div key={t.name} className={`rounded-2xl p-6 ${i === 0 ? "bg-[#121417] text-white" : "bg-white ring-1 ring-[#121417]/10"}`}>
              <p className="font-display text-[26px] leading-tight">{t.name}</p>
              <p className={`mt-2 text-[15px] leading-relaxed [word-break:auto-phrase] ${i === 0 ? "text-white/70" : "text-[#121417]/70"}`}>{t.who}</p>
              <p className="mt-4 flex flex-wrap gap-2">
                {t.links.map(([label, href]) => (
                  <a
                    key={href}
                    href={hrefFor(lang, href)}
                    className={`rounded-full px-4 py-2 text-[14px] font-semibold transition hover:-translate-y-0.5 ${i === 0 ? "bg-white text-[#121417]" : "bg-[#121417] text-white"}`}
                  >
                    {label} →
                  </a>
                ))}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
