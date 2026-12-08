"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { fmtDur, fmtInt, fmtPct } from "@/lib/track/format";
import type { Insights } from "@/lib/track/store";
import { VIZ } from "./viz";

type Row = Insights["pages"][number];
type Key = "path" | "views" | "sessions" | "medianMs" | "end" | "entries" | "exitRate";

const COLS: { key: Key; label: string; hint: string }[] = [
  { key: "path", label: "Page", hint: "" },
  { key: "views", label: "Views", hint: "times the page was opened" },
  { key: "sessions", label: "Visits", hint: "visits that saw it at least once" },
  { key: "medianMs", label: "Median time", hint: "time on the page, half of views longer" },
  { key: "end", label: "Read to the end", hint: "share of views scrolled to the foot" },
  { key: "entries", label: "Landed here", hint: "visits that began on this page" },
  { key: "exitRate", label: "Left from here", hint: "share of views that ended the visit" },
];

const val = (r: Row, k: Key) => (k === "end" ? r.reach[3] : k === "path" ? r.path : r[k]);

/** How far down each page was read: four columns, a quarter of the page each. */
function Reach({ reach }: { reach: number[] }) {
  return (
    <span className="inline-flex items-end gap-[3px]" role="img" aria-label={"Scrolled past " + reach.map((r, i) => (i + 1) * 25 + "%: " + fmtPct(r)).join(", ")}>
      {reach.map((r, i) => (
        <span key={i} title={`${(i + 1) * 25}% of the page: ${fmtPct(r)} of views`} className="block w-[7px] rounded-t-[2px]" style={{ height: 3 + r * 19, background: VIZ.accent, opacity: 0.45 + i * 0.18 }} />
      ))}
    </span>
  );
}

/** Every page with a view, sortable by any column. */
export function PagesTable({ pages }: { pages: Row[] }) {
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: "views", dir: -1 });
  const rows = useMemo(
    () =>
      [...pages].sort((a, b) => {
        const x = val(a, sort.key);
        const y = val(b, sort.key);
        return (typeof x === "string" ? x.localeCompare(y as string) : (x as number) - (y as number)) * sort.dir;
      }),
    [pages, sort]
  );
  if (!pages.length) return <p className="text-[14px] text-[color:var(--ink-mid)]">No pages viewed yet.</p>;
  return (
    <div className="relative -mx-2 overflow-x-auto px-2">
      <table className="w-full min-w-[820px] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b border-[color:var(--rule-strong)]">
            {COLS.map((c) => {
              const on = sort.key === c.key;
              return (
                <th key={c.key} scope="col" aria-sort={on ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className={c.key === "path" ? "pb-2.5 pr-4" : "pb-2.5 pl-4 text-right"}>
                  <button
                    type="button"
                    title={c.hint || undefined}
                    onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? ((-s.dir) as 1 | -1) : c.key === "path" ? 1 : -1 }))}
                    className={"inline-flex items-center gap-1 text-[12.5px] font-medium hover:text-[color:var(--ink)] " + (on ? "text-[color:var(--ink)]" : "text-[color:var(--ink-mid)]")}
                  >
                    {c.label}
                    {on ? sort.dir === 1 ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" /> : null}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((r) => (
            <tr key={r.path} className="border-b border-[color:var(--rule)] last:border-0 hover:bg-[color:rgba(30,23,20,0.035)]">
              <td className="py-2.5 pr-4">
                <span className="block font-medium text-[color:var(--ink)]">{r.group}</span>
                <span className="block font-[family-name:var(--font-mono)] text-[11.5px] text-[color:var(--ink-mid)]">{r.path}</span>
              </td>
              <td className="py-2.5 pl-4 text-right font-semibold text-[color:var(--ink)]">{fmtInt(r.views)}</td>
              <td className="py-2.5 pl-4 text-right text-[color:var(--ink)]">{fmtInt(r.sessions)}</td>
              <td className="py-2.5 pl-4 text-right text-[color:var(--ink)]">{r.medianMs ? fmtDur(r.medianMs) : "–"}</td>
              <td className="py-2.5 pl-4 text-right">
                <span className="inline-flex items-end gap-3">
                  <Reach reach={r.reach} />
                  <span className="min-w-[4ch] text-[color:var(--ink)]">{fmtPct(r.reach[3])}</span>
                </span>
              </td>
              <td className="py-2.5 pl-4 text-right text-[color:var(--ink)]">{fmtInt(r.entries)}</td>
              <td className="py-2.5 pl-4 text-right text-[color:var(--ink)]">{fmtPct(r.exitRate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
