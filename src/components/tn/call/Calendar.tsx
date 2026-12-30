"use client";

import { useEffect, useRef, useState } from "react";
import { bookingUrl, calendarNews, loadCalendar, mountCalendar } from "@/lib/calendly";
import { visitSource } from "@/lib/source";
import { EMAIL } from "@/lib/tn";

/** How long the calendar gets before the page offers another way in. */
const PATIENCE_MS = 12000;

export type Booking = { name: string; email: string; answer: string };

/**
 * The studio's calendar, with the visitor's name, email and answers already
 * in it. If it is slow or blocked, the page says so and gives two other ways:
 * the same calendar in a tab of its own, and an email with the answers in it.
 * `onBooked` is called only when the calendar itself says a time is booked.
 */
export function Calendar({ who, onBooked }: { who: Booking; onBooked: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"waiting" | "shown" | "late">("waiting");
  const [height, setHeight] = useState(720);
  const booked = useRef(onBooked);
  useEffect(() => {
    booked.current = onBooked;
  }, [onBooked]);

  useEffect(() => {
    let gone = false;
    const onMessage = (event: MessageEvent) => {
      const news = calendarNews(event);
      if (!news) return;
      if (news.type === "shown") setState("shown");
      if (news.type === "height") setHeight(news.px);
      if (news.type === "booked") booked.current();
    };
    window.addEventListener("message", onMessage);
    loadCalendar()
      .then((widget) => {
        if (!gone && box.current) mountCalendar(widget, box.current, who, visitSource());
      })
      .catch(() => !gone && setState("late"));
    const bail = setTimeout(() => setState((s) => (s === "waiting" ? "late" : s)), PATIENCE_MS);
    return () => {
      gone = true;
      window.removeEventListener("message", onMessage);
      clearTimeout(bail);
    };
  }, [who]);

  const letter = `mailto:${EMAIL}?subject=${encodeURIComponent("A strategy call")}&body=${encodeURIComponent([`Name: ${who.name}`, `Email: ${who.email}`, who.answer].join("\n"))}`;

  return (
    <div className="relative overflow-hidden rounded-[14px] bg-[color:var(--stage-2)] shadow-[0_0_0_1px_var(--rule)]">
      <div ref={box} style={{ height, minWidth: "min(320px, 100%)" }} />
      {state !== "shown" && (
        <div className="absolute inset-0 grid place-items-center bg-[color:var(--stage-2)] p-7" role="status">
          {state === "waiting" ? (
            <span className="flex flex-col items-center gap-4">
              <span className="skeleton h-2 w-40 rounded-full" />
              <span className="mono">Opening the calendar</span>
            </span>
          ) : (
            <div className="max-w-[38ch] text-center">
              <p className="text-[20px] font-medium leading-[1.35] text-[color:var(--ink)]">The calendar has not opened here.</p>
              <p className="mt-3 text-[16px] leading-[1.55] text-[color:var(--ink-soft)]">Open it in a tab of its own, with your answers already in it, or send them to us and we will find a time.</p>
              <div className="mt-7 flex flex-col items-center gap-5">
                <a href={bookingUrl(who)} target="_blank" rel="noopener noreferrer" data-track="calendar-own-tab" className="pill pill-solid px-6 py-4">
                  Open the calendar <span aria-hidden="true">&#8599;</span>
                </a>
                <a href={letter} data-track="calendar-email" className="slate-link text-[12.5px]">
                  Email us instead
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
