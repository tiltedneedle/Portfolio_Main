"use client";

import { useEffect, useState } from "react";

/**
 * The two studio clocks. Filled by effects, so the server never guesses a
 * time and the client never has to correct one.
 */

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
        <span key={z.code} className={"inline-block whitespace-nowrap" + (i ? "" : " mr-4")}>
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
