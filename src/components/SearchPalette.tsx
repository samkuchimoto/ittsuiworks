"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchItem } from "@/content/search-index";
import type { Locale } from "@/lib/site";

const T = {
  en: { button: "Search", placeholder: "Pages, tests, datasets, endpoints…", none: "Nothing found.", hint: "↑↓ to move · Enter to open · Esc to close" },
  ja: { button: "検索", placeholder: "ページ、試験、データ、エンドポイント…", none: "見つかりません。", hint: "↑↓ 移動 · Enter 開く · Esc 閉じる" },
};

/** Search everything with ⌘K, Ctrl+K or "/" (16 Dec 2026). Words must all appear; titles that start with them come first. */
export function SearchPalette({ items, lang, tone = "light" }: { items: SearchItem[]; lang: Locale; tone?: "light" | "dark" }) {
  const t = T[lang];
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const [mac, setMac] = useState(true);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setAt(0);
      requestAnimationFrame(() => input.current?.focus());
    }
  }, [open]);

  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return items.slice(0, 10);
    const scored = items.flatMap((i) => {
      const label = i.label.toLowerCase();
      const all = `${label} ${i.sub.toLowerCase()} ${i.kind.toLowerCase()}`;
      if (!words.every((w) => all.includes(w))) return [];
      const score = (label.startsWith(words[0]) ? 0 : label.includes(words[0]) ? 1 : 2) * 1000 + label.length;
      return [{ i, score }];
    });
    return scored.sort((a, b) => a.score - b.score).slice(0, 12).map((s) => s.i);
  }, [q, items]);

  const go = (i: SearchItem | undefined) => {
    if (i) window.location.href = i.href;
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.button}
        className={`flex h-[34px] items-center gap-2 rounded-full px-2.5 text-[13.5px] ring-1 transition sm:px-3 ${tone === "dark" ? "text-white/70 ring-white/20 hover:text-white hover:ring-white/45" : "text-[#121417]/60 ring-[#121417]/15 hover:text-[#121417] hover:ring-[#121417]/35"}`}
      >
        <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="M13 13l4 4" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">{t.button}</span>
        <kbd className={`hidden rounded px-1.5 font-mono text-[11px] xl:inline ${tone === "dark" ? "bg-white/10" : "bg-[#121417]/[0.06]"}`}>{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-[100] bg-[#121417]/40 px-3 pt-[10vh] backdrop-blur-sm" onMouseDown={() => setOpen(false)} role="presentation">
          <div role="dialog" aria-modal="true" aria-label={t.button} onMouseDown={(e) => e.stopPropagation()} className="mx-auto max-w-[640px] overflow-hidden rounded-2xl bg-white shadow-[0_40px_100px_-30px_rgb(18_20_23/0.6)] ring-1 ring-[#121417]/10">
            <input
              ref={input}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setAt(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
                else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setAt((a) => Math.min(a + 1, hits.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setAt((a) => Math.max(a - 1, 0));
                } else if (e.key === "Enter") go(hits[at]);
              }}
              placeholder={t.placeholder}
              aria-label={t.placeholder}
              className="w-full border-b border-[#121417]/10 px-5 py-4 text-[17px] outline-none placeholder:text-[#121417]/35"
            />
            <ul className="max-h-[60vh] overflow-y-auto p-2" role="listbox">
              {hits.length === 0 && <li className="px-3 py-6 text-center text-[14px] text-[#121417]/50">{t.none}</li>}
              {hits.map((h, n) => (
                <li key={h.href} role="option" aria-selected={n === at}>
                  <a
                    href={h.href}
                    onMouseEnter={() => setAt(n)}
                    className={`grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 rounded-lg px-3 py-2.5 ${n === at ? "bg-[#121417]/[0.05]" : ""}`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[14.5px] font-semibold text-[#121417]">{h.label}</span>
                      <span className="block truncate text-[12.5px] text-[#121417]/55">{h.sub}</span>
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#c8461b]">{h.kind}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="border-t border-[#121417]/10 px-5 py-2.5 font-mono text-[11px] text-[#121417]/45">{t.hint}</p>
          </div>
        </div>
      )}
    </>
  );
}
