/** Number and time formats for the insights pages. */

export const fmtInt = (n: number) => Math.round(n).toLocaleString("en-GB");

/** In full under 10,000; compact above (12.9K, 1.2M). */
export function fmtCompact(n: number) {
  if (Math.abs(n) < 10000) return fmtInt(n);
  if (Math.abs(n) < 1e6) return (n / 1000).toFixed(n < 1e5 ? 1 : 0).replace(/\.0$/, "") + "K";
  return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
}

export const fmtPct = (r: number, digits = 0) => (r * 100).toFixed(digits) + "%";

export function fmtDur(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return s + "s";
  const m = Math.floor(s / 60);
  if (m < 60) return m + "m " + String(s % 60).padStart(2, "0") + "s";
  return Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m";
}

/** "7 Dec" from "2026-12-07", read as a local date. */
export const fmtDay = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** "3 min ago", "yesterday 14:05", "2 Dec 09:12". */
export function fmtWhen(ts: number, now: number) {
  const d = now - ts;
  if (d < 60000) return "just now";
  if (d < 3600000) return Math.floor(d / 60000) + " min ago";
  const date = new Date(ts);
  const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  if (ts >= today.getTime()) return "today " + time;
  if (ts >= today.getTime() - 86400000) return "yesterday " + time;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " " + time;
}

/** A change against the previous span, signed: "+12%", "−8%", or null with nothing to compare. */
export function change(now: number, before: number | undefined | null) {
  if (before == null || before === 0) return null;
  const r = (now - before) / before;
  return { r, text: (r >= 0 ? "+" : "−") + Math.abs(Math.round(r * 100)) + "%" };
}
