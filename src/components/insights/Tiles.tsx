import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { change, fmtDur, fmtInt, fmtPct } from "@/lib/track/format";
import type { Insights } from "@/lib/track/store";
import { VIZ } from "./viz";

/** The change on the span before, with its arrow: the colour is never alone. */
function Delta({ now, before, span }: { now: number; before: number | null | undefined; span: string | null }) {
  if (!span) return <p className="mt-2 text-[12.5px] text-[color:var(--ink-mid)]">Every visit kept</p>;
  const c = change(now, before);
  if (!c) return <p className="mt-2 text-[12.5px] text-[color:var(--ink-mid)]">None in the {span} before</p>;
  const up = c.r >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  const color = up ? VIZ.up : VIZ.down;
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-1 text-[12.5px]">
      <Icon size={14} strokeWidth={2.5} style={{ color }} aria-hidden="true" />
      <span className="font-semibold tabular-nums" style={{ color }}>
        {c.text}
      </span>
      <span className="text-[color:var(--ink-mid)]">on the {span} before</span>
    </p>
  );
}

function Tile({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-[18px] bg-[#fbf6ec] p-4 shadow-[0_0_0_1px_var(--rule)] md:p-5">
      <p className="text-[13px] text-[color:var(--ink-mid)]">{label}</p>
      <p className="mt-2 text-[30px] font-semibold leading-none tracking-[-0.02em] text-[color:var(--ink)] tabular-nums">{value}</p>
      {children}
    </div>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => <p className="mt-2 text-[12.5px] leading-snug text-[color:var(--ink-mid)]">{children}</p>;

/**
 * The headline figures. Visits leads, larger, with its change on the span
 * before; the rest sit beside it at one size.
 */
export function Tiles({ data }: { data: Insights }) {
  const { counts, previous, range } = data;
  const span = range.days ? range.days + " days" : null;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-[1.45fr_repeat(5,minmax(0,1fr))]">
      <div className="col-span-2 flex min-w-0 flex-col justify-between rounded-[18px] bg-[color:var(--ink)] p-5 text-[color:var(--bone)] md:col-span-3 md:p-6 xl:col-span-1">
        <p className="mono text-[color:rgba(242,232,213,0.75)]">Visits</p>
        <div>
          <p className="mt-3 text-[64px] font-semibold leading-[0.9] tracking-[-0.035em] tabular-nums">{fmtInt(counts.sessions)}</p>
          {span ? (
            (() => {
              const c = change(counts.sessions, previous?.sessions);
              if (!c) return <p className="mt-3 text-[13px] text-[color:rgba(242,232,213,0.7)]">None in the {span} before</p>;
              const up = c.r >= 0;
              const Icon = up ? ArrowUpRight : ArrowDownRight;
              return (
                <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-[13px]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[color:rgba(242,232,213,0.12)] px-2 py-0.5 font-semibold tabular-nums">
                    <Icon size={14} strokeWidth={2.5} aria-hidden="true" />
                    {c.text}
                  </span>
                  <span className="text-[color:rgba(242,232,213,0.7)]">
                    on the {span} before ({fmtInt(previous?.sessions ?? 0)})
                  </span>
                </p>
              );
            })()
          ) : (
            <p className="mt-3 text-[13px] text-[color:rgba(242,232,213,0.7)]">Every visit kept</p>
          )}
        </div>
      </div>
      <Tile label="Visitors" value={fmtInt(counts.visitors)}>
        <Delta now={counts.visitors} before={previous?.visitors} span={span} />
      </Tile>
      <Tile label="Page views" value={fmtInt(counts.views)}>
        <Delta now={counts.views} before={previous?.views} span={span} />
      </Tile>
      <Tile label="Pages per visit" value={counts.pagesPerVisit.toFixed(1)}>
        <Note>seen on average</Note>
      </Tile>
      <Tile label="Median visit" value={fmtDur(counts.medianVisitMs)}>
        <Note>half of all visits were longer</Note>
      </Tile>
      <Tile label="Left after one page" value={fmtPct(counts.bounceRate)}>
        <Note>of visits saw a single page</Note>
      </Tile>
    </div>
  );
}
