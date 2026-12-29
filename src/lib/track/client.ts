import type { Batch, Point, ScrollPoint, TrackEvent } from "@/lib/track/types";

/**
 * The browser half of the tracker: page views and how long they were
 * looked at, how far down they were read, what was clicked and where, which
 * doors the pointer lingered on, which sections came into view, and the
 * pointer's path and the scroll position over time (for replaying a visit).
 *
 * Off inside a frame (the insights replay shows pages in one), on the
 * insights pages, and for anyone whose browser sends Do Not Track or Global
 * Privacy Control, or who has set localStorage "tn-optout".
 *
 * Batches go to /api/track every few seconds and when the page is hidden.
 */

const ENDPOINT = "/api/track";
const FLUSH_MS = 5000;
const MOVE_MS = 100;
const SCROLL_MS = 250;
const MAX_POINTS = 1200; // per page view
const SESSION_IDLE_MS = 30 * 60 * 1000;

type View = {
  pv: number;
  path: string;
  start: number;
  visibleMs: number;
  visibleSince: number | null;
  depth: number;
  m: Point[];
  s: ScrollPoint[];
  sent: { m: number; s: number };
  sections: Set<string>;
  hover: { target: string; since: number } | null;
};

let on = false;
let sid = "";
let vid = "";
let dev: Batch["dev"] = "desktop";
let sim: Batch["sim"];
let pvCount = 0;
let view: View | null = null;
let queue: TrackEvent[] = [];
let lastMove = 0;
let lastScroll = 0;
let lastScrollY = -1;
let io: IntersectionObserver | null = null;

const now = () => performance.now();
const rid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);

/** Whether this visitor may be counted: not in a frame, not on the insights pages, and never against their wishes. */
export function trackingAllowed() {
  if (typeof window === "undefined") return false;
  if (window.self !== window.top) return false;
  if (location.pathname.startsWith("/insights")) return false;
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (n.doNotTrack === "1" || n.globalPrivacyControl) return false;
  try {
    if (localStorage.getItem("tn-optout")) return false;
  } catch {
    return false;
  }
  return true;
}

function ids() {
  try {
    vid = localStorage.getItem("tn-vid") || "";
    if (!vid) localStorage.setItem("tn-vid", (vid = rid()));
    const raw = sessionStorage.getItem("tn-sid");
    const prev = raw ? (JSON.parse(raw) as { id: string; last: number }) : null;
    sid = prev && Date.now() - prev.last < SESSION_IDLE_MS ? prev.id : rid();
    touch();
    const s = localStorage.getItem("tn-sim");
    if (s) sim = JSON.parse(s);
  } catch {
    vid = vid || rid();
    sid = sid || rid();
  }
}

function touch() {
  try {
    sessionStorage.setItem("tn-sid", JSON.stringify({ id: sid, last: Date.now() }));
  } catch {
    /* private mode */
  }
}

const docH = () => Math.max(document.documentElement.scrollHeight, window.innerHeight);
const since = () => (view ? Math.round(now() - view.start) : 0);

function push(e: TrackEvent) {
  if (!on) return;
  queue.push(e);
  touch();
}

/** What a click landed on, in a few words: its data-track label, or tag and text. */
function describe(el: Element | null): { target: string; href?: string } {
  if (!el) return { target: "page" };
  const tagged = el.closest("[data-track]");
  const link = el.closest("a[href]") as HTMLAnchorElement | null;
  let href: string | undefined;
  if (link) {
    try {
      const u = new URL(link.href, location.href);
      href = u.origin === location.origin ? u.pathname + u.hash : u.host;
    } catch {
      href = undefined;
    }
  }
  if (tagged) return { target: tagged.getAttribute("data-track") || "tagged", href };
  const control = el.closest("a, button, input, select, textarea, label, summary") as HTMLElement | null;
  if (control) {
    // Words of a field are never read, only its name.
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(control.tagName)) {
      return { target: control.tagName.toLowerCase() + ":" + ((control as HTMLInputElement).name || "field") };
    }
    const words = (control.textContent || control.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40);
    return { target: control.tagName.toLowerCase() + (words ? ":" + words : ""), href };
  }
  return { target: el.tagName.toLowerCase() };
}

function endHover() {
  if (!view?.hover) return;
  const ms = Math.round(now() - view.hover.since);
  if (ms >= 250) push({ t: "hover", pv: view.pv, path: view.path, target: view.hover.target, ms, ts: Date.now() });
  view.hover = null;
}

function visibleMs(v: View) {
  return Math.round(v.visibleMs + (v.visibleSince != null ? now() - v.visibleSince : 0));
}

function trail(v: View) {
  const m = v.m.slice(v.sent.m);
  const s = v.s.slice(v.sent.s);
  if (!m.length && !s.length) return;
  v.sent = { m: v.m.length, s: v.s.length };
  push({ t: "trail", pv: v.pv, path: v.path, m, s, ts: Date.now() });
}

function leave(v: View) {
  push({ t: "leave", pv: v.pv, path: v.path, ms: visibleMs(v), depth: Math.round(v.depth * 100), dh: docH(), ts: Date.now() });
}

function observeSections() {
  io?.disconnect();
  if (!view || typeof IntersectionObserver === "undefined") return;
  const v = view;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = e.target.getAttribute("data-track-section") || "";
        if (!id || v.sections.has(id) || view !== v) continue;
        v.sections.add(id);
        push({ t: "section", pv: v.pv, path: v.path, id, tm: since(), ts: Date.now() });
      }
    },
    { threshold: 0.35 }
  );
  document.querySelectorAll("[data-track-section]").forEach((el) => io!.observe(el));
}

function measureScroll() {
  if (!view) return;
  const y = window.scrollY;
  view.depth = Math.max(view.depth, Math.min(1, (y + window.innerHeight) / docH()));
  const t = now();
  if (y !== lastScrollY && t - lastScroll >= SCROLL_MS && view.s.length < MAX_POINTS) {
    lastScroll = t;
    lastScrollY = y;
    view.s.push([since(), Math.round(y)]);
  }
}

/** Begin a page view; ends the one before it. */
export function pageView(path: string, nav: "load" | "push" | "pop") {
  if (!on) return;
  if (path.startsWith("/insights")) return;
  if (view && view.path === path) return;
  if (view) {
    endHover();
    trail(view);
    leave(view);
  }
  pvCount += 1;
  view = {
    pv: pvCount,
    path,
    start: now(),
    visibleMs: 0,
    visibleSince: document.visibilityState === "visible" ? now() : null,
    depth: 0,
    m: [],
    s: [],
    sent: { m: 0, s: 0 },
    sections: new Set(),
    hover: null,
  };
  lastScrollY = -1;
  const first = pvCount === 1;
  let ref: string | undefined;
  let utm: { source?: string; medium?: string; campaign?: string } | undefined;
  if (first) {
    try {
      const r = document.referrer ? new URL(document.referrer) : null;
      ref = r && r.origin !== location.origin ? r.host : undefined;
      const q = new URLSearchParams(location.search);
      const u = { source: q.get("utm_source") || undefined, medium: q.get("utm_medium") || undefined, campaign: q.get("utm_campaign") || undefined };
      utm = u.source || u.medium || u.campaign ? u : undefined;
    } catch {
      /* ignore */
    }
  }
  push({ t: "view", pv: pvCount, path, nav, vw: window.innerWidth, vh: window.innerHeight, dh: docH(), ref, utm, ts: Date.now() });
  measureScroll();
  // The new page's sections exist once it has rendered.
  setTimeout(observeSections, 400);
  setTimeout(observeSections, 1600);
}

/** A named moment worth counting (an answer chosen, a form sent). */
export function trackEvent(name: string) {
  if (!on || !view) return;
  push({ t: "event", pv: view.pv, path: view.path, name, ts: Date.now() });
}

function send(beacon: boolean) {
  if (view) trail(view);
  if (!queue.length) return;
  const batch: Batch = { v: 1, sid, vid, dev, sim, events: queue };
  queue = [];
  const body = JSON.stringify(batch);
  try {
    if (beacon && navigator.sendBeacon) {
      navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }));
    } else {
      fetch(ENDPOINT, { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch {
    /* the next flush will carry on */
  }
}

/** Start listening. Safe to call more than once. */
export function startTracking() {
  if (on || !trackingAllowed()) return;
  on = true;
  ids();
  dev = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768 ? "mobile" : "desktop";

  document.addEventListener(
    "click",
    (e) => {
      if (!view) return;
      const { target, href } = describe(e.target as Element);
      const dh = docH();
      push({
        t: "click",
        pv: view.pv,
        path: view.path,
        x: +(e.clientX / window.innerWidth).toFixed(4),
        y: +((e.clientY + window.scrollY) / dh).toFixed(4),
        cx: Math.round(e.clientX),
        cy: Math.round(e.clientY),
        tm: since(),
        target,
        href,
        ts: Date.now(),
      });
      if (href && !href.startsWith("/")) send(true); // leaving the site
    },
    { capture: true, passive: true }
  );

  document.addEventListener(
    "pointermove",
    (e) => {
      if (!view || e.pointerType !== "mouse") return;
      const t = now();
      if (t - lastMove < MOVE_MS || view.m.length >= MAX_POINTS) return;
      lastMove = t;
      view.m.push([since(), Math.round(e.clientX), Math.round(e.clientY)]);
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerover",
    (e) => {
      if (!view) return;
      const el = (e.target as Element).closest?.("[data-track-hover]");
      const target = el?.getAttribute("data-track-hover") || null;
      if (view.hover?.target === target) return;
      endHover();
      if (target) view.hover = { target, since: now() };
    },
    { passive: true }
  );

  window.addEventListener("scroll", () => requestAnimationFrame(measureScroll), { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (!view) return;
    if (document.visibilityState === "hidden") {
      if (view.visibleSince != null) {
        view.visibleMs += now() - view.visibleSince;
        view.visibleSince = null;
      }
      endHover();
      leave(view);
      send(true);
    } else {
      view.visibleSince = now();
    }
  });
  window.addEventListener("pagehide", () => {
    if (view) {
      endHover();
      leave(view);
    }
    send(true);
  });

  setInterval(() => send(false), FLUSH_MS);
}
