import { storeWritable } from "@/lib/track/kept";
import { appendEvents } from "@/lib/track/store";
import type { Batch, Stored, TrackEvent } from "@/lib/track/types";

/**
 * Receives the tracker's batches (lib/track/client.ts) and appends them to
 * the local store (lib/track/store.ts).
 *
 * It refuses quietly, always with 204, so a page never learns more than
 * "sent": a batch from another site, one from a browser asking not to be
 * tracked (DNT or GPC), an oversized or malformed one. Each event is checked
 * field by field and anything unexpected is dropped, not stored.
 *
 * Where the store cannot be written (a Vercel deployment: its file system is
 * read-only) nothing is kept; the production store is a decision still to be
 * made (see the insights page).
 */

const MAX_BYTES = 96 * 1024;
const MAX_EVENTS = 300;
const ID = /^[a-z0-9-]{8,40}$/i;
const DAY = 24 * 60 * 60 * 1000;

const ok = () => new Response(null, { status: 204 });

function fromAnotherSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null);
const str = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 ? v.slice(0, max) : null);
const path = (v: unknown) => {
  const s = str(v, 200);
  if (!s || !s.startsWith("/") || s.startsWith("//") || s.includes("\\")) return null;
  return s.split(/[?#]/)[0];
};

function points(v: unknown, width: number) {
  if (!Array.isArray(v)) return [];
  const out: number[][] = [];
  for (const p of v.slice(0, 1500)) {
    if (!Array.isArray(p) || p.length !== width) continue;
    const row = p.map((n) => num(n, -1e6, 1e7));
    if (row.every((n) => n !== null)) out.push(row.map((n) => Math.round(n as number)));
  }
  return out;
}

/** One event, rebuilt from only the fields it is allowed to have. */
function clean(e: unknown): TrackEvent | null {
  if (!e || typeof e !== "object") return null;
  const r = e as Record<string, unknown>;
  const pv = num(r.pv, 1, 10000);
  const p = path(r.path);
  const ts = num(r.ts, 0, 1e14);
  if (pv === null || !p || ts === null) return null;
  switch (r.t) {
    case "view": {
      const nav = r.nav === "push" || r.nav === "pop" ? r.nav : "load";
      const vw = num(r.vw, 1, 10000);
      const vh = num(r.vh, 1, 10000);
      const dh = num(r.dh, 1, 200000);
      if (vw === null || vh === null || dh === null) return null;
      const u = r.utm && typeof r.utm === "object" ? (r.utm as Record<string, unknown>) : null;
      const utm = u ? { source: str(u.source, 60) ?? undefined, medium: str(u.medium, 60) ?? undefined, campaign: str(u.campaign, 80) ?? undefined } : undefined;
      return { t: "view", pv, path: p, nav, vw, vh, dh, ref: str(r.ref, 100) ?? undefined, utm, ts };
    }
    case "click": {
      const x = num(r.x, 0, 1);
      const y = num(r.y, 0, 1);
      const cx = num(r.cx, -10, 10000);
      const cy = num(r.cy, -10, 10000);
      const tm = num(r.tm, 0, 1e8);
      const target = str(r.target, 80);
      if (x === null || y === null || cx === null || cy === null || tm === null || !target) return null;
      return { t: "click", pv, path: p, x, y, cx, cy, tm, target, href: str(r.href, 200) ?? undefined, ts };
    }
    case "hover": {
      const target = str(r.target, 80);
      const ms = num(r.ms, 0, 1e7);
      return target && ms !== null ? { t: "hover", pv, path: p, target, ms, ts } : null;
    }
    case "section": {
      const id = str(r.id, 60);
      const tm = num(r.tm, 0, 1e8);
      return id && tm !== null ? { t: "section", pv, path: p, id, tm, ts } : null;
    }
    case "leave": {
      const ms = num(r.ms, 0, 1e8);
      const depth = num(r.depth, 0, 100);
      const dh = num(r.dh, 1, 200000);
      return ms !== null && depth !== null && dh !== null ? { t: "leave", pv, path: p, ms, depth, dh, ts } : null;
    }
    case "trail": {
      const m = points(r.m, 3) as [number, number, number][];
      const s = points(r.s, 2) as [number, number][];
      return m.length || s.length ? { t: "trail", pv, path: p, m, s, ts } : null;
    }
    case "event": {
      const name = str(r.name, 60);
      return name && /^[a-z0-9-]+$/.test(name) ? { t: "event", pv, path: p, name, ts } : null;
    }
    default:
      return null;
  }
}

function browser(ua: string) {
  if (/Edg\//.test(ua)) return "Edge";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Chrome\//.test(ua)) return "Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "Other";
}

export async function POST(request: Request) {
  if (fromAnotherSite(request)) return ok();
  if (request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1") return ok();
  if (!storeWritable()) return ok();

  const text = await request.text().catch(() => "");
  if (!text || text.length > MAX_BYTES) return ok();
  let batch: Batch;
  try {
    batch = JSON.parse(text);
  } catch {
    return ok();
  }
  if (!batch || batch.v !== 1 || !ID.test(String(batch.sid)) || !ID.test(String(batch.vid)) || !Array.isArray(batch.events)) return ok();

  const dev = batch.dev === "mobile" ? "mobile" : "desktop";
  const br = browser(request.headers.get("user-agent") || "");
  // A simulated visit (scripts/simulate-visits.mjs) is marked as one, and
  // dated back by the number of days it was told to stand for.
  const persona = batch.sim && typeof batch.sim.persona === "string" ? batch.sim.persona.slice(0, 40) : undefined;
  const shift = persona ? (num(batch.sim?.daysAgo, 0, 60) ?? 0) * DAY : 0;
  const at = Date.now() - shift;

  const rows: Stored[] = [];
  for (const e of batch.events.slice(0, MAX_EVENTS)) {
    const c = clean(e);
    if (c) rows.push({ ...c, ts: c.ts - shift, sid: batch.sid, vid: batch.vid, dev, br, sim: persona, at } as Stored);
  }
  if (rows.length) await appendEvents(rows);
  return ok();
}
