"use client";

import { useEffect, useState } from "react";
import { ArrowIcon } from "./Icons";
import { Mark } from "./Logo";

type Props = { title: string; sub: string; cta: string; href: string; second: string; secondHref: string; close: string; label: string };

/**
 * The consult button that stays on screen (masouken.com and toyota.jp, 30 Nov 2026). It shows once the hero is
 * scrolled past: on wide screens a small card in the bottom-right corner that can be closed for the visit, on phones a
 * bar with the two main actions. Hidden (and out of the tab order) until then, so it never covers the hero.
 */
export function FloatCta(p: Props) {
  const [shown, setShown] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("iw-float") === "closed") setClosed(true);
    } catch {}
    const onScroll = () => setShown(window.scrollY > Math.min(700, window.innerHeight * 0.8));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => {
    setClosed(true);
    try {
      sessionStorage.setItem("iw-float", "closed");
    } catch {}
  };
  const motion = (on: boolean) => (on ? "visible translate-y-0 opacity-100" : "invisible translate-y-4 opacity-0");

  return (
    <>
      {/* Wide screens: the corner card. */}
      <aside aria-label={p.label} className={`fixed bottom-6 right-6 z-40 hidden w-[320px] rounded-2xl bg-white p-4 shadow-[0_24px_60px_-20px_rgb(10_27_51/0.55)] ring-1 ring-navy/15 transition duration-300 lg:block ${motion(shown && !closed)}`}>
        <button type="button" onClick={close} aria-label={p.close} className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-full text-mute hover:bg-sky hover:text-navy">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="flex items-center gap-3 pr-6">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sky">
            <Mark className="size-7" />
          </span>
          <span>
            <span className="block text-[15px] font-bold text-navy">{p.title}</span>
            <span className="block text-[12.5px] text-mute">{p.sub}</span>
          </span>
        </div>
        <a href={p.href} className="mt-3 flex items-center justify-between rounded-lg bg-navy px-5 py-3.5 text-[16px] font-bold text-white transition hover:bg-navy-deep">
          {p.cta}
          <ArrowIcon className="size-4" />
        </a>
      </aside>

      {/* Phones and tablets: the two main actions in a bar at the bottom. */}
      <aside aria-label={p.label} className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-12px_30px_-18px_rgb(10_27_51/0.5)] backdrop-blur transition duration-300 lg:hidden ${motion(shown)}`}>
        <div className="mx-auto flex max-w-[640px] gap-2">
          <a href={p.href} className="flex flex-[1.3] items-center justify-center gap-2 rounded-lg bg-orange px-3 py-3 text-[15px] font-bold text-white">
            {p.cta}
            <ArrowIcon className="size-4" />
          </a>
          <a href={p.secondHref} className="flex flex-1 items-center justify-center rounded-lg bg-navy px-3 py-3 text-[14.5px] font-bold text-white">
            {p.second}
          </a>
        </div>
      </aside>
      {/* Room under the footer on phones, so the bar never covers its last lines. */}
      <div aria-hidden="true" className="h-[72px] bg-navy-deep lg:hidden" />
    </>
  );
}
