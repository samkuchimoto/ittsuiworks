import { BOARD, WHERE, type Card } from "@/content/board";
import { pathFor, type Locale } from "@/lib/site";

/** One frozen test as its score: met / marks, one dot per mark (filled = met, ring = failed), the answer in a line. */
export function ScoreCard({ c, lang, dark = false }: { c: Card; lang: Locale; dark?: boolean }) {
  const met = c.dots.filter(Boolean).length;
  const all = met === c.dots.length;
  const none = met === 0;
  const tone = all ? "text-[#1e6b3a]" : none ? "text-[#9b2c17]" : "text-[#8a5a00]";
  return (
    <a
      href={pathFor(lang, c.href)}
      className={`group flex h-full flex-col rounded-2xl p-5 ring-1 transition hover:-translate-y-0.5 ${dark ? "bg-white/[0.04] text-white ring-white/12 hover:bg-white/[0.07]" : "bg-white ring-[#121417]/10 hover:ring-[#121417]/30"}`}
    >
      <span className={`flex items-baseline justify-between gap-3 font-mono text-[12px] ${dark ? "text-white/55" : "text-[#121417]/55"}`}>
        <span className={`font-semibold ${dark ? "text-white" : "text-[#121417]"}`}>{c.name}</span>
        <span>{c.date}</span>
      </span>
      <span className="mt-3 flex items-baseline gap-2">
        <span className={`font-display text-[44px] leading-none tracking-[-0.02em] ${dark ? (all ? "text-[#7fd49b]" : none ? "text-[#ff8a6b]" : "text-[#ffc46b]") : tone}`}>{met}</span>
        <span className={`font-display text-[22px] leading-none ${dark ? "text-white/45" : "text-[#121417]/40"}`}>/ {c.dots.length}</span>
      </span>
      <span className="mt-3 flex flex-wrap gap-[5px]" aria-label={lang === "ja" ? `${c.dots.length}項目中${met}項目を達成` : `${met} of ${c.dots.length} frozen marks met`}>
        {c.dots.map((d, i) => (
          <span
            key={i}
            className={`size-[9px] rounded-full ${d ? (dark ? "bg-[#7fd49b]" : "bg-[#1e6b3a]") : `ring-[1.5px] ring-inset ${dark ? "ring-[#ff8a6b]" : "ring-[#9b2c17]"}`}`}
          />
        ))}
      </span>
      <span className={`mt-4 text-[14.5px] leading-snug ${dark ? "text-white/70" : "text-[#121417]/65"}`}>{c.question}</span>
      <span className="mt-1.5 flex-1 text-[15px] font-semibold leading-snug">{c.answer}</span>
      <span className={`mt-4 text-[12.5px] ${dark ? "text-white/50" : "text-[#121417]/50"}`}>
        {WHERE[lang][c.where]} <span className="transition group-hover:ml-1">→</span>
      </span>
    </a>
  );
}

export function Board({ lang, only, dark }: { lang: Locale; only?: string[]; dark?: boolean }) {
  const cards = only ? BOARD[lang].filter((c) => only.includes(c.id)) : BOARD[lang];
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {cards.map((c) => (
        <li key={c.id}>
          <ScoreCard c={c} lang={lang} dark={dark} />
        </li>
      ))}
    </ul>
  );
}
