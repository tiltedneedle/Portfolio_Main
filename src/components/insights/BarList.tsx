"use client";

import { useState, type ReactNode } from "react";
import { fmtInt, fmtPct } from "@/lib/track/format";
import { VIZ } from "./viz";

export type BarRow = {
  key: string;
  label: ReactNode;
  /** the label in plain words, for the tooltip and screen readers */
  title: string;
  count: number;
  /** a second line shown while the row is pointed at */
  sub?: string;
};

/**
 * Ranked bars: one series, so one colour and no legend; every value is
 * printed beside its bar, so the figures never hide behind a hover. Pointing
 * at a row brings it forward and adds its second line.
 */
export function BarList({
  rows,
  total,
  of = "of visits",
  empty = "Nothing recorded yet.",
}: {
  rows: BarRow[];
  total: number;
  of?: string;
  empty?: string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  if (!rows.length) return <p className="text-[14px] text-[color:var(--ink-mid)]">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="flex flex-col gap-3.5">
      {rows.map((r) => {
        const on = hover === r.key;
        const dim = hover != null && !on;
        return (
          <li
            key={r.key}
            className="group relative -mx-2 rounded-[10px] px-2 py-1 transition-colors"
            style={{ background: on ? "rgba(30,23,20,0.045)" : undefined }}
            onPointerEnter={() => setHover(r.key)}
            onPointerLeave={() => setHover(null)}
          >
            <div className="flex items-baseline justify-between gap-4 text-[14px] leading-snug">
              <span className="min-w-0 truncate text-[color:var(--ink)]" title={r.title}>
                {r.label}
              </span>
              <span className="shrink-0 tabular-nums">
                <span className="font-semibold text-[color:var(--ink)]">{fmtInt(r.count)}</span>
                <span className="ml-2 inline-block min-w-[3.2ch] text-right text-[color:var(--ink-mid)]">{fmtPct(r.count / Math.max(1, total))}</span>
              </span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-r-[4px]" style={{ background: VIZ.grid }} aria-hidden="true">
              <div
                className="h-full rounded-r-[4px] transition-opacity duration-200"
                style={{ width: Math.max(0.6, (r.count / max) * 100) + "%", background: VIZ.accent, opacity: dim ? 0.4 : 1 }}
              />
            </div>
            <span className="sr-only">
              {" "}
              {of}.{r.sub ? " " + r.sub : ""}
            </span>
            {on && r.sub && (
              <p className="mt-1.5 text-[12.5px] leading-snug text-[color:var(--ink-mid)]" aria-hidden="true">
                {r.sub}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
