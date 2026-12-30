/**
 * The wipe. A page change on this site is a sheet drawn up over the page,
 * carrying the name of where you are going, then drawn off the top onto the
 * new page.
 *
 * `beginCut` raises the sheet (data-wipe="in" on <html>, styled in
 * globals.css), and only when it has covered the page is the route changed:
 * the routes are usually ready before the click, and changed at once the new
 * page was seen first and the sheet then drawn over that. CutOverlay calls
 * `endCut` once the new pathname has committed, and after a short hold the
 * sheet is drawn off. A safety timer draws it off regardless, so a failed
 * navigation can never leave the site under the sheet. Past a moment of
 * waiting the sheet says LOADING (globals.css, .cut-cue).
 *
 * data-wipe goes "in", "out", then "off"; a visit's first page has none, and
 * its parts come in one after another. Under a sheet they do not wait.
 */

export const WIPE_MS = 440; // matches --dur-wipe
export const HOLD_MS = 100;
export const SAFETY_MS = 4500;

let startedAt = 0;
let goTimer: ReturnType<typeof setTimeout> | undefined;
let safety: ReturnType<typeof setTimeout> | undefined;
let outTimer: ReturnType<typeof setTimeout> | undefined;
let restTimer: ReturnType<typeof setTimeout> | undefined;

const root = () => document.documentElement;

/** The name the sheet carries for a path. */
export function wipeLabel(path: string) {
  const p = path.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  if (p === "/") return "Tilted Needle";
  if (p.startsWith("/work") || p.startsWith("/film")) return "Work";
  if (p.startsWith("/results")) return "Results";
  if (p.startsWith("/services")) return "Services";
  if (p.startsWith("/about")) return "About";
  if (p.startsWith("/book-a-call")) return "Book a call";
  if (p.startsWith("/education")) return "Education";
  if (p.startsWith("/apply")) return "Work with us";
  if (p.startsWith("/careers")) return "Careers";
  if (p.startsWith("/privacy")) return "Privacy";
  if (p.startsWith("/terms")) return "Terms";
  if (p.startsWith("/insights")) return "Insights";
  return "Tilted Needle";
}

/** Raises the sheet with `label` on it, and calls `go` when the page is covered. */
export function beginCut(label: string, go: () => void) {
  clearTimeout(goTimer);
  clearTimeout(outTimer);
  clearTimeout(restTimer);
  const el = document.querySelector<HTMLElement>("[data-cut-label]");
  if (el) el.textContent = label;
  startedAt = performance.now();
  root().setAttribute("data-wipe", "in");
  goTimer = setTimeout(go, WIPE_MS);
  clearTimeout(safety);
  safety = setTimeout(endCut, SAFETY_MS);
}

/** Draws the sheet off. A page that arrived some other way first (Back, say) calls off the one still to come. */
export function endCut() {
  clearTimeout(goTimer);
  clearTimeout(safety);
  if (root().getAttribute("data-wipe") !== "in") return;
  const wait = Math.max(0, startedAt + WIPE_MS + HOLD_MS - performance.now());
  clearTimeout(outTimer);
  outTimer = setTimeout(() => {
    root().setAttribute("data-wipe", "out");
    restTimer = setTimeout(() => root().setAttribute("data-wipe", "off"), WIPE_MS + 60);
  }, wait);
}

export function isCutting() {
  return typeof document !== "undefined" && root().getAttribute("data-wipe") === "in";
}
