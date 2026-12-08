import type { ReactNode } from "react";
import { IMAGERY, PLATES, type PlateKey } from "@/content/imagery";
import type { Locale } from "@/lib/site";

/**
 * A photograph by others, with its credit under it: what it shows, who took it, the licence (linked to the source)
 * and "Not our work." Never shown without the credit (Samuel, 8 Dec 2026: never imply that third-party laboratories,
 * equipment or prototypes belong to us).
 */
export function Plate({
  id,
  lang,
  sizes,
  className = "",
  imgClassName = "",
  priority = false,
  tone = "light",
  short = false,
  children,
}: {
  id: PlateKey;
  lang: Locale;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  tone?: "light" | "dark";
  /** Credit only (who, licence, not ours), for small cards; the full line is on /credits. */
  short?: boolean;
  /** Shown between the photograph and its credit (a card's title); the credit then sits at the bottom of the figure. */
  children?: ReactNode;
}) {
  const p = PLATES[id];
  const src = (w: number) => `/media/${p.name}-${w}.webp`;
  const mid = p.widths[Math.min(1, p.widths.length - 1)];
  const muted = tone === "dark" ? "text-white/50" : "text-[#121417]/50";
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src(mid)}
        srcSet={p.widths.map((w) => `${src(w)} ${w}w`).join(", ")}
        sizes={sizes}
        alt={p.what[lang]}
        width={p.w}
        height={p.h}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={imgClassName}
      />
      {children}
      <figcaption className={`${children ? "mt-auto pt-3" : "mt-2"} text-[12px] leading-snug [word-break:auto-phrase] ${muted}`}>
        {!short && <>{p.what[lang]}{lang === "ja" ? "。" : ". "}</>}
        <a href={p.source} rel="noopener" className="relative z-10 underline decoration-current/40 underline-offset-2 hover:decoration-current">
          {p.credit}, {p.license}
        </a>
        {lang === "ja" ? "。" : ". "}
        {IMAGERY[lang].notOurs}
      </figcaption>
    </figure>
  );
}
