import Link from "next/link";
import { ArrowRight, Monitor, Play, Smartphone } from "lucide-react";
import { fmtDur, fmtInt, fmtWhen } from "@/lib/track/format";
import type { Insights } from "@/lib/track/store";
import { nameEvent } from "./names";

const NOTABLE = new Set([
  "work-with-us-sent",
  "work-with-us-handed-off",
  "enquiry-sent",
  "referral-sent",
  "enquiry-handed-off",
  "referral-handed-off",
  "film-play",
  "case-deck-drag",
]);

/** The latest visits, newest first, each with its path and a way to replay it. */
export function Sessions({ rows, now, query }: { rows: Insights["recent"]; now: number; query: string }) {
  if (!rows.length) return <p className="text-[14px] text-[color:var(--ink-mid)]">No visits in this range.</p>;
  return (
    <div className="relative -mx-2 max-h-[720px] overflow-auto px-2">
      <table className="w-full min-w-[860px] border-collapse text-left text-[14px]">
        <thead className="sticky top-0 z-10 bg-[#fbf6ec]">
          <tr className="border-b border-[color:var(--rule-strong)] text-[12.5px] text-[color:var(--ink-mid)]">
            <th scope="col" className="pb-2.5 pr-4 font-medium">When</th>
            <th scope="col" className="pb-2.5 pr-4 font-medium">Device</th>
            <th scope="col" className="pb-2.5 pr-4 font-medium">Came from</th>
            <th scope="col" className="pb-2.5 pr-4 font-medium">The way through</th>
            <th scope="col" className="pb-2.5 pl-4 text-right font-medium">Time</th>
            <th scope="col" className="pb-2.5 pl-4 text-right font-medium">Clicks</th>
            <th scope="col" className="pb-2.5 pl-4 text-right font-medium">
              <span className="sr-only">Replay</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const shown = s.path.slice(0, 6);
            const more = s.path.length - shown.length;
            const moments = [...new Set(s.events.filter((e) => NOTABLE.has(e)))];
            return (
              <tr key={s.sid} className="border-b border-[color:var(--rule)] align-top last:border-0 hover:bg-[color:rgba(30,23,20,0.035)]">
                <td className="whitespace-nowrap py-3 pr-4 text-[color:var(--ink)]">
                  {fmtWhen(s.start, now)}
                  {s.sim && (
                    <span className="mt-1 block w-fit rounded-full bg-[color:var(--bone-2)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.06em] text-[color:var(--ink-mid)]">
                      Simulated · {s.sim}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4 text-[color:var(--ink)]">
                  <span className="inline-flex items-center gap-1.5">
                    {s.dev === "mobile" ? <Smartphone size={15} aria-hidden="true" /> : <Monitor size={15} aria-hidden="true" />}
                    {s.dev === "mobile" ? "Phone" : "Desktop"}
                  </span>
                </td>
                <td className="py-3 pr-4 text-[color:var(--ink)]">{s.source}</td>
                <td className="py-3 pr-4">
                  <span className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
                    {shown.map((g, i) => (
                      <span key={i} className="inline-flex items-center gap-1">
                        {i > 0 && (
                          <>
                            <ArrowRight size={12} className="text-[color:var(--ink-mid)]" aria-hidden="true" />
                            <span className="sr-only">then</span>
                          </>
                        )}
                        <span className="rounded-[6px] bg-[color:var(--bone-2)] px-1.5 py-0.5 text-[12.5px] text-[color:var(--ink)]">{g}</span>
                      </span>
                    ))}
                    {more > 0 && <span className="text-[12.5px] text-[color:var(--ink-mid)]">+{more} more</span>}
                  </span>
                  {moments.length > 0 && <span className="mt-1.5 block text-[12.5px] text-[color:var(--tally-ink)]">{moments.map(nameEvent).join(" · ")}</span>}
                </td>
                <td className="whitespace-nowrap py-3 pl-4 text-right tabular-nums text-[color:var(--ink)]">{fmtDur(s.durationMs)}</td>
                <td className="py-3 pl-4 text-right tabular-nums text-[color:var(--ink)]">{fmtInt(s.clicks)}</td>
                <td className="py-3 pl-4 text-right">
                  {s.replayable ? (
                    <Link
                      href={"/insights/replay/" + s.sid + (query ? "?" + query : "")}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[color:var(--tally-ink)] shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-[color:var(--tally-deep)] hover:text-[color:var(--bone)] hover:shadow-none"
                    >
                      <Play size={11} fill="currentColor" aria-hidden="true" />
                      Replay
                    </Link>
                  ) : (
                    <span className="text-[12.5px] text-[color:var(--ink-mid)]">–</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
