"use client";

import { useEffect, useRef, useState } from "react";
import { timecode } from "@/lib/films";

/**
 * Small live instruments used around the room: a running timecode and the
 * two studio clocks. Both are filled by effects so the server never guesses
 * a time and the client never has to correct one.
 */

// Runs only while it is on screen: it used to run for as long as the page
// was open, scrolled away or not. It reads 25 frames a second, so the text
// is written when it changes, not on every one of the screen's 60.
export function RunningTimecode({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let raf = 0;
    let shown = "";
    const tick = () => {
      const now = timecode((performance.now() - start) / 1000);
      if (now !== shown) el.textContent = shown = now;
      raf = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) raf = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <span ref={ref} className={"tc " + className}>
      00:00:00:00
    </span>
  );
}

// London and Dubai worked out by hand, not with Intl.DateTimeFormat: the
// first Intl formatter a page creates loads ICU's time-zone data, about
// 400ms of main thread on a slow phone, during hydration (and these clocks
// are not even shown on phones). Dubai keeps UTC+4 all year; the UK moves
// to UTC+1 at 01:00 UTC on the last Sunday of March and back on the last
// Sunday of October. Checked against Intl at every quarter hour, 2024-2030.
const pad = (n: number) => (n < 10 ? "0" : "") + n;

function lastSundayUTC(year: number, month: number) {
  const d = new Date(Date.UTC(year, month + 1, 0, 1)); // the month's last day, 01:00 UTC
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return d.getTime();
}

function londonOffset(now: Date) {
  const y = now.getUTCFullYear();
  const t = now.getTime();
  return t >= lastSundayUTC(y, 2) && t < lastSundayUTC(y, 9) ? 1 : 0;
}

function clock(now: Date, offsetHours: number) {
  const d = new Date(now.getTime() + offsetHours * 3600000);
  return pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes());
}

const ZONES = [
  { code: "LDN", offset: londonOffset },
  { code: "DXB", offset: () => 4 },
];

export function StudioClocks({ className = "" }: { className?: string }) {
  const [times, setTimes] = useState<string[]>(ZONES.map(() => "--:--"));
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimes(ZONES.map((z) => clock(now, z.offset(now))));
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={"mono " + className}>
      {ZONES.map((z, i) => (
        <span key={z.code} className={i > 0 ? "ml-4" : ""}>
          {z.code} <span className="tc text-[color:var(--ink-soft)]">{times[i]}</span>
        </span>
      ))}
    </span>
  );
}

const CITIES = [
  { city: "London", offset: londonOffset },
  { city: "Dubai", offset: () => 4 },
];

/**
 * The two studios as the Work with us landing page draws them: a small dial
 * whose hands show the hour, then the city and its time (styled by .wwu-* in
 * globals.css). Filled by an effect, like StudioClocks.
 */
export function CityClocks({ className = "" }: { className?: string }) {
  const [times, setTimes] = useState<(string | null)[]>(CITIES.map(() => null));
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimes(CITIES.map((c) => clock(now, c.offset(now))));
    };
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <div role="group" aria-label="Local studio times" className={"wwu-zones " + className}>
      {CITIES.map((c, i) => {
        const time = times[i];
        const [hour, minute] = time ? time.split(":").map(Number) : [0, 0];
        const hands = time
          ? ({ "--min": minute * 6 + "deg", "--hour": (hour % 12) * 30 + minute / 2 + "deg" } as React.CSSProperties)
          : undefined;
        return (
          <span key={c.city} className="wwu-city">
            <span className="wwu-clock" aria-hidden="true" style={hands} />
            {c.city} <time dateTime={time ?? undefined}>{time ?? "--:--"}</time>
          </span>
        );
      })}
    </div>
  );
}
