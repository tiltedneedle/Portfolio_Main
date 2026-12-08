"use client";

import { useEffect, useRef, useState } from "react";
import { fmtCompact, fmtDay, fmtInt } from "@/lib/track/format";
import { VIZ, ticks } from "./viz";

type Day = { day: string; sessions: number; views: number };

const H = 240;
const PAD = { top: 16, right: 56, bottom: 30, left: 44 };

/**
 * Visits per day: one series, so no legend (the heading names it). An area
 * wash under a 2px line, the last day marked and labelled. A crosshair snaps
 * to the nearest day and the readout gives the day's visits and page views;
 * the same figures are in the table below.
 */
export function TrendChart({ data }: { data: Day[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(760);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(220, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = data.length;
  const max = Math.max(1, ...data.map((d) => d.sessions));
  const yt = ticks(max);
  const top = yt[yt.length - 1];
  const iw = w - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v: number) => PAD.top + ih - (v / top) * ih;

  const line = data.map((d, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(d.sessions).toFixed(1)).join(" ");
  const area = line + ` L${x(n - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 72))));
  const last = data[n - 1];

  const pick = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    const px = clientX - r.left;
    const i = Math.round(((px - PAD.left) / iw) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  const h = hover != null ? data[hover] : null;

  return (
    <div>
      <div
        ref={box}
        className="relative touch-pan-y outline-none"
        tabIndex={0}
        role="img"
        aria-label={`Visits per day, ${fmtDay(data[0].day)} to ${fmtDay(last.day)}. Latest: ${last.sessions}. Use the arrow keys to read each day.`}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerLeave={() => setHover(null)}
        onFocus={() => setHover(n - 1)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setHover((v) => Math.max(0, (v ?? n - 1) - 1));
          if (e.key === "ArrowRight") setHover((v) => Math.min(n - 1, (v ?? 0) + 1));
        }}
      >
        <svg width={w} height={H} className="block" aria-hidden="true">
          {yt.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? VIZ.axis : VIZ.grid} strokeWidth={1} shapeRendering="crispEdges" />
              <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={VIZ.inkMid} className="tabular-nums">
                {fmtCompact(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) =>
            // the last day always gets its date; a regular one too close to it gives way
            i === n - 1 || (i % every === 0 && x(n - 1) - x(i) >= 64) ? (
              <text key={d.day} x={x(i)} y={H - 8} textAnchor={i === n - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize={11} fill={VIZ.inkMid}>
                {fmtDay(d.day)}
              </text>
            ) : null
          )}
          <path d={area} fill={VIZ.accentWash} />
          <path d={line} fill="none" stroke={VIZ.accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {/* the latest day: marked and labelled */}
          <circle cx={x(n - 1)} cy={y(last.sessions)} r={5} fill={VIZ.accent} stroke={VIZ.surface} strokeWidth={2} />
          <text x={x(n - 1) + 10} y={y(last.sessions)} dy="0.32em" fontSize={12} fontWeight={600} fill={VIZ.ink}>
            {fmtInt(last.sessions)}
          </text>
          {h && hover != null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} stroke={VIZ.inkMid} strokeWidth={1} shapeRendering="crispEdges" />
              <circle cx={x(hover)} cy={y(h.sessions)} r={5} fill={VIZ.accent} stroke={VIZ.surface} strokeWidth={2} />
            </g>
          )}
        </svg>
        {h && hover != null && (
          <div
            className="pointer-events-none absolute top-2 z-10 min-w-[150px] rounded-[10px] bg-[color:var(--ink)] px-3.5 py-2.5 text-[12px] text-[color:var(--bone)] shadow-lg"
            style={{ left: Math.min(Math.max(x(hover) - 75, 0), w - 160) }}
          >
            <p className="text-[color:rgba(242,232,213,0.75)]">{fmtDay(h.day)}</p>
            <p className="mt-1 flex items-center gap-2">
              <span className="inline-block h-[2px] w-3 rounded-full" style={{ background: VIZ.accent }} />
              <strong className="text-[15px] font-semibold">{fmtInt(h.sessions)}</strong> visits
            </p>
            <p className="mt-0.5 pl-5 text-[color:rgba(242,232,213,0.75)]">{fmtInt(h.views)} page views</p>
          </div>
        )}
      </div>
      <details className="mt-3">
        <summary className="mono cursor-pointer text-[color:var(--ink-mid)]">Show as a table</summary>
        <div className="mt-3 max-h-64 overflow-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="mono text-[color:var(--ink-mid)]">
              <tr>
                <th className="py-1.5 font-medium">Day</th>
                <th className="py-1.5 text-right font-medium">Visits</th>
                <th className="py-1.5 text-right font-medium">Page views</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {[...data].reverse().map((d) => (
                <tr key={d.day} className="border-t border-[color:var(--rule)]">
                  <td className="py-1.5">{fmtDay(d.day)}</td>
                  <td className="py-1.5 text-right">{fmtInt(d.sessions)}</td>
                  <td className="py-1.5 text-right">{fmtInt(d.views)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
