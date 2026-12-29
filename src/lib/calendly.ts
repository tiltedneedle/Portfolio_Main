import type { VisitSource } from "@/lib/source";

/**
 * The studio's booking calendar. The booking page embeds it and the Work with
 * us form opens it, so a new calendar is one change, here (and, for another
 * company's calendar, components/tn/call/Calendar, which speaks to this one).
 */
export const CALENDLY = "https://calendly.com/editor-novasma/30min";

/**
 * The booking page with what a visitor already typed filled in. `name`,
 * `email` and `a1` are Calendly's names for its own fields; a1 is the event's
 * one question ("Please share anything that will help prepare for our
 * meeting."), so the answer reaches the studio with the booking.
 */
export function bookingUrl({ name, email, answer }: { name: string; email: string; answer: string }): string {
  const fields = new URLSearchParams({ name, email });
  if (answer) fields.set("a1", answer);
  return CALENDLY + "?" + fields;
}

/* ------------------------------------------------- the calendar in a page */

/** Its colours come from its address, so it sits in the room and not in a white window. */
const EMBED = CALENDLY + "?hide_event_type_details=1&hide_gdpr_banner=1&background_color=141416&text_color=f2efe9&primary_color=e2422b";

const SCRIPT = "https://assets.calendly.com/assets/external/widget.js";
const ORIGIN = "https://calendly.com";

type Widget = {
  initInlineWidget(options: {
    url: string;
    parentElement: HTMLElement;
    prefill?: { name?: string; email?: string; customAnswers?: { a1?: string } };
    utm?: Record<string, string | undefined>;
  }): void;
};

declare global {
  interface Window {
    Calendly?: Widget;
  }
}

/** Fetches the calendar's script once. Rejects if it is blocked, and can be tried again. */
export function loadCalendar(): Promise<Widget> {
  if (window.Calendly) return Promise.resolve(window.Calendly);
  return new Promise((resolve, reject) => {
    const old = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
    const s = old ?? document.createElement("script");
    s.addEventListener("load", () => (window.Calendly ? resolve(window.Calendly) : reject(new Error("The calendar did not start"))));
    s.addEventListener("error", () => {
      s.remove();
      reject(new Error("The calendar was blocked"));
    });
    if (!old) {
      s.src = SCRIPT;
      s.async = true;
      document.head.append(s);
    }
  });
}

export function mountCalendar(widget: Widget, into: HTMLElement, who: { name: string; email: string; answer: string }, source: VisitSource | null) {
  into.replaceChildren();
  widget.initInlineWidget({
    url: EMBED,
    parentElement: into,
    prefill: { name: who.name, email: who.email, customAnswers: { a1: who.answer } },
    utm: {
      utmSource: source?.utm_source ?? source?.from,
      utmMedium: source?.utm_medium,
      utmCampaign: source?.utm_campaign,
      utmContent: source?.utm_content,
      utmTerm: source?.utm_term,
    },
  });
}

/** What the calendar says of itself: it is up, it needs this much room, a time was booked. */
export type CalendarNews = { type: "shown" } | { type: "height"; px: number } | { type: "booked" };

/** Reads one window message; null for anything that is not the calendar's. */
export function calendarNews(event: MessageEvent): CalendarNews | null {
  if (event.origin !== ORIGIN) return null;
  const data = event.data as { event?: unknown; payload?: { height?: unknown } } | null;
  switch (data?.event) {
    case "calendly.event_type_viewed":
    case "calendly.profile_page_viewed":
      return { type: "shown" };
    case "calendly.page_height": {
      const px = parseInt(String(data.payload?.height), 10);
      return px >= 400 && px <= 2000 ? { type: "height", px } : null;
    }
    case "calendly.event_scheduled":
      return { type: "booked" };
    default:
      return null;
  }
}
