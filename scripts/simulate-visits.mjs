#!/usr/bin/env node
/**
 * Simulated visits, so the insights page (/insights) has something to show
 * before real visitors arrive. LOCAL ONLY: it refuses any address that is
 * not this computer.
 *
 *   npm run simulate                       160 visits to http://localhost:3470
 *   npm run simulate -- --visits 40 --base http://localhost:3000
 *   npm run simulate -- --dry              the plan, without visiting
 *   npm run simulate -- --clear            remove every simulated visit (real ones stay)
 *
 * Options: --visits (160); --days (30: most visits fall in the last N days,
 * the rest in the N days before, so the tiles have a period to compare
 * with); --parallel (4 browsers at once); --pace (0.7, scales every pause);
 * --seed (a number, for a repeatable plan); --headed (watch it).
 *
 * Each visit is a fresh browser following one of a few personas: it lands
 * on a page from a source (a search, a social profile, a typed address),
 * moves the pointer on curved paths, scrolls and reads, lingers over the
 * home page's moving doors, opens the menu, follows links. The tracker marks its
 * events as simulated (localStorage "tn-sim"), the API dates them back by
 * the day the visit stands for, and /insights can show them, hide them
 * ("Real only") or show nothing else.
 *
 * What it never does: reach any host but the local one (every other request
 * is aborted, so nothing loads from outside); send anything but the
 * tracker's own beacons (every other non-GET request is aborted, so no form
 * or server action can be submitted); type into a field, or click inside a
 * form. A visit that opens a form looks at it and leaves.
 *
 * Needs Playwright and its Chromium, which this repo does not depend on:
 * run `npm i --no-save playwright` once, or point PLAYWRIGHT_FROM at a
 * folder whose node_modules has it.
 */

import { createRequire } from "node:module";
import { promises as fs } from "node:fs";
import path from "node:path";

/* ------------------------------------------------------------- options */

const argv = process.argv.slice(2);
const flag = (name) => argv.includes("--" + name);
const opt = (name, fallback) => {
  const i = argv.indexOf("--" + name);
  return i >= 0 && argv[i + 1] != null && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const int = (s, d) => (Number.isFinite(parseInt(s, 10)) ? parseInt(s, 10) : d);

let BASE;
try {
  BASE = new URL(opt("base", "http://localhost:3470"));
} catch {
  console.error("simulate: --base is not an address.");
  process.exit(1);
}
const LOCAL = (h) => h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h === "::1" || h.endsWith(".localhost");
if (!LOCAL(BASE.hostname)) {
  console.error(`simulate: ${BASE.origin} is not this computer. It only runs against a local site.`);
  process.exit(1);
}

const VISITS = clamp(int(opt("visits", "160"), 160), 1, 2000);
// The API takes a visit back at most 60 days, and the plan spans two windows.
const DAYS = clamp(int(opt("days", "30"), 30), 1, 30);
const PARALLEL = clamp(int(opt("parallel", "4"), 4), 1, 8);
const PACE = clamp(parseFloat(opt("pace", "0.7")) || 0.7, 0.1, 3);
const SEED = int(opt("seed", String(Date.now() % 1e9)), 1) >>> 0;
const STORE = path.join(process.cwd(), ".data", "events.ndjson");

/* --------------------------------------------------------------- clear */

if (flag("clear")) {
  let text = "";
  try {
    text = await fs.readFile(STORE, "utf8");
  } catch {
    console.log("simulate: nothing is stored yet.");
    process.exit(0);
  }
  const lines = text.split("\n").filter(Boolean);
  const keep = lines.filter((l) => {
    try {
      return !JSON.parse(l).sim;
    } catch {
      return true;
    }
  });
  await fs.writeFile(STORE + ".tmp", keep.length ? keep.join("\n") + "\n" : "", "utf8");
  await fs.rename(STORE + ".tmp", STORE);
  console.log(`simulate: removed ${lines.length - keep.length} simulated events; kept ${keep.length} real ones.`);
  process.exit(0);
}

/* ---------------------------------------------------------- randomness */

/** A small seeded generator (mulberry32), so a --seed repeats its plan. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const weighted = (rng, entries) => {
  let x = rng() * entries.reduce((s, e) => s + e[1], 0);
  for (const [v, w] of entries) if ((x -= w) < 0) return v;
  return entries[entries.length - 1][0];
};

/* ---------------------------------------------------------------- plan */

// How people come and what they do. The shares are guesses at a studio
// site's traffic, not measurements: social profiles send phones to the
// films, search sends desktops to the services, LinkedIn sends readers.
const PERSONAS = [
  ["bounce", 22],
  ["doors", 20],
  ["films", 13],
  ["services", 12],
  ["about", 9],
  ["menu", 9],
  ["enquiry", 10],
  ["returning", 5],
];
const PHONE_SHARE = { bounce: 0.65, doors: 0.5, films: 0.7, services: 0.35, about: 0.4, menu: 0.6, enquiry: 0.45, returning: 0.4 };
const SOURCES_FOR = {
  bounce: [["direct", 3], ["instagram", 4], ["tiktok", 2], ["google", 2], ["linkedin", 1]],
  doors: [["direct", 4], ["instagram", 3], ["linkedin", 2], ["google", 2], ["youtube", 1]],
  films: [["instagram", 4], ["tiktok", 3], ["youtube", 2], ["direct", 1]],
  services: [["google", 5], ["linkedin", 2], ["direct", 2]],
  about: [["linkedin", 4], ["direct", 2], ["google", 2]],
  menu: [["direct", 3], ["instagram", 2], ["google", 1]],
  enquiry: [["direct", 3], ["linkedin", 2], ["instagram", 2], ["google", 2]],
  returning: [["direct", 1]],
};
// A social profile's link carries a campaign tag; search and LinkedIn are
// known by the page that sent the visitor.
const SOURCES = {
  direct: {},
  instagram: { utm: { utm_source: "instagram", utm_medium: "social", utm_campaign: "bio-link" } },
  tiktok: { utm: { utm_source: "tiktok", utm_medium: "social", utm_campaign: "bio-link" } },
  youtube: { ref: "https://www.youtube.com/" },
  google: { ref: "https://www.google.com/" },
  linkedin: { ref: "https://www.linkedin.com/" },
};
const SCREENS = {
  desktop: [
    [1440, 900],
    [1536, 864],
    [1280, 720],
    [1920, 1080],
  ],
  mobile: [
    [390, 844],
    [412, 915],
    [375, 812],
    [360, 780],
  ],
};

function makePlan() {
  const rng = seeded(SEED);
  const span = DAYS * 2;
  // Busier lately, quieter at weekends, and two days a post took off.
  const spikes = new Set([Math.floor(rng() * DAYS), DAYS + Math.floor(rng() * DAYS)]);
  const today = new Date();
  const dayWeights = Array.from({ length: span }, (_, d) => {
    const wd = new Date(today.getFullYear(), today.getMonth(), today.getDate() - d).getDay();
    const week = wd === 0 || wd === 6 ? 0.65 : wd >= 2 && wd <= 4 ? 1.1 : 1;
    const growth = 0.45 + 1.1 * (1 - d / (span - 1));
    return [d, growth * week * (spikes.has(d) ? 2.4 : 1) * (0.85 + rng() * 0.3)];
  });
  return Array.from({ length: VISITS }, (_, i) => {
    const persona = weighted(rng, PERSONAS);
    const device = rng() < PHONE_SHARE[persona] ? "mobile" : "desktop";
    const [width, height] = SCREENS[device][Math.floor(rng() * SCREENS[device].length)];
    return {
      i: i + 1,
      persona,
      device,
      viewport: { width, height },
      source: weighted(rng, SOURCES_FOR[persona]),
      daysAgo: weighted(rng, dayWeights),
      returning: persona === "returning",
    };
  });
}

const plan = makePlan();

if (flag("dry")) {
  const tally = (key) => Object.entries(plan.reduce((m, p) => ((m[p[key]] = (m[p[key]] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  console.log(`simulate: ${VISITS} visits over ${DAYS * 2} days (seed ${SEED})`);
  for (const key of ["persona", "device", "source"]) console.log("  " + key.padEnd(8), tally(key).map(([k, n]) => `${k} ${n}`).join(", "));
  const recent = plan.filter((p) => p.daysAgo < DAYS).length;
  console.log(`  window   ${recent} in the last ${DAYS} days, ${VISITS - recent} in the ${DAYS} before`);
  process.exit(0);
}

/* ---------------------------------------------------------- playwright */

function loadPlaywright() {
  const from = [];
  if (process.env.PLAYWRIGHT_FROM) from.push(path.resolve(process.env.PLAYWRIGHT_FROM, "package.json"));
  from.push(path.join(process.cwd(), "package.json"));
  for (const f of from) {
    try {
      return createRequire(f)("playwright");
    } catch {
      /* try the next place */
    }
  }
  console.error(
    "simulate: Playwright is not installed here. Run `npm i --no-save playwright` once\n" +
      "(package.json stays as it is), or set PLAYWRIGHT_FROM to a folder whose node_modules has it."
  );
  process.exit(1);
}

/** Every request the browser makes passes here first. */
function guard(route) {
  const req = route.request();
  let u;
  try {
    u = new URL(req.url());
  } catch {
    return route.abort();
  }
  // Nothing from outside: no player, picture, font or post.
  if (u.origin !== BASE.origin) return route.abort();
  // Nothing sent but the tracker's beacons: no form, no server action.
  if (req.method() !== "GET" && req.method() !== "HEAD" && u.pathname !== "/api/track") return route.abort();
  // The image optimiser is the slow part of a local server, and a heatmap
  // does not need the pictures.
  if (u.pathname.startsWith("/_next/image") || /\.(mp4|webm|mov|m4v)$/i.test(u.pathname)) return route.abort();
  return route.continue();
}

/* --------------------------------------------------------------- visit */

class Visit {
  constructor(page, p, pace) {
    this.page = page;
    this.p = p;
    this.rng = seeded(SEED * 7919 + p.i * 104729);
    this.pace = pace;
    this.mobile = p.device === "mobile";
    this.vp = p.viewport;
    this.mouse = { x: this.vp.width * 0.5, y: this.vp.height * 0.6 };
    this.paths = [];
  }

  r(a, b) {
    return a + (b - a) * this.rng();
  }
  int(a, b) {
    return Math.floor(this.r(a, b + 1));
  }
  chance(p) {
    return this.rng() < p;
  }
  pick(list) {
    return list[Math.floor(this.rng() * list.length)];
  }
  weighted(entries) {
    return weighted(this.rng, entries);
  }
  pause(a, b) {
    return this.page.waitForTimeout(this.r(a, b) * this.pace);
  }
  path() {
    try {
      return new URL(this.page.url()).pathname;
    } catch {
      return "";
    }
  }
  note() {
    const p = this.path();
    if (p && this.paths[this.paths.length - 1] !== p) this.paths.push(p);
  }

  async land(where) {
    const url = new URL(where, BASE);
    const src = SOURCES[this.p.source];
    for (const [k, v] of Object.entries(src.utm ?? {})) url.searchParams.set(k, v);
    await this.page.goto(url.href, { referer: src.ref, waitUntil: "domcontentloaded", timeout: 60000 });
    await this.page.waitForLoadState("load", { timeout: 20000 }).catch(() => {});
    this.note();
    await this.pause(700, 1800);
  }

  /** The pointer along a gentle curve, as a hand moves it. */
  async glide(x, y) {
    if (this.mobile) return;
    const { x: x0, y: y0 } = this.mouse;
    const dist = Math.hypot(x - x0, y - y0);
    const steps = clamp(Math.round(dist / 22), 6, 48);
    const bend = this.r(-0.22, 0.22) * dist;
    const nx = -(y - y0) / (dist || 1);
    const ny = (x - x0) / (dist || 1);
    const cx = (x0 + x) / 2 + nx * bend;
    const cy = (y0 + y) / 2 + ny * bend;
    for (let i = 1; i <= steps; i++) {
      const s = i / steps;
      const t = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2; // ease in and out
      const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x;
      const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y;
      await this.page.mouse.move(clamp(px, 1, this.vp.width - 2), clamp(py, 1, this.vp.height - 2));
      await this.page.waitForTimeout(this.r(8, 20));
    }
    this.mouse = { x, y };
  }

  async wander(n = 2) {
    for (let i = 0; i < n; i++) {
      await this.glide(this.r(0.12, 0.88) * this.vp.width, this.r(0.18, 0.85) * this.vp.height);
      await this.pause(150, 700);
    }
  }

  /** The eyes, and the pointer with them: to something on screen. */
  async look() {
    if (this.mobile) return;
    const spots = await this.page
      .evaluate(() => {
        const root = document.querySelector("main") ?? document.body;
        const out = [];
        for (const el of root.querySelectorAll("a, button, h1, h2, h3, img, p, figure")) {
          const r = el.getBoundingClientRect();
          if (r.width < 12 || r.height < 12 || r.bottom < 70 || r.top > innerHeight - 30 || r.right < 0 || r.left > innerWidth) continue;
          const top = Math.max(70, r.top);
          const bottom = Math.min(innerHeight - 30, r.bottom);
          out.push([r.left + r.width * (0.2 + Math.random() * 0.6), top + (bottom - top) * (0.2 + Math.random() * 0.6)]);
          if (out.length >= 40) break;
        }
        return out;
      })
      .catch(() => []);
    if (!spots.length) return this.wander(1);
    const [x, y] = this.pick(spots);
    await this.glide(x, y);
    await this.pause(250, 1100);
  }

  async scrollBy(dy) {
    if (this.mobile) {
      await this.page.evaluate((d) => window.scrollBy({ top: d, behavior: "smooth" }), dy).catch(() => {});
      await this.page.waitForTimeout(450);
      return;
    }
    const n = Math.max(1, Math.round(Math.abs(dy) / 100));
    for (let i = 0; i < n; i++) {
      await this.page.mouse.wheel(0, dy / n);
      await this.page.waitForTimeout(this.r(14, 36));
    }
  }

  /** Down the page to a share of its length, pausing to read. */
  async read(to = 0.6, slow = 1) {
    const size = async () => this.page.evaluate(() => ({ y: scrollY, vh: innerHeight, dh: document.documentElement.scrollHeight })).catch(() => null);
    let s = await size();
    for (let guard = 0; s && guard < 40; guard++) {
      const target = Math.max(0, (s.dh - s.vh) * Math.min(1, to));
      if (s.y >= target - 40) break;
      await this.scrollBy(Math.min(target - s.y, s.vh * this.r(0.45, 0.95)));
      await this.pause(700 * slow, 2600 * slow);
      if (this.chance(0.55)) await this.look();
      if (this.chance(0.08)) {
        await this.scrollBy(-s.vh * this.r(0.2, 0.5));
        await this.pause(400, 1200);
      }
      s = await size();
    }
  }

  /** One element that is fair to touch: on screen, not in a form, not leaving the site. */
  async find(sel) {
    const all = this.page.locator(sel);
    const n = Math.min(await all.count().catch(() => 0), 30);
    const fair = [];
    for (let i = 0; i < n; i++) {
      const l = all.nth(i);
      const ok = await l
        .evaluate((el) => {
          if (el.closest("form") || el.matches("input, textarea, select, [type=submit]")) return false;
          const a = el.closest("a");
          if (a) {
            const h = a.getAttribute("href") || "";
            if (!(h.startsWith("/") || h.startsWith("#")) || h.startsWith("//") || a.target === "_blank") return false;
          }
          if (el.closest("[inert], [aria-hidden='true']")) return false;
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width > 2 && r.height > 2 && cs.visibility !== "hidden" && cs.pointerEvents !== "none";
        })
        .catch(() => false);
      if (ok) fair.push(l);
    }
    return fair.length ? this.pick(fair) : null;
  }

  /** Scroll, as a person would, until the element is in view. */
  async into(l) {
    const pinned = await l
      .evaluate((el) => {
        for (let e = el; e; e = e.parentElement) {
          const p = getComputedStyle(e).position;
          if (p === "fixed" || p === "sticky") return true;
        }
        return false;
      })
      .catch(() => false);
    for (let i = 0; i < 25; i++) {
      const box = await l.boundingBox().catch(() => null);
      if (!box) return null;
      const h = this.vp.height;
      if (pinned || (box.y >= 70 && box.y + Math.min(box.height, h * 0.5) <= h - 30)) return box;
      const dy = box.y + Math.min(box.height, h * 0.5) / 2 - h * this.r(0.4, 0.6);
      await this.scrollBy(Math.sign(dy) * Math.min(Math.abs(dy), h * 0.9));
      await this.pause(150, 400);
    }
    return l.boundingBox().catch(() => null);
  }

  async hover(sel, ms) {
    if (this.mobile) return false;
    const l = await this.find(sel);
    if (!l) return false;
    const box = await this.into(l);
    if (!box) return false;
    await this.glide(box.x + box.width * this.r(0.3, 0.7), box.y + box.height * this.r(0.3, 0.7));
    await this.page.waitForTimeout(ms * this.pace);
    return true;
  }

  /** Click (or tap) something; when it leads to another page, wait for it. */
  async click(sel, { nav = true } = {}) {
    const l = await this.find(sel);
    if (!l) return false;
    const box = await this.into(l);
    if (!box) return false;
    const position = { x: box.width * this.r(0.3, 0.7), y: box.height * this.r(0.3, 0.7) };
    const before = this.page.url();
    try {
      if (this.mobile) {
        await l.tap({ position, timeout: 5000 });
      } else {
        await this.glide(box.x + position.x, box.y + position.y);
        await this.pause(80, 260);
        await l.click({ position, timeout: 5000 });
      }
    } catch {
      return false;
    }
    if (nav) {
      await this.page.waitForURL((u) => u.href !== before, { timeout: 9000 }).catch(() => {});
      await this.page.waitForLoadState("domcontentloaded").catch(() => {});
      await this.pause(600, 1400);
      this.note();
    } else {
      await this.pause(300, 900);
    }
    return true;
  }

  /** To one of the site's places, by the top bar or the menu. */
  async go(key) {
    // the call button is in the bar at every width; the pages, on a desktop
    if (key === "call" && this.chance(0.7) && (await this.click('[data-track="call-bar"]'))) return true;
    const inBar = ["work", "services", "about"].includes(key);
    if (!this.mobile && inBar && this.chance(0.7) && (await this.click(`[data-track="bar-${key}"]`))) return true;
    return this.viaMenu(key);
  }

  async viaMenu(key) {
    if (!(await this.click('[data-track="menu-open"]', { nav: false }))) return false;
    await this.pause(500, 1400);
    if (!this.mobile && this.chance(0.6)) await this.wander(this.int(1, 2));
    return this.click(`[data-track="menu-${key}"]`);
  }

  /** The home page: look about, linger over a moving door or two, and read on down. */
  async home() {
    await this.pause(500, 1500);
    if (!this.mobile) {
      await this.wander(this.int(1, 3));
      for (let i = 0, n = this.int(1, 3); i < n; i++) {
        await this.hover(`[data-track-hover="door-${this.pick(["work", "services", "about", "call"])}"]`, this.r(300, 2200));
        if (this.chance(0.4)) await this.wander(1);
      }
    }
    if (this.chance(0.75)) await this.read(this.r(0.25, 1));
    if (this.chance(0.2)) await this.click('[data-track^="question-"]', { nav: false });
  }

  /** What people do on the page they are on, without leaving it. */
  async browse() {
    const p = this.path();
    if (p === "/") return this.home();
    if (p === "/about") return this.read(this.r(0.45, 1), 1.2);
    if (p === "/services") {
      if (this.chance(0.4)) await this.click('[data-track^="services-jump-"]', { nav: false });
      return this.read(this.r(0.3, 0.9));
    }
    if (p.startsWith("/services/")) {
      await this.read(this.r(0.4, 1));
      if (this.chance(0.3)) await this.click('[data-track="service-faq"]', { nav: false });
      return;
    }
    if (p === "/work") {
      if (this.chance(0.3)) {
        await this.click('[data-track="work-to-library"]', { nav: false });
        await this.click('[data-track="library-filter"]', { nav: false });
      }
      return this.read(this.r(0.15, 0.7));
    }
    if (p.startsWith("/film/")) return this.read(this.r(0.3, 0.9));
    if (p === "/book-a-call" || p === "/apply" || p === "/apply/enquiry" || p === "/apply/referral") {
      // Looks the form over, field by field, and types nothing.
      await this.read(this.r(0.2, 0.7));
      if (!this.mobile) {
        const fields = await this.page.locator("form input:visible, form textarea:visible, form select:visible").all().catch(() => []);
        for (const f of fields.slice(0, this.int(1, 4))) {
          const box = await f.boundingBox().catch(() => null);
          if (box && box.y > 60 && box.y < this.vp.height - 40) {
            await this.glide(box.x + box.width * this.r(0.2, 0.6), box.y + box.height / 2);
            await this.pause(300, 1200);
          }
        }
      }
      return;
    }
    return this.read(this.r(0.2, 0.7));
  }

  /** Onward from this page, by the link people would follow from it. */
  async onward() {
    const p = this.path();
    if (p === "/") {
      const k = this.weighted([["story", 30], ["work", 24], ["call", 20], ["services", 16], ["about", 10]]);
      if (k === "story") return this.click('[data-track="selected-story"], [data-track="selected-name"]');
      if (k === "call") return this.click(this.pick(['[data-track="call-hero"]', '[data-track="call-selected-work"]', '[data-track="call-closing"]']));
      if (k === "work" && this.chance(0.5)) return this.click('[data-track="hero-see-work"]');
      return this.click(`[data-track="door-${k}"]`);
    }
    if (p === "/work") {
      const k = this.weighted([["story", 75], ["call", 25]]);
      return this.click(k === "story" ? '[data-track="story-open"]' : '[data-track="call-closing"]');
    }
    if (p.startsWith("/film/")) {
      const k = this.weighted([["next", 45], ["call", 25], ["back", 15], ["play", 15]]);
      if (k === "play") {
        await this.click('[data-track="story-clip"]', { nav: false });
        await this.pause(1500, 4500);
        await this.page.keyboard.press("Escape").catch(() => {});
        return this.click('[data-track="story-next"]');
      }
      return this.click({ next: '[data-track="story-next"]', call: '[data-track="call-story"], [data-track="call-closing"]', back: '[data-track="story-back"]' }[k]);
    }
    if (p === "/services") {
      const k = this.weighted([["detail", 45], ["call", 30], ["library", 25]]);
      return this.click({ detail: 'a[href^="/services/"][data-track^="services-"]', call: '[data-track="call-closing"]', library: '[data-track="services-library"]' }[k]);
    }
    if (p.startsWith("/services/")) {
      const k = this.weighted([["call", 50], ["next", 30], ["back", 20]]);
      return this.click({ call: '[data-track="call-service"], [data-track="call-closing"]', next: '[data-track="service-next"]', back: '[data-track="service-back"]' }[k]);
    }
    if (p === "/about") {
      const k = this.weighted([["work", 40], ["call", 35], ["careers", 25]]);
      if (k === "careers") return this.click('[data-track="about-careers"]');
      return k === "call" ? this.click('[data-track="call-closing"]') : this.go("work");
    }
    // The booking page is the end of the road, and so is Work with us: each
    // has its form on it, and a simulated visitor never types into one.
    return false;
  }
}

/* -------------------------------------------------------------- personas */

const FLOWS = {
  async bounce(v) {
    await v.land(v.pick(["/", "/", "/", "/work", "/services", "/about"]));
    await v.pause(1500, 5000);
    if (v.chance(0.6)) await v.read(v.r(0.1, 0.45));
    if (v.chance(0.4)) await v.wander(v.int(2, 4));
  },
  async doors(v) {
    await v.land("/");
    await v.home();
    if (!(await v.onward())) return;
    await v.browse();
    if (v.chance(0.55) && (await v.onward())) await v.browse();
    if (v.chance(0.3)) {
      await v.go(v.weighted([["work", 4], ["services", 2], ["call", 3], ["about", 1]]));
      await v.browse();
    }
  },
  async films(v) {
    await v.land(v.chance(0.8) ? "/work" : "/");
    if (v.path() === "/") {
      await v.home();
      await v.click(v.chance(0.5) ? '[data-track="door-work"]' : '[data-track="hero-see-work"]');
    }
    await v.browse();
    for (let i = 0, n = v.int(1, 3); i < n; i++) {
      if (!(await v.onward())) break;
      await v.browse();
    }
    if (v.chance(0.25)) {
      await v.go("call");
      await v.browse();
    }
  },
  async services(v) {
    await v.land(v.chance(0.75) ? "/services" : "/");
    if (v.path() === "/") {
      await v.home();
      await v.click('[data-track="door-services"]');
    }
    await v.browse();
    if (await v.onward()) {
      await v.browse();
      if (v.chance(0.5) && (await v.onward())) await v.browse();
    }
  },
  async about(v) {
    await v.land("/about");
    await v.browse();
    if (v.chance(0.7) && (await v.onward())) {
      await v.browse();
      if (v.chance(0.4) && (await v.onward())) await v.browse();
    }
  },
  async menu(v) {
    await v.land(v.pick(["/", "/", "/work", "/services", "/about"]));
    await v.pause(800, 2500);
    for (let i = 0, n = v.chance(0.45) ? 2 : 1; i < n; i++) {
      const key = v.weighted([["work", 34], ["services", 24], ["about", 16], ["call", 17], ["apply", 5], ["careers", 4]]);
      if (!(await v.viaMenu(key))) break;
      await v.browse();
    }
  },
  async enquiry(v) {
    // one in five arrives on the landing page, which has a form of its own
    await v.land(v.pick(["/", "/", "/work", "/about", "/apply"]));
    await v.browse();
    if (v.path() === "/apply") return;
    if (v.path() === "/") await v.click(v.pick(['[data-track="call-hero"]', '[data-track="call-bar"]', '[data-track="call-closing"]', '[data-track="door-call"]']));
    else await v.go("call");
    if (v.path() === "/book-a-call") await v.browse();
  },
  async returning(v) {
    await v.land(v.pick(["/services", "/work", "/"]));
    await v.browse();
    if (await v.onward()) await v.browse();
    if (v.chance(0.5) && v.path() !== "/book-a-call") {
      await v.go("call");
      await v.browse();
    }
  },
};

/* --------------------------------------------------------------- run it */

const visitors = []; // visitor ids seen, for the returning ones

async function runVisit(browser, p) {
  const mobile = p.device === "mobile";
  const ctx = await browser.newContext({
    viewport: p.viewport,
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: 1,
    locale: "en-GB",
  });
  const vid = p.returning && visitors.length ? visitors[Math.floor(seeded(SEED + p.i)() * visitors.length)] : null;
  await ctx.addInitScript(
    ({ sim, vid }) => {
      try {
        localStorage.removeItem("tn-optout");
        localStorage.setItem("tn-sim", JSON.stringify(sim));
        if (vid) localStorage.setItem("tn-vid", vid);
      } catch {
        /* about:blank has no storage */
      }
    },
    { sim: { persona: p.persona, daysAgo: p.daysAgo }, vid }
  );
  await ctx.route("**/*", guard);
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  const v = new Visit(page, p, PACE);
  const t0 = Date.now();
  let error = null;
  let timer;
  const limit = new Promise((_, no) => {
    timer = setTimeout(() => no(new Error("took too long")), 150000);
  });
  try {
    await Promise.race([FLOWS[p.persona](v), limit]);
  } catch (e) {
    error = String(e?.message ?? e).split("\n")[0].slice(0, 120);
  } finally {
    clearTimeout(timer);
  }
  try {
    const mine = await page.evaluate(() => localStorage.getItem("tn-vid"));
    if (mine && !visitors.includes(mine)) visitors.push(mine);
  } catch {
    /* the page had gone */
  }
  // Leaving: the tracker sends what it holds as the page goes.
  await page.goto("about:blank", { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(600);
  await ctx.close().catch(() => {});
  return { paths: v.paths, secs: Math.round((Date.now() - t0) / 1000), error };
}

async function lines() {
  try {
    return (await fs.readFile(STORE, "utf8")).split("\n").filter(Boolean).length;
  } catch {
    return 0;
  }
}

const res = await fetch(BASE, { signal: AbortSignal.timeout(90000) }).catch(() => null);
if (!res?.ok) {
  console.error(`simulate: nothing answered at ${BASE.origin}. Start the site first (npm run dev).`);
  process.exit(1);
}

// A local server builds each page the first time it is asked for: ask for
// them all now, so no visit waits on that.
const sitemap = await fetch(new URL("/sitemap.xml", BASE), { signal: AbortSignal.timeout(90000) })
  .then((r) => r.text())
  .catch(() => "");
const warm = new Set(["/", "/work", "/services", "/about", "/book-a-call", "/apply", "/apply/enquiry", "/apply/referral", "/careers"]);
for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  try {
    const p = new URL(m[1]).pathname;
    if (p.startsWith("/film/") || p.startsWith("/services/")) warm.add(p);
  } catch {
    /* not an address */
  }
}
process.stdout.write(`simulate: warming ${warm.size} pages`);
for (const p of warm) {
  await fetch(new URL(p, BASE), { signal: AbortSignal.timeout(120000) }).catch(() => {});
  process.stdout.write(".");
}
process.stdout.write("\n");

const { chromium } = loadPlaywright();
const browser = await chromium.launch({ headless: !flag("headed") });
const before = await lines();
const queue = [...plan];
let done = 0;
let failed = 0;
console.log(`simulate: ${VISITS} visits, ${PARALLEL} at a time, against ${BASE.origin} (seed ${SEED})`);

async function worker() {
  while (queue.length) {
    const p = queue.shift();
    const r = await runVisit(browser, p).catch((e) => ({ paths: [], secs: 0, error: String(e?.message ?? e).split("\n")[0] }));
    done++;
    if (r.error) failed++;
    const head = `#${String(p.i).padStart(3)} ${p.persona.padEnd(9)} ${p.device.padEnd(7)} ${p.source.padEnd(9)} ${String(p.daysAgo).padStart(2)}d ago`;
    console.log(`${head}  ${r.paths.join(" > ") || "(nothing)"}  ${r.secs}s${r.error ? "  [" + r.error + "]" : ""}`);
  }
}

let stopping = false;
process.on("SIGINT", async () => {
  if (stopping) process.exit(1);
  stopping = true;
  queue.length = 0;
  console.log("\nsimulate: stopping after the visits in progress...");
});

await Promise.all(Array.from({ length: PARALLEL }, worker));
await browser.close();
const added = (await lines()) - before;
console.log(`simulate: ${done} visits, ${failed} cut short; ${added} events stored. See ${new URL("/insights?visits=sim", BASE).href}`);
