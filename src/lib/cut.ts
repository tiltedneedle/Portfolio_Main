/**
 * The wipe. A page change on this site is a sheet drawn up over the page,
 * carrying the name of where you are going, then drawn off the top onto the
 * new page.
 *
 * `beginCut` raises the sheet (data-wipe="in" on <html>, styled in
 * globals.css). CutOverlay calls `endCut` once the new pathname has
 * committed; the sheet is drawn off only after it has finished covering, and
 * after a short hold, so the move always reads whole, however fast the route
 * was. A safety timer draws it off regardless, so a failed navigation can
 * never leave the site under the sheet. Past a moment of waiting the sheet says
 * LOADING (globals.css, .cut-cue).
 */

export const WIPE_MS = 560; // matches --dur-wipe
export const HOLD_MS = 120;
export const SAFETY_MS = 4500;

let startedAt = 0;
let safety: ReturnType<typeof setTimeout> | undefined;
let outTimer: ReturnType<typeof setTimeout> | undefined;
let restTimer: ReturnType<typeof setTimeout> | undefined;

const root = () => document.documentElement;

/** The name the sheet carries for a path. */
export function wipeLabel(path: string) {
  const p = path.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  if (p === "/") return "Tilted Needle";
  if (p.startsWith("/work") || p.startsWith("/film")) return "Our work";
  if (p.startsWith("/services")) return "Our services";
  if (p.startsWith("/case-studies")) return "Case studies";
  if (p.startsWith("/apply")) return "Work with us";
  if (p.startsWith("/book-demo")) return "Book a demo";
  if (p.startsWith("/careers")) return "Careers";
  if (p.startsWith("/privacy")) return "Privacy";
  if (p.startsWith("/terms")) return "Terms";
  if (p.startsWith("/insights")) return "Insights";
  return "Tilted Needle";
}

export function beginCut(label?: string) {
  if (typeof document === "undefined") return;
  clearTimeout(outTimer);
  clearTimeout(restTimer);
  const el = document.querySelector<HTMLElement>("[data-cut-label]");
  if (el) el.textContent = label ?? "";
  startedAt = performance.now();
  root().setAttribute("data-wipe", "in");
  document.body.classList.add("is-cutting");
  clearTimeout(safety);
  safety = setTimeout(endCut, SAFETY_MS);
}

export function endCut() {
  if (typeof document === "undefined") return;
  clearTimeout(safety);
  if (root().getAttribute("data-wipe") !== "in") return;
  const wait = Math.max(0, startedAt + WIPE_MS + HOLD_MS - performance.now());
  clearTimeout(outTimer);
  outTimer = setTimeout(() => {
    root().setAttribute("data-wipe", "out");
    document.body.classList.remove("is-cutting");
    restTimer = setTimeout(() => root().removeAttribute("data-wipe"), WIPE_MS + 60);
  }, wait);
}

export function isCutting() {
  return typeof document !== "undefined" && root().getAttribute("data-wipe") === "in";
}
