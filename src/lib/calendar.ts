import type { VisitSource } from "@/lib/source";

/**
 * The studio's booking calendar: the booking page shows it and the Work with
 * us form opens it. To move to another one, change this address. A Calendly
 * link and a GoHighLevel one are both understood.
 */
export const CALENDAR = process.env.NEXT_PUBLIC_CALENDAR || "https://calendly.com/editor-novasma/30min";

const at = new URL(CALENDAR);
const calendly = at.host === "calendly.com";

/** Where the calendar comes from, for the booking page to connect to early. */
export const CALENDAR_HOSTS = calendly ? ["https://assets.calendly.com", at.origin] : [at.origin];

/**
 * Whether the answers travel inside the booking. Calendly's event asks one
 * question, and they go in there. GoHighLevel's asks for a name, an email and
 * a phone, and gets the answers with the enquiry instead (lib/ghl).
 */
export const CARRIES_ANSWERS = calendly;

export type Visitor = {
  name: string;
  email: string;
  /** In the international form (lib/phone), when they gave one. */
  phone?: string;
  /** Their answers, a line each. */
  answer: string;
};

/** The calendar's own page, with what a visitor already typed filled in. */
export function bookingUrl({ name, email, phone, answer }: Visitor): string {
  // Each calendar's own names for its fields. `a1` is the one question of the
  // Calendly event ("Please share anything that will help prepare for our
  // meeting.").
  const [first, ...rest] = name.split(/\s+/);
  const fields = calendly
    ? { name, email, a1: answer }
    : { full_name: name, first_name: first, last_name: rest.join(" "), email, phone };
  const url = new URL(CALENDAR);
  for (const [field, value] of Object.entries(fields)) if (value) url.searchParams.set(field, value);
  return url.href;
}

/* ------------------------------------------------- the calendar in a page */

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

/** Calendly takes its colours from its address, so it sits in the room and not in a white window. */
const CALENDLY_LOOK = "?hide_event_type_details=1&hide_gdpr_banner=1&background_color=141416&text_color=f2efe9&primary_color=e2422b";
const CALENDLY_SCRIPT = "https://assets.calendly.com/assets/external/widget.js";

/** Fetches Calendly's script once. Rejects if it is blocked, and can be tried again. */
function calendlyWidget(): Promise<Widget> {
  if (window.Calendly) return Promise.resolve(window.Calendly);
  return new Promise((resolve, reject) => {
    const old = document.querySelector<HTMLScriptElement>(`script[src="${CALENDLY_SCRIPT}"]`);
    const s = old ?? document.createElement("script");
    s.addEventListener("load", () => (window.Calendly ? resolve(window.Calendly) : reject(new Error("The calendar did not start"))));
    s.addEventListener("error", () => {
      s.remove();
      reject(new Error("The calendar was blocked"));
    });
    if (!old) {
      s.src = CALENDLY_SCRIPT;
      s.async = true;
      document.head.append(s);
    }
  });
}

type Mount = (into: HTMLElement, who: Visitor, source: VisitSource | null) => void;

/** Gets ready whatever the calendar needs, and gives back the way to put it in a page. */
export async function loadCalendar(): Promise<Mount> {
  if (calendly) {
    const widget = await calendlyWidget();
    return (into, who, source) => {
      into.replaceChildren();
      widget.initInlineWidget({
        url: CALENDAR + CALENDLY_LOOK,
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
    };
  }
  // GoHighLevel's is a page in a frame and nothing more. Its own embed script
  // is left out: it resizes every frame on the page, films included, and
  // keeps the visitor's details in their browser.
  return (into, who) => {
    const frame = document.createElement("iframe");
    frame.title = "Choose a time";
    frame.src = bookingUrl(who);
    frame.style.cssText = "display:block;width:100%;height:100%;border:0";
    into.replaceChildren(frame);
  };
}

/** What the calendar says of itself: it is up, it needs this much room, a time was booked. */
export type CalendarNews = { shown?: boolean; height?: number; booked?: boolean };

/** A height worth taking: neither a sliver nor a runaway. */
const tall = (value: unknown) => {
  const px = parseInt(String(value), 10);
  return px >= 400 && px <= 2400 ? px : undefined;
};

/**
 * Reads one window message; null for anything that is not from the calendar in
 * `box`. It is known by its frame and not by its address, which may lead on to
 * another.
 */
export function calendarNews(event: MessageEvent, box: HTMLElement | null): CalendarNews | null {
  if (!event.source || event.source !== box?.querySelector("iframe")?.contentWindow) return null;
  if (calendly) {
    const data = event.data as { event?: unknown; payload?: { height?: unknown } } | null;
    switch (data?.event) {
      case "calendly.event_type_viewed":
      case "calendly.profile_page_viewed":
        return { shown: true };
      case "calendly.page_height":
        return { height: tall(data.payload?.height) };
      case "calendly.event_scheduled":
        return { booked: true };
      default:
        return null;
    }
  }
  // GoHighLevel sends lists, the message's name first. It tells its height
  // once it has drawn itself, and again whenever that changes.
  const [name, detail] = Array.isArray(event.data) ? (event.data as [unknown, { height?: unknown }?]) : [];
  if (name === "highlevel.setHeight") return { shown: true, height: tall(detail?.height) };
  if (name === "msgsndr-booking-complete") return { booked: true };
  return null;
}
