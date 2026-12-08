"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { Replay } from "@/lib/track/store";
import { fmtDur } from "@/lib/track/format";
import { nameTarget, safePath } from "./names";
import { VIZ } from "./viz";

type View = Replay["views"][number];

const MAX_H = 620;
const SPEEDS = [1, 2, 4, 8];
const TAIL_MS = 900;
const RIPPLE_MS = 900;

/** A page's share of the replay: as long as it was looked at, or as its last recorded moment. */
function viewLength(v: View) {
  const last = Math.max(v.ms, v.m.at(-1)?.[0] ?? 0, v.s.at(-1)?.[0] ?? 0, v.clicks.at(-1)?.tm ?? 0);
  return Math.max(1500, last + 700);
}

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

/** The last index whose time is at or before lt. */
function before<T>(list: T[], lt: number, time: (x: T) => number) {
  let lo = 0;
  let hi = list.length - 1;
  if (hi < 0 || time(list[0]) > lt) return -1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (time(list[mid]) <= lt) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** The pointer at a moment, between the two recorded points around it. */
function pointerAt(m: View["m"], lt: number): [number, number] | null {
  const i = before(m, lt, (p) => p[0]);
  if (i < 0) return null;
  const a = m[i];
  const b = m[i + 1];
  if (!b || b[0] - a[0] > 1500) return [a[1], a[2]];
  const k = (lt - a[0]) / (b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

/** The scroll position at a moment, eased between samples less than a second apart. */
function scrollAt(s: View["s"], lt: number) {
  const i = before(s, lt, (p) => p[0]);
  if (i < 0) return 0;
  const a = s[i];
  const b = s[i + 1];
  if (!b || b[0] - a[0] > 1000) return a[1];
  return a[1] + (b[1] - a[1]) * ((lt - a[0]) / (b[0] - a[0]));
}

/**
 * One visit played back: each page it saw, in a frame at the visit's own
 * screen size, scrolled as the visitor scrolled it, with their pointer (a
 * phone has none: its taps show as rings) and every click, named.
 */
export function ReplayPlayer({ replay }: { replay: Replay }) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const tRef = useRef(0);
  const started = useRef(false);
  const [boxW, setBoxW] = useState(900);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [loadedPv, setLoadedPv] = useState<number | null>(null);

  const { offsets, lengths, total } = useMemo(() => {
    const lengths = replay.views.map(viewLength);
    const offsets: number[] = [];
    let acc = 0;
    for (const l of lengths) {
      offsets.push(acc);
      acc += l;
    }
    return { offsets, lengths, total: acc };
  }, [replay]);

  let vi = 0;
  for (let i = 0; i < offsets.length; i++) if (offsets[i] <= t) vi = i;
  const view = replay.views[vi];
  const lt = Math.min(t - offsets[vi], lengths[vi]);
  const loading = loadedPv !== view.pv;
  const src = safePath(view.path);
  const ended = t >= total;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = Math.min(1, boxW / view.vw, MAX_H / view.vh);
  const sw = Math.round(view.vw * scale);
  const sh = Math.round(view.vh * scale);

  const seek = useCallback(
    (ms: number) => {
      const v = Math.max(0, Math.min(total, ms));
      tRef.current = v;
      setT(v);
    },
    [total]
  );

  // the clock: it waits while a page is opening
  useEffect(() => {
    if (!playing || loading) return;
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const next = Math.min(total, tRef.current + (now - last) * speed);
      last = now;
      tRef.current = next;
      setT(next);
      if (next >= total) {
        setPlaying(false);
        return;
      }
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, loading, speed, total]);

  const onLoad = useCallback(() => {
    const el = frame.current;
    const doc = el?.contentDocument;
    if (!el || !doc || doc.location.href === "about:blank") return;
    setLoadedPv(Number(el.dataset.pv));
    if (!started.current) {
      started.current = true;
      if (!reduced) setPlaying(true);
    }
  }, [reduced]);

  // The first frame is in the server's HTML and can load before hydration.
  useEffect(() => {
    if (frame.current?.contentDocument?.readyState === "complete") onLoad();
  }, [onLoad, view.pv]);

  // a page that never says it has loaded is played over anyway
  useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => setLoadedPv(view.pv), 6000);
    return () => window.clearTimeout(id);
  }, [loading, view.pv]);

  // the visitor's scroll, applied to the page in the frame
  useEffect(() => {
    if (loading) return;
    const win = frame.current?.contentWindow;
    if (!win) return;
    const y = Math.round(scrollAt(view.s, lt));
    if (Math.abs(win.scrollY - y) > 1) win.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
  }, [lt, loading, view]);

  const pointer = pointerAt(view.m, lt);
  const tail = view.m.filter((p) => p[0] <= lt && p[0] >= lt - TAIL_MS);
  const ripples = view.clicks.filter((c) => lt >= c.tm && lt - c.tm < RIPPLE_MS);
  const lastClick = [...view.clicks].reverse().find((c) => lt >= c.tm && lt - c.tm < 1800);

  const toggle = () => {
    if (ended) {
      seek(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  const fromTrack = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    seek(((clientX - r.left) / r.width) * total);
  };

  return (
    <div
      className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest("button, [role=slider]") && e.key !== " ") return;
        if (e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
    >
      <div className="min-w-0">
        <div ref={box}>
          <div
            className="relative overflow-hidden rounded-[12px] bg-[color:var(--bone)] shadow-[0_0_0_1px_var(--rule-strong),0_24px_48px_-30px_rgba(40,20,10,0.45)]"
            style={{ width: sw, height: sh }}
          >
            {src ? (
              <iframe
                key={view.pv}
                ref={frame}
                data-pv={view.pv}
                src={src}
                title={"The " + view.path + " page as it looks now"}
                tabIndex={-1}
                aria-hidden="true"
                onLoad={onLoad}
                className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
                style={{ width: view.vw, height: view.vh, transform: `scale(${scale})` }}
              />
            ) : (
              <p className="absolute inset-0 grid place-items-center text-[13px] text-[color:var(--ink-mid)]">This page can&rsquo;t be shown in a frame.</p>
            )}

            <svg className="pointer-events-none absolute inset-0" width={sw} height={sh} aria-hidden="true">
              {tail.length > 1 && (
                <polyline
                  points={tail.map((p) => p[1] * scale + "," + p[2] * scale).join(" ") + (pointer ? ` ${pointer[0] * scale},${pointer[1] * scale}` : "")}
                  fill="none"
                  stroke={VIZ.accent}
                  strokeOpacity={0.55}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {ripples.map((c, i) => {
                const k = (lt - c.tm) / RIPPLE_MS;
                return (
                  <g key={i}>
                    <circle cx={c.cx * scale} cy={c.cy * scale} r={6 + k * 26} fill="none" stroke={VIZ.accent} strokeWidth={2.5} opacity={1 - k} />
                    <circle cx={c.cx * scale} cy={c.cy * scale} r={5} fill={VIZ.accent} stroke={VIZ.surface} strokeWidth={2} opacity={1 - k * 0.6} />
                  </g>
                );
              })}
              {pointer && (
                <g transform={`translate(${pointer[0] * scale} ${pointer[1] * scale})`}>
                  <path d="M0 0 L0 17 L4.6 12.9 L7.6 19.6 L10.4 18.4 L7.5 11.8 L13.4 11.6 Z" fill={VIZ.ink} stroke={VIZ.surface} strokeWidth={1.4} strokeLinejoin="round" />
                </g>
              )}
            </svg>

            {lastClick && (
              <p className="pointer-events-none absolute bottom-3 left-3 max-w-[80%] truncate rounded-full bg-[color:var(--ink)] px-3 py-1.5 text-[12.5px] text-[color:var(--bone)] shadow-lg">
                {replay.dev === "mobile" ? "Tapped" : "Clicked"} · {nameTarget(lastClick.target)}
              </p>
            )}
            {loading && src && (
              <p className="absolute inset-0 grid place-items-center bg-[color:rgba(242,232,213,0.7)] text-[13px] text-[color:var(--ink)]">Opening {view.path}…</p>
            )}
          </div>
        </div>

        {/* the controls */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[color:var(--tally-deep)] px-5 font-[family-name:var(--font-mono)] text-[12px] font-semibold uppercase tracking-[0.08em] text-[color:var(--bone)] hover:bg-[color:var(--ink)]"
          >
            {ended ? <RotateCcw size={15} aria-hidden="true" /> : playing ? <Pause size={15} fill="currentColor" aria-hidden="true" /> : <Play size={15} fill="currentColor" aria-hidden="true" />}
            {ended ? "Play again" : playing ? "Pause" : "Play"}
          </button>
          <div className="flex rounded-full bg-[color:var(--bone)] p-1 shadow-[inset_0_0_0_1px_var(--rule)]" role="group" aria-label="Speed">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={speed === s}
                onClick={() => setSpeed(s)}
                className={"rounded-full px-3 py-1.5 text-[13px] tabular-nums " + (speed === s ? "bg-[color:var(--ink)] text-[color:var(--bone)]" : "text-[color:var(--ink)] hover:bg-[color:var(--bone-2)]")}
              >
                {s}&times;
              </button>
            ))}
          </div>
          <p className="ml-auto text-[13px] tabular-nums text-[color:var(--ink-mid)]">
            <span className="text-[color:var(--ink)]">{clock(t)}</span> / {clock(total)}
          </p>
        </div>

        {/* the timeline: one block per page, a dot per click */}
        <div
          ref={track}
          role="slider"
          tabIndex={0}
          aria-label="Position in the visit"
          aria-valuemin={0}
          aria-valuemax={Math.round(total / 1000)}
          aria-valuenow={Math.round(t / 1000)}
          aria-valuetext={clock(t) + " of " + clock(total) + ", page " + (vi + 1) + ": " + view.group}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            fromTrack(e.clientX);
          }}
          onPointerMove={(e) => e.buttons === 1 && fromTrack(e.clientX)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") seek(t + 5000);
            if (e.key === "ArrowLeft") seek(t - 5000);
            if (e.key === "Home") seek(0);
            if (e.key === "End") seek(total);
          }}
          className="relative mt-5 h-12 cursor-pointer touch-none select-none rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--tally)]"
        >
          {replay.views.map((v, i) => {
            const left = (offsets[i] / total) * 100;
            const width = (lengths[i] / total) * 100;
            const done = offsets[i] + lengths[i] <= t;
            return (
              <div key={v.pv} className="absolute top-0 h-full" style={{ left: left + "%", width: width + "%" }}>
                <p className="truncate px-1 text-[11px] leading-none text-[color:var(--ink-mid)]" aria-hidden="true">
                  {width * boxW > 6000 ? v.group : ""}
                </p>
                <div
                  className="absolute bottom-2 left-[1px] right-[1px] h-3 rounded-[3px]"
                  style={{ background: i === vi ? VIZ.accentWash : done ? "#d9ccb4" : "#e7dcc8", boxShadow: i === vi ? `inset 0 0 0 1.5px ${VIZ.accent}` : undefined }}
                />
                {v.clicks.map((c, j) => (
                  <span
                    key={j}
                    className="absolute bottom-[11px] h-[6px] w-[6px] -translate-x-1/2 rounded-full"
                    style={{ left: (c.tm / lengths[i]) * 100 + "%", background: VIZ.ink }}
                    aria-hidden="true"
                  />
                ))}
              </div>
            );
          })}
          <span className="pointer-events-none absolute bottom-0 top-3 w-[2px] -translate-x-1/2 rounded-full" style={{ left: (t / total) * 100 + "%", background: VIZ.ink }} aria-hidden="true" />
        </div>
        <p className="mt-2 text-[12.5px] text-[color:var(--ink-mid)]">
          Space plays and pauses; the arrow keys move five seconds on the timeline. Pages show as they look today, with this visit&rsquo;s scrolling, {replay.dev === "mobile" ? "and taps" : "pointer and clicks"} played over them.
        </p>
      </div>

      {/* the pages, in order, and what was clicked on each */}
      <aside className="min-w-0">
        <h2 className="mb-3 text-[13px] font-medium text-[color:var(--ink-mid)]">
          {replay.views.length} {replay.views.length === 1 ? "page" : "pages"}, in order
        </h2>
        <ol className="flex flex-col gap-2">
          {replay.views.map((v, i) => (
            <li key={v.pv} className={"rounded-[14px] p-3 transition-colors " + (i === vi ? "bg-[#fbf6ec] shadow-[0_0_0_1.5px_var(--tally)]" : "bg-[#fbf6ec] shadow-[0_0_0_1px_var(--rule)]")}>
              <button type="button" onClick={() => seek(offsets[i])} aria-current={i === vi ? "step" : undefined} className="flex w-full items-baseline gap-3 text-left">
                <span className="w-5 shrink-0 text-[12px] tabular-nums text-[color:var(--ink-mid)]">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-[color:var(--ink)]">{v.group}</span>
                  <span className="block truncate font-[family-name:var(--font-mono)] text-[11px] text-[color:var(--ink-mid)]">{v.path}</span>
                </span>
                <span className="shrink-0 text-[12.5px] tabular-nums text-[color:var(--ink-mid)]">{fmtDur(v.ms || lengths[i])}</span>
              </button>
              {v.clicks.length > 0 && (
                <ul className="mt-2 flex flex-col gap-0.5 pl-8">
                  {v.clicks.map((c, j) => (
                    <li key={j}>
                      <button
                        type="button"
                        onClick={() => seek(offsets[i] + Math.max(0, c.tm - 1500))}
                        className="flex w-full gap-2 rounded-[6px] px-1 py-0.5 text-left text-[12.5px] hover:bg-[color:var(--bone-2)]"
                      >
                        <span className="shrink-0 tabular-nums text-[color:var(--ink-mid)]">{clock(c.tm)}</span>
                        <span className="min-w-0 truncate text-[color:var(--ink)]">{nameTarget(c.target)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
