"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The graphite console: the recorded official T0 episode 1 (MuJoCo FR3), replayed in sync with its video. The visitor
 * removes the plate. Nothing is simulated here: every point is a recorded value from the locked code and seed.
 */
type Series = {
  label: string;
  force_N: number[];
  speed_mps: number[];
  sampled_J: number[];
  cont_J: number[] | null;
  E_viol_disc_J: number;
  E_viol_cont_J: number | null;
  max_speed_after_loss: number;
};
type Traces = { episode: number; dt: number; vanish_s: number; series: Record<string, Series> };

export type ReplayText = {
  remove: string;
  replay: string;
  play: string;
  pause: string;
  recorded: string;
  panels: { force: string; speed: string; violation: string };
  video: string;
};

const ORDER = ["osc_fixed", "gufic_se3", "hdph_naive", "hdph_v02"] as const;
const COLOR: Record<string, string> = { osc_fixed: "#ff7a45", gufic_se3: "#9aa3ad", hdph_naive: "#e5b13c", hdph_v02: "#5fb0ff" };
const SHORT: Record<string, string> = { osc_fixed: "Fixed-gain (OSC)", gufic_se3: "Single-mode tank", hdph_naive: "Naive observer", hdph_v02: "HDPH-SE3 v0.2" };

/** Energy created from nothing so far: the worse of the two checks. */
const created = (s: Series, i: number) => Math.max(s.sampled_J[i] ?? 0, s.cont_J ? (s.cont_J[i] ?? 0) : 0);

const fmtJ = (x: number) => (x < 1e-6 ? "0.000000 J" : x < 0.001 ? `${x.toExponential(1)} J` : `${x.toFixed(3)} J`);

export function ReplayConsole({ t, compact = false, src = "/hdph/day0-t0-traces.json", video = "/hdph/day0-side-by-side.mp4" }: { t: ReplayText; compact?: boolean; src?: string; video?: string }) {
  const [data, setData] = useState<Traces | null>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [shown, setShown] = useState<Record<string, boolean>>({ osc_fixed: true, gufic_se3: !compact, hdph_naive: !compact, hdph_v02: true });
  const vid = useRef<HTMLVideoElement>(null);
  const raf = useRef(0);
  const clock = useRef({ time: 0, removed: false, last: 0, videoOk: false });

  useEffect(() => {
    fetch(src)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, [src]);

  const end = data ? data.series.hdph_v02.speed_mps.length * data.dt : 3;
  const vanish = data?.vanish_s ?? 1.5;

  // One loop per play: it reschedules itself every frame and reads the clock from refs, so it keeps running while the
  // video is still loading (its time then stays put, and the chart waits with it). Without a playable video, wall time.
  useEffect(() => {
    if (!playing) return;
    const c = clock.current;
    c.last = 0;
    const frame = (now: number) => {
      const v = vid.current;
      let next = c.time;
      if (v && c.videoOk) next = v.currentTime;
      else if (c.last) next = c.time + (now - c.last) / 1000;
      c.last = now;
      let stop = false;
      if (!c.removed && next >= vanish) {
        next = vanish;
        stop = true;
        if (v) {
          v.pause();
          v.currentTime = vanish;
        }
      }
      if (next >= end) {
        next = end;
        stop = true;
        v?.pause();
      }
      c.time = next;
      setTime(next);
      if (stop) setPlaying(false);
      else raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, vanish, end]);

  const startVideo = () => {
    const v = vid.current;
    if (!v) return;
    clock.current.videoOk = true;
    v.play().catch(() => {
      clock.current.videoOk = false;
    });
  };
  const restart = () => {
    clock.current.time = 0;
    clock.current.removed = false;
    setRemoved(false);
    setTime(0);
    if (vid.current) vid.current.currentTime = 0;
  };
  const play = () => {
    if (clock.current.time >= end) restart();
    startVideo();
    setPlaying(true);
  };
  const pause = () => {
    setPlaying(false);
    vid.current?.pause();
  };
  const remove = () => {
    clock.current.removed = true;
    setRemoved(true);
    startVideo();
    setPlaying(true);
  };

  const waiting = !removed && time >= vanish - 1e-6;
  const i = data ? Math.min(data.series.hdph_v02.speed_mps.length - 1, Math.floor(time / data.dt)) : 0;
  const panels: { key: "force" | "speed" | "violation"; get: (s: Series) => number[]; max: number }[] = data
    ? [
        ...(compact ? [] : [{ key: "force" as const, get: (s: Series) => s.force_N, max: 300 }]),
        { key: "speed" as const, get: (s: Series) => s.speed_mps, max: 0.5 },
        { key: "violation" as const, get: (s: Series) => s.speed_mps.map((_, k) => created(s, k)), max: 2.2 },
      ]
    : [];

  return (
    <div className="rounded-2xl bg-[#121417] p-4 text-[#e8eaed] ring-1 ring-white/10 sm:p-6">
      <div className={`grid gap-5 ${compact ? "lg:grid-cols-[1.15fr_1fr]" : "lg:grid-cols-[1.2fr_1fr]"}`}>
        <figure>
          <video
            ref={vid}
            src={video}
            muted
            playsInline
            preload="auto"
            onEnded={() => setPlaying(false)}
            className="aspect-[968/360] w-full rounded-lg bg-black object-cover"
            aria-label={t.video}
          />
          <figcaption className="mt-2 text-[12.5px] text-white/55">{t.video}</figcaption>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {waiting ? (
              <button type="button" onClick={remove} className="animate-pulse rounded-md bg-[#ff7a45] px-5 py-3 text-[15px] font-semibold text-[#121417] transition hover:bg-[#ff9466]">
                {t.remove}
              </button>
            ) : (
              <button type="button" onClick={playing ? pause : play} className="rounded-md bg-white px-5 py-3 text-[15px] font-semibold text-[#121417] transition hover:bg-white/85">
                {playing ? t.pause : time >= end ? t.replay : t.play}
              </button>
            )}
            {time > 0 && time < end && !playing && (
              <button type="button" onClick={restart} className="rounded-md px-3 py-3 text-[14px] text-white/70 underline-offset-4 hover:text-white hover:underline">
                {t.replay}
              </button>
            )}
            <span className="font-mono text-[13px] tabular-nums text-white/60">t = {time.toFixed(2)} s</span>
          </div>
        </figure>

        <div>
          {!compact && (
            <div className="mb-3 flex flex-wrap gap-2">
              {ORDER.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={shown[c]}
                  onClick={() => setShown((s) => ({ ...s, [c]: !s[c] }))}
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] ring-1 transition ${shown[c] ? "bg-white/10 ring-white/30" : "opacity-45 ring-white/10"}`}
                >
                  <span className="size-2.5 rounded-full" style={{ background: COLOR[c] }} />
                  {SHORT[c]}
                </button>
              ))}
            </div>
          )}
          {panels.map((p) => (
            <Panel key={p.key} label={t.panels[p.key]} max={p.max} end={end} vanish={vanish} time={time} dt={data!.dt} removed={removed}>
              {ORDER.filter((c) => shown[c]).map((c) => ({ c, ys: p.get(data!.series[c]) }))}
            </Panel>
          ))}
          {data && (
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[12.5px]">
              {ORDER.filter((c) => shown[c]).map((c) => (
                <div key={c} className="flex items-center justify-between gap-2 border-b border-white/10 pb-1">
                  <dt className="flex items-center gap-2 text-white/70">
                    <span className="size-2 rounded-full" style={{ background: COLOR[c] }} />
                    {SHORT[c]}
                  </dt>
                  <dd className="font-mono tabular-nums">{fmtJ(created(data.series[c], i))}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-3 text-[12px] leading-relaxed text-white/50">{t.recorded}</p>
        </div>
      </div>
    </div>
  );
}

function Panel({ label, max, end, vanish, time, dt, removed, children }: { label: string; max: number; end: number; vanish: number; time: number; dt: number; removed: boolean; children: { c: string; ys: number[] }[] }) {
  const W = 600;
  const H = 110;
  const x = (s: number) => (s / end) * W;
  const y = (v: number) => H - Math.min(1, Math.max(0, v / max)) * (H - 6) - 3;
  const upto = Math.floor(time / dt);
  // The faint path shows what is recorded up to the gate; after the plate is removed, the whole run.
  const ghost = Math.floor((removed ? end : vanish) / dt);
  const path = (ys: number[], n: number) => ys.slice(0, n + 1).map((v, k) => `${k ? "L" : "M"}${x(k * dt).toFixed(1)},${y(v).toFixed(1)}`).join("");
  return (
    <div className="mb-2">
      <p className="text-[12px] text-white/60">{label}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-[88px] w-full sm:h-[100px]" preserveAspectRatio="none" role="img" aria-label={label}>
        <line x1={0} x2={W} y1={H - 3} y2={H - 3} stroke="rgba(255,255,255,0.15)" />
        <line x1={x(vanish)} x2={x(vanish)} y1={0} y2={H} stroke="rgba(255,255,255,0.35)" strokeDasharray="4 4" />
        {children.map(({ c, ys }) => (
          <g key={c}>
            <path d={path(ys, ghost)} fill="none" stroke={COLOR[c]} strokeOpacity={0.14} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
            <path d={path(ys, upto)} fill="none" stroke={COLOR[c]} strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
          </g>
        ))}
        <line x1={x(time)} x2={x(time)} y1={0} y2={H} stroke="rgba(255,255,255,0.7)" />
      </svg>
    </div>
  );
}
