"use client";

import { useState } from "react";
import { CornerDownRight } from "lucide-react";
import { fmtInt, fmtPct } from "@/lib/track/format";
import { VIZ } from "./viz";

/**
 * The way to an enquiry, step by step. The steps are ordered, so they take
 * one red from light to deep (the ramp checked for this surface); each bar is
 * measured against all visits, and the line between two steps says how many
 * went on.
 */
export function Funnel({ stages }: { stages: { label: string; count: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const top = Math.max(1, stages[0]?.count ?? 0);
  return (
    <ol className="flex flex-col">
      {stages.map((s, i) => {
        const prev = i > 0 ? stages[i - 1].count : null;
        const dim = hover != null && hover !== i;
        return (
          <li key={s.label} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
            {prev != null && (
              <p className="flex items-center gap-1.5 py-2 pl-1 text-[12.5px] text-[color:var(--ink-mid)]">
                <CornerDownRight size={13} aria-hidden="true" />
                {prev ? fmtPct(s.count / prev) + " went on" : "none to go on"}
              </p>
            )}
            <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[minmax(150px,30%)_1fr_minmax(92px,auto)]">
              <span className="text-[14px] leading-snug text-[color:var(--ink)]">{s.label}</span>
              <div className="h-6 rounded-r-[4px]" style={{ background: VIZ.grid }} aria-hidden="true">
                <div
                  className="h-full rounded-r-[4px] transition-opacity duration-200"
                  style={{ width: Math.max(0.6, (s.count / top) * 100) + "%", background: VIZ.ordinal[Math.min(i, VIZ.ordinal.length - 1)], opacity: dim ? 0.4 : 1 }}
                />
              </div>
              <span className="text-[14px] tabular-nums sm:text-right">
                <span className="font-semibold text-[color:var(--ink)]">{fmtInt(s.count)}</span>
                <span className="ml-2 text-[color:var(--ink-mid)]">{fmtPct(s.count / top)}</span>
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
