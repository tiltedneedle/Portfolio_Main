"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Monitor, MousePointerClick, Move, Smartphone } from "lucide-react";
import type { Heat } from "@/lib/track/store";
import { fmtInt, fmtPct } from "@/lib/track/format";
import { BarList } from "./BarList";
import { nameTarget, safePath } from "./names";
import { VIZ } from "./viz";

type Mode = "clicks" | "moves";

const MAX_H = 600; // the screen's height on the dashboard, at most
const FIELD_W = 320; // the heat field's width in cells; its height follows the page
const STRIP_W = 52;

/** 256 steps of one red, clear to deep: the heat's sequential ramp. */
function rampColors() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 1;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 256, 0);
  const stops = [VIZ.ordinal[0], ...VIZ.ordinal];
  stops.forEach((s, i) => grad.addColorStop(i / (stops.length - 1), s));
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 1);
  return g.getImageData(0, 0, 256, 1).data;
}

/**
 * The whole page's heat as an image FIELD_W wide: every point adds a soft
 * round kernel to a grid, the grid is scaled to its 99th percentile (so one
 * hot spot cannot wash out the rest), then coloured along the ramp.
 */
function buildField(points: [number, number][], docW: number, docH: number, mode: Mode) {
  const f = FIELD_W / docW;
  const w = FIELD_W;
  const h = Math.max(1, Math.ceil(docH * f));
  const grid = new Float32Array(w * h);
  const r = Math.max(3, Math.round((mode === "clicks" ? 26 : 40) * f));
  const side = 2 * r + 1;
  const k = new Float32Array(side * side);
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      const d = Math.sqrt(dx * dx + dy * dy) / r;
      k[(dy + r) * side + dx + r] = d >= 1 ? 0 : (1 - d * d) ** 2;
    }
  for (const [px, py] of points) {
    const cx = Math.round(px * w);
    const cy = Math.round(py * h);
    for (let dy = -r; dy <= r; dy++) {
      const y = cy + dy;
      if (y < 0 || y >= h) continue;
      const row = y * w;
      const krow = (dy + r) * side + r;
      for (let dx = -r; dx <= r; dx++) {
        const x = cx + dx;
        if (x < 0 || x >= w) continue;
        grid[row + x] += k[krow + dx];
      }
    }
  }
  const sample: number[] = [];
  for (let i = 0; i < grid.length; i += 5) if (grid[i] > 0) sample.push(grid[i]);
  sample.sort((a, b) => a - b);
  const norm = sample.length ? sample[Math.min(sample.length - 1, Math.floor(sample.length * 0.99))] : 1;
  const colors = rampColors();
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d")!;
  const img = g.createImageData(w, h);
  for (let i = 0; i < grid.length; i++) {
    const t = Math.min(1, grid[i] / norm);
    if (t < 0.03) continue;
    const c = Math.floor(t * 255) * 4;
    const a = t < 0.15 ? (t / 0.15) * 0.42 : 0.42 + ((t - 0.15) / 0.85) * 0.5;
    img.data[i * 4] = colors[c];
    img.data[i * 4 + 1] = colors[c + 1];
    img.data[i * 4 + 2] = colors[c + 2];
    img.data[i * 4 + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0);
  return { canvas, f, h };
}

/**
 * Where people clicked, or where their pointer went, on one page: the page
 * itself in a frame (as it looks now, in grey, so the red is only the heat),
 * the heat drawn over it and kept in step as the page is scrolled, and a
 * strip beside it with the whole page's heat at once. Point at the strip to
 * jump. A phone shows taps only: a phone has no pointer to follow.
 */
export function Heatmap({ heat, pages, query }: { heat: Heat; pages: string[]; query: string }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strip = useRef<HTMLCanvasElement>(null);
  const scrollY = useRef(0);
  const raf = useRef(0);
  const [boxW, setBoxW] = useState(880);
  const [docH, setDocH] = useState(0);
  const [mode, setMode] = useState<Mode>(heat.dev === "mobile" || !heat.moves.length ? "clicks" : "moves");
  const [loaded, setLoaded] = useState(false);
  const src = safePath(heat.path);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = Math.min(1, (boxW - STRIP_W - 20) / heat.vw, MAX_H / heat.vh);
  const sw = Math.round(heat.vw * scale);
  const sh = Math.round(heat.vh * scale);
  const pageH = Math.max(docH, heat.vh);

  const fieldData = useMemo(() => {
    if (!docH || typeof document === "undefined") return null;
    const pts = mode === "clicks" ? heat.clicks : heat.moves;
    return pts.length ? buildField(pts, heat.vw, pageH, mode) : null;
  }, [docH, mode, heat, pageH]);

  const draw = useCallback(() => {
    const dpr = window.devicePixelRatio || 1;
    const y = scrollY.current;
    const size = (c: HTMLCanvasElement, w: number, h: number) => {
      if (c.width !== Math.round(w * dpr)) c.width = Math.round(w * dpr);
      if (c.height !== Math.round(h * dpr)) c.height = Math.round(h * dpr);
    };
    const cv = canvas.current;
    if (cv) {
      size(cv, sw, sh);
      const g = cv.getContext("2d")!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, sw, sh);
      if (fieldData) {
        const { canvas: fc, f, h } = fieldData;
        const sy = Math.min(Math.max(0, y * f), h - 1);
        const sH = Math.min(heat.vh * f, h - sy);
        g.imageSmoothingEnabled = true;
        g.drawImage(fc, 0, sy, FIELD_W, sH, 0, 0, sw, (sH / f) * scale);
      }
      if (mode === "clicks" && heat.clicks.length <= 800) {
        for (const [px, py] of heat.clicks) {
          const cx = px * heat.vw * scale;
          const cy = (py * pageH - y) * scale;
          if (cy < -6 || cy > sh + 6) continue;
          g.beginPath();
          g.arc(cx, cy, 4, 0, Math.PI * 2);
          g.fillStyle = VIZ.ink;
          g.fill();
          g.lineWidth = 2;
          g.strokeStyle = VIZ.surface;
          g.stroke();
        }
      }
    }
    const st = strip.current;
    if (st) {
      size(st, STRIP_W, sh);
      const g = st.getContext("2d")!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "#e9dfcd";
      g.fillRect(0, 0, STRIP_W, sh);
      if (fieldData) g.drawImage(fieldData.canvas, 0, 0, FIELD_W, fieldData.h, 0, 0, STRIP_W, sh);
      // the first screen, and the part in view now
      const fold = (heat.vh / pageH) * sh;
      g.setLineDash([3, 3]);
      g.strokeStyle = VIZ.inkMid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, fold + 0.5);
      g.lineTo(STRIP_W, fold + 0.5);
      g.stroke();
      g.setLineDash([]);
      const y0 = (y / pageH) * sh;
      const y1 = ((y + heat.vh) / pageH) * sh;
      g.fillStyle = "rgba(30,23,20,0.08)";
      g.fillRect(0, y0, STRIP_W, y1 - y0);
      g.strokeStyle = VIZ.ink;
      g.lineWidth = 1.5;
      g.strokeRect(0.75, y0 + 0.75, STRIP_W - 1.5, Math.max(2, y1 - y0 - 1.5));
    }
  }, [fieldData, heat, mode, pageH, scale, sh, sw]);

  // the frame's scroll listener outlives renders, so it draws through a ref
  const drawRef = useRef(draw);
  const schedule = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => drawRef.current());
  }, []);

  useEffect(() => {
    drawRef.current = draw;
    schedule();
  }, [draw, schedule]);

  const scrollTo = useCallback(
    (top: number) => {
      const win = frame.current?.contentWindow;
      if (!win) return;
      const max = Math.max(0, pageH - heat.vh);
      win.scrollTo({ top: Math.max(0, Math.min(max, top)), behavior: "instant" as ScrollBehavior });
    },
    [heat.vh, pageH]
  );

  // the wheel over the screen scrolls the page in the frame, not this one
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      scrollTo(scrollY.current + e.deltaY / scale);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [scale, scrollTo]);

  const attached = useRef<Window | null>(null);
  const onLoad = useCallback(() => {
    const win = frame.current?.contentWindow;
    const doc = frame.current?.contentDocument;
    if (!win || !doc || doc.location.href === "about:blank") return;
    setLoaded(true);
    scrollY.current = win.scrollY;
    const measure = () => setDocH(doc.documentElement.scrollHeight);
    measure();
    window.setTimeout(measure, 1200);
    window.setTimeout(measure, 3200);
    if (attached.current === win) return;
    attached.current = win;
    win.addEventListener(
      "scroll",
      () => {
        scrollY.current = win.scrollY;
        schedule();
      },
      { passive: true }
    );
  }, [schedule]);

  // The frame is in the server's HTML, so it can finish loading before this
  // component hydrates and its onLoad is listening.
  useEffect(() => {
    if (frame.current?.contentDocument?.readyState === "complete") onLoad();
  }, [onLoad, heat.path, heat.dev]);

  const go = (patch: Record<string, string>) => {
    const q = new URLSearchParams(query);
    for (const [k, v] of Object.entries(patch)) q.set(k, v);
    router.push("/insights?" + q.toString(), { scroll: false });
  };

  const onStrip = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.type === "pointermove" && e.buttons !== 1) return;
    const r = e.currentTarget.getBoundingClientRect();
    scrollTo(((e.clientY - r.top) / sh) * pageH - heat.vh / 2);
  };

  const firstScreen = heat.clicks.length && docH ? heat.clicks.filter(([, y]) => y * pageH < heat.vh).length / heat.clicks.length : null;
  const bands = [0, 1, 2, 3, 4].map((i) => heat.clicks.filter(([, y]) => y >= i / 5 && (i === 4 ? y <= 1 : y < (i + 1) / 5)).length);

  return (
    <div ref={box}>
      {/* the controls: one row */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="flex min-w-0 max-w-full items-center gap-2 text-[13px] text-[color:var(--ink-mid)]">
          Page
          <select
            value={heat.path}
            onChange={(e) => go({ page: e.target.value })}
            className="min-w-0 max-w-full truncate rounded-[10px] bg-[color:var(--bone)] px-3 py-2 text-[14px] text-[color:var(--ink)] shadow-[inset_0_0_0_1px_var(--rule-strong)] [&>option]:bg-[#fbf6ec] [&>option]:text-[#1e1714]"
          >
            {(pages.includes(heat.path) ? pages : [heat.path, ...pages]).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <div className="flex rounded-full bg-[color:var(--bone)] p-1 shadow-[inset_0_0_0_1px_var(--rule)]" role="group" aria-label="Device">
          {(
            [
              ["desktop", "Desktop", Monitor],
              ["mobile", "Phone", Smartphone],
            ] as const
          ).map(([d, label, Icon]) => (
            <button
              key={d}
              type="button"
              aria-pressed={heat.dev === d}
              onClick={() => heat.dev !== d && go({ dev: d })}
              className={"inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] " + (heat.dev === d ? "bg-[color:var(--ink)] text-[color:var(--bone)]" : "text-[color:var(--ink)] hover:bg-[color:var(--bone-2)]")}
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex rounded-full bg-[color:var(--bone)] p-1 shadow-[inset_0_0_0_1px_var(--rule)]" role="group" aria-label="Show">
          {(
            [
              ["clicks", heat.dev === "mobile" ? "Taps" : "Clicks", MousePointerClick, heat.clicks.length],
              ["moves", "Pointer", Move, heat.moves.length],
            ] as const
          ).map(([m, label, Icon, n]) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              disabled={!n}
              onClick={() => setMode(m)}
              className={
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-40 " +
                (mode === m ? "bg-[color:var(--ink)] text-[color:var(--bone)]" : "text-[color:var(--ink)] hover:bg-[color:var(--bone-2)]")
              }
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <p className="text-[13px] text-[color:var(--ink-mid)] tabular-nums">
          {fmtInt(heat.views)} views · {fmtInt(heat.clicks.length)} {heat.dev === "mobile" ? "taps" : "clicks"}
          {heat.dev === "desktop" ? " · " + fmtInt(heat.moves.length) + " pointer points" : ""}
        </p>
      </div>

      <div className="grid gap-8 xl:grid-cols-[auto_minmax(260px,1fr)]">
        <div className="flex items-start gap-4">
          {src ? (
            <div
              ref={screen}
              tabIndex={0}
              role="img"
              aria-label={`The ${heat.path} page with the ${mode === "clicks" ? "clicks" : "pointer movement"} drawn over it. Arrow keys scroll it; the figures are listed beside it.`}
              onKeyDown={(e) => {
                const step = { ArrowDown: 80, ArrowUp: -80, PageDown: heat.vh * 0.85, PageUp: -heat.vh * 0.85 }[e.key];
                if (step) {
                  e.preventDefault();
                  scrollTo(scrollY.current + step);
                }
                if (e.key === "Home") scrollTo(0);
                if (e.key === "End") scrollTo(pageH);
              }}
              className="relative shrink-0 overflow-hidden rounded-[12px] bg-[color:var(--bone)] shadow-[0_0_0_1px_var(--rule-strong),0_24px_48px_-30px_rgba(40,20,10,0.45)] outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--tally)] focus-visible:ring-offset-2"
              style={{ width: sw, height: sh }}
            >
              <iframe
                key={heat.path + heat.dev}
                ref={frame}
                src={src}
                title={"The " + heat.path + " page as it looks now"}
                tabIndex={-1}
                aria-hidden="true"
                onLoad={onLoad}
                className="pointer-events-none absolute left-0 top-0 origin-top-left border-0 [filter:grayscale(1)_contrast(0.92)] opacity-[0.78]"
                style={{ width: heat.vw, height: heat.vh, transform: `scale(${scale})` }}
              />
              <canvas ref={canvas} className="pointer-events-none absolute inset-0" style={{ width: sw, height: sh }} aria-hidden="true" />
              {!loaded && <p className="absolute inset-0 grid place-items-center text-[13px] text-[color:var(--ink-mid)]">Loading the page…</p>}
            </div>
          ) : (
            <p className="text-[14px] text-[color:var(--ink-mid)]">This page can&rsquo;t be shown in a frame.</p>
          )}
          <div className="flex shrink-0 flex-col items-center gap-2">
            <canvas
              ref={strip}
              onPointerDown={onStrip}
              onPointerMove={onStrip}
              className="cursor-ns-resize touch-none rounded-[6px] shadow-[0_0_0_1px_var(--rule)]"
              style={{ width: STRIP_W, height: sh }}
              aria-hidden="true"
            />
            <p className="w-[64px] text-center text-[11px] leading-tight text-[color:var(--ink-mid)]">the whole page</p>
          </div>
        </div>

        <div className="min-w-0">
          {heat.views === 0 ? (
            <p className="text-[14px] text-[color:var(--ink-mid)]">No {heat.dev === "mobile" ? "phone" : "desktop"} views of this page in this range.</p>
          ) : (
            <>
              {firstScreen != null && (
                <p className="mb-6 text-[14px] leading-relaxed text-[color:var(--ink)]">
                  <span className="text-[28px] font-semibold tabular-nums tracking-[-0.02em]">{fmtPct(firstScreen)}</span>
                  <span className="ml-2 text-[color:var(--ink-mid)]">of {heat.dev === "mobile" ? "taps" : "clicks"} landed on the first screen (above the dashed line).</span>
                </p>
              )}
              <h3 className="mb-3 text-[13px] font-medium text-[color:var(--ink-mid)]">What was {heat.dev === "mobile" ? "tapped" : "clicked"}</h3>
              <BarList
                rows={heat.targets.map((t) => ({ key: t.target, label: nameTarget(t.target), title: nameTarget(t.target), count: t.count }))}
                total={heat.clicks.length}
                of={"of " + (heat.dev === "mobile" ? "taps" : "clicks") + " on this page"}
                empty="Nothing was clicked here."
              />
              <details className="mt-6">
                <summary className="mono cursor-pointer text-[color:var(--ink-mid)]">Show as a table</summary>
                <table className="mt-3 w-full text-left text-[13px] tabular-nums">
                  <thead className="text-[color:var(--ink-mid)]">
                    <tr>
                      <th className="py-1.5 font-medium">Part of the page</th>
                      <th className="py-1.5 text-right font-medium">{heat.dev === "mobile" ? "Taps" : "Clicks"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bands.map((n, i) => (
                      <tr key={i} className="border-t border-[color:var(--rule)]">
                        <td className="py-1.5">
                          {i * 20}% to {(i + 1) * 20}% down
                        </td>
                        <td className="py-1.5 text-right">{fmtInt(n)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
