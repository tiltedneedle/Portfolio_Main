"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { fmtInt, fmtPct } from "@/lib/track/format";
import { VIZ } from "./viz";

type Node = { id: string; step: number; group: string; count: number };
type Link = { source: string; target: string; count: number };

const LEFT = "Left the site";
// Where the story is: the routes that end at the studio's door are red, the
// rest stay a quiet gray (emphasis, not a colour per page).
const DOOR = new Set(["Work with us", "Enquiry form", "Referral form", "Book a demo"]);
const ORD = ["1st", "2nd", "3rd", "4th", "5th", "6th"];

const H = 420;
const NODE_W = 10;
const GAP = 10;
const PAD = { top: 34, right: 150, bottom: 8, left: 4 };

/**
 * How visits move: each column is a visit's next page (by kind of page), each
 * band the visits that went from one to the next, as wide as their number.
 * Point at a page to follow only its visits; point at a band for its figure.
 */
export function FlowSankey({ nodes, links, steps, total }: { nodes: Node[]; links: Link[]; steps: number; total: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(900);
  const [focus, setFocus] = useState<string | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; link: Link } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(680, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(() => {
    const cols = Array.from({ length: steps }, (_, i) =>
      nodes
        .filter((n) => n.step === i)
        .sort((a, b) => (a.group === LEFT ? 1 : b.group === LEFT ? -1 : b.count - a.count))
    ).filter((c) => c.length);
    const inner = H - PAD.top - PAD.bottom;
    const k = Math.min(...cols.map((c) => (inner - (c.length - 1) * GAP) / Math.max(1, c.reduce((a, n) => a + n.count, 0))));
    const colX = (i: number) => PAD.left + (cols.length <= 1 ? 0 : (i * (w - PAD.left - PAD.right - NODE_W)) / (cols.length - 1));
    const pos = new Map<string, { x: number; y: number; h: number; node: Node }>();
    cols.forEach((c, i) => {
      let y = PAD.top;
      for (const n of c) {
        const h = Math.max(2, n.count * k);
        pos.set(n.id, { x: colX(i), y, h, node: n });
        y += h + GAP;
      }
    });
    // stack each node's bands in the order of the nodes they lead to / come from
    const outOff = new Map<string, number>();
    const inOff = new Map<string, number>();
    const bands = [...links]
      .filter((l) => pos.has(l.source) && pos.has(l.target))
      .sort((a, b) => pos.get(a.source)!.y - pos.get(b.source)!.y || pos.get(a.target)!.y - pos.get(b.target)!.y)
      .map((l) => {
        const s = pos.get(l.source)!;
        const t = pos.get(l.target)!;
        const th = Math.max(1, l.count * k);
        const so = outOff.get(l.source) ?? 0;
        outOff.set(l.source, so + th);
        return { l, s, t, th, so };
      });
    for (const b of [...bands].sort((a, c) => a.t.y - c.t.y || a.s.y - c.s.y)) {
      const to = inOff.get(b.l.target) ?? 0;
      inOff.set(b.l.target, to + b.th);
      (b as typeof b & { to: number }).to = to;
    }
    return { cols, pos, bands: bands as (typeof bands[number] & { to: number })[], colX };
  }, [nodes, links, steps, w]);

  const linked = (b: { l: Link }) => !focus || b.l.source === focus || b.l.target === focus;
  const fromCount = (id: string) => nodes.find((n) => n.id === id)?.count ?? 0;

  return (
    <div>
      <div ref={box} className="relative overflow-x-auto">
        <svg width={w} height={H} className="block" role="img" aria-label="How visits move through the site, page by page. The same figures are in the table below.">
          {layout.cols.map((_, i) => (
            <text key={i} x={layout.colX(i)} y={14} fontSize={11} fill={VIZ.inkMid} className="font-[family-name:var(--font-mono)] uppercase" letterSpacing="0.08em">
              {ORD[i]} page
            </text>
          ))}
          {layout.bands.map((b) => {
            const x0 = b.s.x + NODE_W;
            const x1 = b.t.x;
            const xm = (x0 + x1) / 2;
            const sy0 = b.s.y + b.so;
            const sy1 = sy0 + b.th;
            const ty0 = b.t.y + b.to;
            const ty1 = ty0 + b.th;
            const toDoor = DOOR.has(b.t.node.group);
            const on = linked(b);
            const color = focus ? (on ? VIZ.accent : VIZ.inkMid) : toDoor ? VIZ.accent : VIZ.inkMid;
            const opacity = focus ? (on ? 0.5 : 0.05) : toDoor ? 0.42 : 0.16;
            return (
              <path
                key={b.l.source + b.l.target}
                d={`M${x0},${sy0} C${xm},${sy0} ${xm},${ty0} ${x1},${ty0} L${x1},${ty1} C${xm},${ty1} ${xm},${sy1} ${x0},${sy1} Z`}
                fill={color}
                fillOpacity={tip?.link === b.l ? Math.min(0.8, opacity + 0.3) : opacity}
                onPointerMove={(e) => {
                  const r = box.current!.getBoundingClientRect();
                  setTip({ x: e.clientX - r.left + box.current!.scrollLeft, y: e.clientY - r.top, link: b.l });
                }}
                onPointerLeave={() => setTip(null)}
                style={{ transition: "fill-opacity 200ms" }}
              />
            );
          })}
          {[...layout.pos.values()].map(({ x, y, h, node }) => {
            // every label sits to the right of its page, over a halo; the last
            // column's go into the margin kept for them
            const show = h >= 12;
            return (
              <g key={node.id} onPointerEnter={() => setFocus(node.id)} onPointerLeave={() => setFocus(null)} className="cursor-default">
                <rect x={x - 4} y={y - 2} width={NODE_W + 8} height={h + 4} fill="transparent" />
                <rect x={x} y={y} width={NODE_W} height={h} rx={2} fill={node.group === LEFT ? VIZ.context : VIZ.ink} />
                {show && (
                  <text
                    x={x + NODE_W + 8}
                    y={y + h / 2}
                    dy="0.32em"
                    textAnchor="start"
                    fontSize={12}
                    paintOrder="stroke"
                    stroke={VIZ.surface}
                    strokeWidth={4}
                    strokeLinejoin="round"
                  >
                    <tspan fill={VIZ.ink} fontWeight={600}>
                      {node.group}
                    </tspan>
                    <tspan fill={VIZ.inkMid} dx={6}>
                      {fmtInt(node.count)}
                    </tspan>
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {tip && (
          <div
            className="pointer-events-none absolute z-10 rounded-[10px] bg-[color:var(--ink)] px-3.5 py-2.5 text-[12px] text-[color:var(--bone)] shadow-lg"
            style={{ left: Math.min(tip.x + 14, w - 230), top: Math.max(0, tip.y - 56) }}
          >
            <p>
              <strong className="text-[15px] font-semibold">{fmtInt(tip.link.count)}</strong> visits
            </p>
            <p className="mt-0.5 text-[color:rgba(242,232,213,0.8)]">
              {tip.link.source.slice(tip.link.source.indexOf(":") + 1)} &rarr; {tip.link.target.slice(tip.link.target.indexOf(":") + 1)}
            </p>
            <p className="mt-0.5 text-[color:rgba(242,232,213,0.65)]">{fmtPct(tip.link.count / Math.max(1, fromCount(tip.link.source)))} of those on that page</p>
          </div>
        )}
      </div>
      <details className="mt-3">
        <summary className="mono cursor-pointer text-[color:var(--ink-mid)]">Show as a table</summary>
        <div className="mt-3 max-h-72 overflow-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="mono text-[color:var(--ink-mid)]">
              <tr>
                <th className="py-1.5 font-medium">Step</th>
                <th className="py-1.5 font-medium">From</th>
                <th className="py-1.5 font-medium">To</th>
                <th className="py-1.5 text-right font-medium">Visits</th>
                <th className="py-1.5 text-right font-medium">Share</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {[...links]
                .sort((a, b) => +a.source.split(":")[0] - +b.source.split(":")[0] || b.count - a.count)
                .map((l) => (
                  <tr key={l.source + l.target} className="border-t border-[color:var(--rule)]">
                    <td className="py-1.5">{+l.source.split(":")[0] + 1} &rarr; {+l.target.split(":")[0] + 1}</td>
                    <td className="py-1.5">{l.source.slice(l.source.indexOf(":") + 1)}</td>
                    <td className="py-1.5">{l.target.slice(l.target.indexOf(":") + 1)}</td>
                    <td className="py-1.5 text-right">{fmtInt(l.count)}</td>
                    <td className="py-1.5 text-right">{fmtPct(l.count / Math.max(1, total))}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
