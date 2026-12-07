"use client";

import { useEffect, useState } from "react";

/** Days, hours, minutes and seconds to a fixed instant. Starts from the server's day count, then ticks in the browser. */
export function Countdown({ target, initialDays, label }: { target: string; initialDays: number; label: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const end = new Date(target).getTime();
    const update = () => setLeft(Math.max(0, end - Date.now()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [target]);
  const days = left === null ? initialDays : Math.floor(left / 86_400_000);
  const hms =
    left === null
      ? null
      : [Math.floor(left / 3_600_000) % 24, Math.floor(left / 60_000) % 60, Math.floor(left / 1000) % 60].map((n) => String(n).padStart(2, "0")).join(":");
  return (
    <div className="rounded-2xl bg-[#121417] p-6 text-white sm:p-8">
      <p className="font-display text-[88px] leading-none tabular-nums sm:text-[120px]">{days}</p>
      <p className="mt-2 font-mono text-[14px] text-white/65">
        {label}
        {hms && <span className="ml-3 tabular-nums">{hms}</span>}
      </p>
    </div>
  );
}
