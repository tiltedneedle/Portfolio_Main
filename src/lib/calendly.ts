/**
 * The studio's booking page: a free 30-minute call. Book a demo embeds it
 * and the Work with us form opens it, so a new calendar is one change, here.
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
