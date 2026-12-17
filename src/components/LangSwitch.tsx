"use client";

import { LOCALE_COOKIE, pathFor, type Locale } from "@/lib/site";
import { GlobeIcon } from "./Icons";

/** "日本語 / English", as on the reference site. Remembers the choice, so the root stops redirecting. */
export function LangSwitch({ lang, path = "/", label, className = "", tone = "pill" }: { lang: Locale; path?: string; label: string; className?: string; tone?: "pill" | "bar" }) {
  const remember = (next: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  };
  const bar = tone === "bar";
  const item = (target: Locale, text: string) =>
    target === lang ? (
      <span aria-current="true" className={bar ? "font-semibold text-[#121417]" : "font-bold text-navy"}>{text}</span>
    ) : (
      <a href={pathFor(target, path)} hrefLang={target} lang={target} onClick={() => remember(target)} className={bar ? "text-[#121417]/55 underline-offset-4 hover:text-[#121417] hover:underline" : "text-mute underline-offset-4 hover:text-navy hover:underline"}>
        {text}
      </a>
    );
  return (
    <nav aria-label={label} className={bar ? `items-center gap-2 text-[13.5px] ${className || "inline-flex"}` : `inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-[14px] shadow-[0_6px_24px_-8px_rgb(15_39_71/0.35)] ring-1 ring-navy/10 backdrop-blur ${className}`}>
      <GlobeIcon className={bar ? "size-4 text-[#121417]/55" : "size-4 text-navy"} />
      {item("ja", "日本語")}
      <span className={bar ? "text-[#121417]/25" : "text-line"} aria-hidden="true">/</span>
      {item("en", "English")}
    </nav>
  );
}
