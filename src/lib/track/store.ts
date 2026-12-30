import { promises as fs } from "node:fs";
import path from "node:path";
import type { ClickEvent, LeaveEvent, Point, ScrollPoint, Stored, ViewEvent } from "@/lib/track/types";

/**
 * Where the tracker's events are kept, and how they are read back as the
 * insights page's figures.
 *
 * Locally: one line of JSON per event in .data/events.ndjson (git-ignored).
 * On a Vercel deployment the file system is read-only, so nothing is
 * written there; a production store (a database table, or a hosted
 * analytics service) is a decision for later.
 */

const DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "events.ndjson");

export function storeWritable() {
  return !process.env.VERCEL;
}

export async function appendEvents(rows: Stored[]) {
  await fs.mkdir(DIR, { recursive: true });
  await fs.appendFile(FILE, rows.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf8");
}

export async function readEvents(): Promise<Stored[]> {
  let text = "";
  try {
    text = await fs.readFile(FILE, "utf8");
  } catch {
    return [];
  }
  const out: Stored[] = [];
  for (const line of text.split("\n")) {
    if (!line) continue;
    try {
      out.push(JSON.parse(line));
    } catch {
      /* a torn line */
    }
  }
  return out;
}

/* ------------------------------------------------------------------ groups */

export function pageGroup(p: string) {
  if (p === "/") return "Home";
  // a visit kept from before a page moved counts for the page it moved to
  if (p === "/work" || p === "/case-studies") return "Work";
  if (p.startsWith("/film/")) return "A case study";
  if (p === "/results") return "Results";
  if (p === "/services") return "Services";
  if (p.startsWith("/services/")) return "A service";
  if (p === "/about" || p === "/story") return "About";
  if (p === "/book-a-call" || p === "/book-demo") return "Book a call";
  if (p === "/education") return "Education";
  if (p === "/careers") return "Careers";
  if (p === "/apply") return "Work with us";
  if (p === "/apply/enquiry") return "Enquiry form";
  if (p === "/apply/referral") return "Referral form";
  if (p === "/privacy" || p === "/terms") return "Legal";
  return "Other";
}

export const LEFT = "Left the site";

const DOOR_LABEL: Record<string, string> = {
  "door-work": "Work",
  "door-services": "Services",
  "door-about": "About",
  "door-call": "Book a call",
};

/* --------------------------------------------------------------- sessions */

type PageView = {
  pv: number;
  path: string;
  group: string;
  ts: number;
  nav: ViewEvent["nav"];
  vw: number;
  vh: number;
  dh: number;
  ms: number;
  depth: number;
  clicks: ClickEvent[];
  m: Point[];
  s: ScrollPoint[];
};

export type Session = {
  sid: string;
  vid: string;
  sim?: string;
  dev: "mobile" | "desktop";
  br?: string;
  start: number;
  end: number;
  source: string;
  views: PageView[];
  events: string[];
};

function sessions(rows: Stored[]): Session[] {
  const by = new Map<string, Session>();
  const pvs = new Map<string, Map<number, PageView>>();
  for (const r of rows) {
    let s = by.get(r.sid);
    if (!s) {
      s = { sid: r.sid, vid: r.vid, sim: r.sim, dev: r.dev, br: r.br, start: r.ts, end: r.ts, source: "Direct", views: [], events: [] };
      by.set(r.sid, s);
      pvs.set(r.sid, new Map());
    }
    s.start = Math.min(s.start, r.ts);
    s.end = Math.max(s.end, r.ts);
    const map = pvs.get(r.sid)!;
    let v = map.get(r.pv);
    if (!v) {
      v = { pv: r.pv, path: r.path, group: pageGroup(r.path), ts: r.ts, nav: "load", vw: 0, vh: 0, dh: 0, ms: 0, depth: 0, clicks: [], m: [], s: [] };
      map.set(r.pv, v);
    }
    switch (r.t) {
      case "view":
        Object.assign(v, { path: r.path, group: pageGroup(r.path), ts: r.ts, nav: r.nav, vw: r.vw, vh: r.vh, dh: Math.max(v.dh, r.dh) });
        if (r.pv === 1 || !s.views.length) {
          if (r.utm?.source) s.source = r.utm.source;
          else if (r.ref) s.source = r.ref.replace(/^www\./, "");
        }
        break;
      case "leave": {
        const l = r as LeaveEvent & Stored;
        v.ms = Math.max(v.ms, l.ms);
        v.depth = Math.max(v.depth, l.depth);
        v.dh = Math.max(v.dh, l.dh);
        s.end = Math.max(s.end, l.ts);
        break;
      }
      case "click":
        v.clicks.push(r);
        break;
      case "trail":
        v.m.push(...r.m);
        v.s.push(...r.s);
        break;
      case "event":
        s.events.push(r.name);
        break;
    }
  }
  for (const [sid, s] of by) {
    s.views = [...pvs.get(sid)!.values()].filter((v) => v.vw > 0).sort((a, b) => a.pv - b.pv);
  }
  return [...by.values()].filter((s) => s.views.length > 0);
}

function durationMs(s: Session) {
  const viewed = s.views.reduce((a, v) => a + v.ms, 0);
  return Math.max(viewed, s.end - s.start);
}

/* ---------------------------------------------------------------- figures */

export type Insights = Awaited<ReturnType<typeof analyse>>;

export type InsightOpts = {
  sim: "include" | "exclude" | "only";
  /** the last N days, today included; null for everything kept */
  days: number | null;
};

const DAY = 86400000;
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const simOk = (s: Session, sim: InsightOpts["sim"]) => (sim === "include" ? true : sim === "only" ? !!s.sim : !s.sim);

function scope(all: Session[], opts: InsightOpts) {
  const since = opts.days ? startOfToday() - (opts.days - 1) * DAY : -Infinity;
  return all.filter((s) => simOk(s, opts.sim) && s.start >= since);
}

/** The same span just before the chosen one, for a tile's change. */
function previous(all: Session[], opts: InsightOpts) {
  if (!opts.days) return null;
  const to = startOfToday() - (opts.days - 1) * DAY;
  const from = to - opts.days * DAY;
  return all.filter((s) => simOk(s, opts.sim) && s.start >= from && s.start < to);
}

export async function analyse(opts: InsightOpts) {
  const rows = await readEvents();
  const all = sessions(rows);
  const list = scope(all, opts);
  const prev = previous(all, opts);
  const simCount = all.filter((s) => s.sim).length;
  const inList = new Set(list.map((s) => s.sid));

  const views = list.flatMap((s) => s.views.map((v) => ({ ...v, sid: s.sid, dev: s.dev })));
  const visitors = new Set(list.map((s) => s.vid)).size;
  const bounces = list.filter((s) => s.views.length === 1).length;

  /* one row per day of the range ("all" shows from the first visit, at most 90 days) */
  const today = startOfToday();
  const first = list.length ? Math.min(...list.map((s) => s.start)) : today;
  const span = opts.days ?? Math.min(90, Math.max(7, Math.ceil((today - first) / DAY) + 1));
  const daily = Array.from({ length: span }, (_, i) => {
    const from = today - (span - 1 - i) * DAY;
    const ss = list.filter((s) => s.start >= from && s.start < from + DAY);
    // the local calendar day (toISOString would give the UTC one, a day early east of Greenwich)
    const d = new Date(from);
    const day = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    return { day, sessions: ss.length, views: ss.reduce((a, s) => a + s.views.length, 0) };
  });

  /* pages */
  const pageMap = new Map<string, { path: string; group: string; views: number; sessions: Set<string>; ms: number[]; depth: number[]; entries: number; exits: number }>();
  for (const s of list) {
    s.views.forEach((v, i) => {
      let p = pageMap.get(v.path);
      if (!p) pageMap.set(v.path, (p = { path: v.path, group: v.group, views: 0, sessions: new Set(), ms: [], depth: [], entries: 0, exits: 0 }));
      p.views += 1;
      p.sessions.add(s.sid);
      if (v.ms > 0) p.ms.push(v.ms);
      p.depth.push(v.depth);
      if (i === 0) p.entries += 1;
      if (i === s.views.length - 1) p.exits += 1;
    });
  }
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const median = (a: number[]) => {
    if (!a.length) return 0;
    const b = [...a].sort((x, y) => x - y);
    return b[Math.floor(b.length / 2)];
  };
  const pages = [...pageMap.values()]
    .map((p) => ({
      path: p.path,
      group: p.group,
      views: p.views,
      sessions: p.sessions.size,
      medianMs: median(p.ms),
      avgDepth: Math.round(avg(p.depth)),
      entries: p.entries,
      exits: p.exits,
      exitRate: p.views ? p.exits / p.views : 0,
      reach: [25, 50, 75, 100].map((d) => (p.depth.length ? p.depth.filter((x) => x >= d).length / p.depth.length : 0)),
    }))
    .sort((a, b) => b.views - a.views);

  /* flow: the first five steps of each visit, by page group */
  const STEPS = 5;
  const nodeCount = new Map<string, number>();
  const linkCount = new Map<string, number>();
  const journeyCount = new Map<string, number>();
  for (const s of list) {
    const seq: string[] = [];
    for (const v of s.views) if (seq[seq.length - 1] !== v.group) seq.push(v.group);
    const cut = seq.slice(0, STEPS);
    journeyCount.set(cut.join(" → "), (journeyCount.get(cut.join(" → ")) ?? 0) + 1);
    cut.forEach((g, i) => {
      const id = i + ":" + g;
      nodeCount.set(id, (nodeCount.get(id) ?? 0) + 1);
      if (i > 0) {
        const k = i - 1 + ":" + cut[i - 1] + "|" + id;
        linkCount.set(k, (linkCount.get(k) ?? 0) + 1);
      }
    });
    if (cut.length < STEPS) {
      const id = cut.length + ":" + LEFT;
      nodeCount.set(id, (nodeCount.get(id) ?? 0) + 1);
      const k = cut.length - 1 + ":" + cut[cut.length - 1] + "|" + id;
      linkCount.set(k, (linkCount.get(k) ?? 0) + 1);
    }
  }
  const flow = {
    steps: STEPS,
    nodes: [...nodeCount].map(([id, count]) => ({ id, step: +id.split(":")[0], group: id.slice(id.indexOf(":") + 1), count })),
    links: [...linkCount].map(([k, count]) => {
      const [source, target] = k.split("|");
      return { source, target, count };
    }),
  };
  const journeys = [...journeyCount]
    .map(([p, count]) => ({ path: p.split(" → "), count, share: list.length ? count / list.length : 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  /* the home page's doors: lingered on, and opened */
  const homeViews = views.filter((v) => v.path === "/").length;
  const hovers = rows.filter((r) => r.t === "hover" && r.path === "/" && inList.has(r.sid));
  const doorClicks = views.filter((v) => v.path === "/").flatMap((v) => v.clicks);
  const doors = Object.entries(DOOR_LABEL).map(([key, label]) => {
    const hs = hovers.filter((h) => h.t === "hover" && h.target === key) as Extract<Stored, { t: "hover" }>[];
    const clicks = doorClicks.filter((c) => c.target === key).length;
    return { key, label, hovers: hs.length, medianHoverMs: median(hs.map((h) => h.ms)), clicks, rate: homeViews ? clicks / homeViews : 0 };
  });
  const allClicks = views.flatMap((v) => v.clicks);
  const menu = {
    opens: allClicks.filter((c) => c.target === "menu-open").length,
    picks: Object.entries(
      allClicks
        .filter((c) => c.target.startsWith("menu-") && c.target !== "menu-open" && c.target !== "menu-close")
        .reduce<Record<string, number>>((a, c) => ((a[c.target] = (a[c.target] ?? 0) + 1), a), {})
    )
      .map(([target, count]) => ({ target, count }))
      .sort((a, b) => b.count - a.count),
  };

  /* where the main button is pressed: "call-" and the place, but not the
     booking page's own controls */
  const callPresses = Object.entries(
    allClicks
      .filter((c) => c.target.startsWith("call-") && !c.target.startsWith("call-form") && c.target !== "call-email")
      .reduce<Record<string, number>>((a, c) => ((a[c.target] = (a[c.target] ?? 0) + 1), a), {})
  )
    .map(([target, count]) => ({ target, count }))
    .sort((a, b) => b.count - a.count);

  /* the two ways to a call. On the booking page "booked" is counted only once
     the calendar itself says a time was taken. Work with us sends people on
     to Calendly's own page, so its last step is that press; whether a time
     was picked there is for Calendly to say. */
  const reached = (pred: (s: Session) => boolean) => list.filter(pred).length;
  const funnel = [
    { label: "Visits", count: list.length },
    { label: "Saw the booking page", count: reached((s) => s.views.some((v) => v.group === "Book a call")) },
    { label: "Started the form", count: reached((s) => s.events.includes("call-form-started")) },
    { label: "Finished it", count: reached((s) => s.events.includes("call-form-finished")) },
    { label: "Booked a time", count: reached((s) => s.events.includes("call-booked")) },
  ];
  const applyFunnel = [
    { label: "Visits", count: list.length },
    { label: "Saw Work with us", count: reached((s) => s.views.some((v) => v.path === "/apply")) },
    { label: "Started the form", count: reached((s) => s.events.includes("work-with-us-started")) },
    { label: "Went to book", count: reached((s) => s.events.includes("work-with-us-booking")) },
  ];

  const tally = (keys: string[]) =>
    Object.entries(keys.reduce<Record<string, number>>((a, k) => ((a[k] = (a[k] ?? 0) + 1), a), {}))
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

  /* pages with something to draw on the heatmap, most viewed first */
  const heatPages = [...new Set(views.filter((v) => v.m.length || v.clicks.length).map((v) => v.path))].sort(
    (a, b) => (pageMap.get(b)?.views ?? 0) - (pageMap.get(a)?.views ?? 0)
  );

  const recent = [...list]
    .sort((a, b) => b.start - a.start)
    .slice(0, 80)
    .map((s) => ({
      sid: s.sid,
      sim: s.sim,
      dev: s.dev,
      br: s.br,
      start: s.start,
      durationMs: durationMs(s),
      events: s.events,
      source: s.source,
      path: s.views.map((v) => v.group),
      views: s.views.length,
      clicks: s.views.reduce((a, v) => a + v.clicks.length, 0),
      replayable: s.views.some((v) => v.m.length > 0 || v.s.length > 0 || v.clicks.length > 0),
    }));

  return {
    generatedAt: Date.now(),
    simTotal: simCount,
    realTotal: all.length - simCount,
    range: { days: opts.days, span },
    previous: prev
      ? {
          visitors: new Set(prev.map((s) => s.vid)).size,
          sessions: prev.length,
          views: prev.reduce((a, s) => a + s.views.length, 0),
        }
      : null,
    counts: {
      visitors,
      sessions: list.length,
      views: views.length,
      pagesPerVisit: list.length ? views.length / list.length : 0,
      medianVisitMs: median(list.map(durationMs)),
      bounceRate: list.length ? bounces / list.length : 0,
    },
    daily,
    pages,
    flow,
    journeys,
    doors,
    homeViews,
    menu,
    callPresses,
    funnel,
    applyFunnel,
    devices: tally(list.map((s) => (s.dev === "mobile" ? "Phone" : "Desktop"))),
    sources: tally(list.map((s) => s.source)),
    heatPages,
    recent,
  };
}

/**
 * Where people clicked and moved on one page, page-relative (x as a share of
 * the viewport's width, y of the document's height), for one kind of device.
 * Movement is thinned to at most 24,000 points.
 */
export async function heatFor(path: string, dev: "desktop" | "mobile", opts: InsightOpts) {
  const list = scope(sessions(await readEvents()), opts);
  const views = list.filter((s) => s.dev === dev).flatMap((s) => s.views.filter((v) => v.path === path));
  const clicks: [number, number][] = [];
  let moves: [number, number][] = [];
  const widths: number[] = [];
  const heights: number[] = [];
  for (const v of views) {
    const dh = v.dh || v.vh;
    if (!dh || !v.vw) continue;
    widths.push(v.vw);
    heights.push(v.vh);
    for (const c of v.clicks) clicks.push([c.x, c.y]);
    const scroll = [...v.s].sort((a, b) => a[0] - b[0]);
    let si = 0;
    let sy = 0;
    for (const [tm, x, y] of [...v.m].sort((a, b) => a[0] - b[0])) {
      while (si < scroll.length && scroll[si][0] <= tm) sy = scroll[si++][1];
      moves.push([+(x / v.vw).toFixed(4), +((y + sy) / dh).toFixed(4)]);
    }
  }
  if (moves.length > 24000) {
    const step = moves.length / 24000;
    moves = Array.from({ length: 24000 }, (_, i) => moves[Math.floor(i * step)]);
  }
  const mid = (a: number[], d: number) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] : d);
  const byTarget = new Map<string, number>();
  for (const v of views) for (const c of v.clicks) byTarget.set(c.target, (byTarget.get(c.target) ?? 0) + 1);
  const targets = [...byTarget]
    .map(([target, count]) => ({ target, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
  return {
    path,
    dev,
    views: views.length,
    clicks,
    moves,
    targets,
    vw: mid(widths, dev === "mobile" ? 390 : 1440),
    vh: mid(heights, dev === "mobile" ? 844 : 900),
  };
}

export type Heat = Awaited<ReturnType<typeof heatFor>>;

/** Everything needed to replay one visit, page by page. */
export async function replay(sid: string) {
  const rows = (await readEvents()).filter((r) => r.sid === sid);
  const s = sessions(rows)[0];
  if (!s) return null;
  return {
    sid: s.sid,
    sim: s.sim,
    dev: s.dev,
    br: s.br,
    source: s.source,
    start: s.start,
    events: s.events,
    durationMs: durationMs(s),
    views: s.views.map((v) => ({
      pv: v.pv,
      path: v.path,
      group: v.group,
      ts: v.ts,
      vw: v.vw,
      vh: v.vh,
      ms: v.ms,
      depth: v.depth,
      m: [...v.m].sort((a, b) => a[0] - b[0]),
      s: [...v.s].sort((a, b) => a[0] - b[0]),
      clicks: v.clicks.map((c) => ({ tm: c.tm, cx: c.cx, cy: c.cy, target: c.target })).sort((a, b) => a.tm - b.tm),
    })),
  };
}

export type Replay = NonNullable<Awaited<ReturnType<typeof replay>>>;
