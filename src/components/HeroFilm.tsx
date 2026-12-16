"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Our own simulation film on the home page (16 Dec 2026): muted, looping, with a pause button (a loop that never ends
 * needs one), and still for visitors who ask for reduced motion. The poster is the film's first frame.
 */
export function HeroFilm({ src, poster, label, pause, play }: { src: string; poster: string; label: string; pause: string; play: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().then(() => setPlaying(true), () => setPlaying(false));
    else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="relative">
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-label={label} width={968} height={360} className="mx-auto block aspect-[968/360] w-full max-w-[1280px] bg-black" />
      <button
        type="button"
        onClick={toggle}
        className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20 sm:bottom-4 sm:right-4"
      >
        <span className="sr-only">{playing ? pause : play}</span>
        {playing ? (
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
            <rect x="3" y="2" width="3.5" height="12" />
            <rect x="9.5" y="2" width="3.5" height="12" />
          </svg>
        ) : (
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
            <path d="M4 2l10 6-10 6z" />
          </svg>
        )}
      </button>
    </div>
  );
}
