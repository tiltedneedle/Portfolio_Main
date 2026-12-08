/**
 * The tracker's events, as the browser sends them and the store keeps them.
 *
 * Anonymous by construction: a visitor is a random id kept in the browser
 * (localStorage), a session a random id kept for the tab (sessionStorage,
 * ended by 30 minutes of quiet). No IP address, no user agent string, no
 * form contents, no text typed anywhere is ever sent. Positions are numbers;
 * a click names the control by its data-track label, or its tag and a few
 * words of its visible text.
 */

/** [ms since the page view began, clientX, clientY] */
export type Point = [number, number, number];
/** [ms since the page view began, scrollY] */
export type ScrollPoint = [number, number];

export type ViewEvent = {
  t: "view";
  pv: number;
  path: string;
  nav: "load" | "push" | "pop";
  vw: number;
  vh: number;
  dh: number;
  /** first view of a session only: where it came from (host only) and its campaign tags */
  ref?: string;
  utm?: { source?: string; medium?: string; campaign?: string };
  ts: number;
};

export type ClickEvent = {
  t: "click";
  pv: number;
  path: string;
  /** page-relative: x / viewport width, y / document height */
  x: number;
  y: number;
  /** viewport position, for replay */
  cx: number;
  cy: number;
  tm: number;
  target: string;
  href?: string;
  ts: number;
};

export type HoverEvent = { t: "hover"; pv: number; path: string; target: string; ms: number; ts: number };
export type SectionEvent = { t: "section"; pv: number; path: string; id: string; tm: number; ts: number };
export type LeaveEvent = { t: "leave"; pv: number; path: string; ms: number; depth: number; dh: number; ts: number };
export type TrailEvent = { t: "trail"; pv: number; path: string; m: Point[]; s: ScrollPoint[]; ts: number };
export type CustomEvent = { t: "event"; pv: number; path: string; name: string; ts: number };

export type TrackEvent = ViewEvent | ClickEvent | HoverEvent | SectionEvent | LeaveEvent | TrailEvent | CustomEvent;

export type Batch = {
  v: 1;
  sid: string;
  vid: string;
  dev: "mobile" | "desktop";
  /** set only by the visit simulator (scripts/simulate-visits.mjs) */
  sim?: { persona: string; daysAgo: number };
  events: TrackEvent[];
};

/** One stored line: the event, who it belongs to, and when the server got it. */
export type Stored = TrackEvent & {
  sid: string;
  vid: string;
  dev: "mobile" | "desktop";
  br?: string;
  sim?: string;
  at: number;
};
