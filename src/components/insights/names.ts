/**
 * Readable names for what the tracker records: a click's target is a
 * data-track label ("door-work"), or a tag and a few words of its text
 * ("a:Privacy"). The insights pages show these names, never the raw labels.
 */

const KNOWN: Record<string, string> = {
  logo: "Logo",
  "menu-open": "Menu button",
  "menu-close": "Menu · close",
  "menu-logo": "Menu · logo",
  "menu-email": "Menu · email",
  "menu-call": "Menu · Book a call",
  "menu-apply": "Menu · Work with us",
  "footer-logo": "Footer · logo",
  "footer-email": "Footer · email",
  "footer-call": "Footer · Book a call",
  "footer-apply": "Footer · Work with us",

  // The site's one main button, by where it was pressed.
  "call-bar": "Book a call · top bar",
  "call-hero": "Book a strategy call · top of the home page",
  "call-selected-work": "Book a strategy call · after the selected work",
  "call-testimonials": "Book a strategy call · after the testimonials",
  "call-questions": "Book a strategy call · beside the questions",
  "call-closing": "Book a strategy call · end of the page",
  "call-story": "Book a strategy call · case study",
  "call-results-top": "Book a strategy call · top of Results",
  "call-results": "Book a strategy call · after the results",
  "call-service": "Book a strategy call · service page",
  "call-404": "Book a strategy call · page not found",

  // The booking page. "calendar-own-tab" and "call-email" are the ways
  // round a calendar that will not load.
  "call-form-next": "Booking form · Continue",
  "call-form-back": "Booking form · back",
  "call-form-change": "Booking form · change an answer",
  "call-form-calendar": "Booking form · on to the calendar",
  "call-email": "Booking page · email instead",
  "calendar-own-tab": "Calendar · open in its own tab",
  "calendar-email": "Calendar · email instead",

  "hero-see-work": "Home · See the work",
  "film-row": "Home · play a film in the row",
  "selected-name": "Home · a case study's name",
  "selected-story": "Home · a case study's button",
  "selected-clip": "Home · play a case study's film",
  "selected-all-work": "Home · all the work",
  "before-after-results": "Home · on to Results",
  "before-after-story": "Home · from before and after to the case study",
  "before-after-source": "Home · the account before and after is about",
  "what-we-do-services": "Home · on to Services",
  "people-about": "Home · on to About",
  "people-clip": "The people · play a film",
  "words-play": "Testimonial · play",
  "words-story": "Testimonial · read the case study",
  "questions-email": "Questions · email",
  "example-strategy": "Example · strategy",
  "example-distribution": "Example · distribution",
  "example-distribution-place": "Example · one film on each platform",

  "player-close": "Player · close",
  "player-next": "Player · next film",
  "player-back": "Player · film before",
  "player-up-next": "Player · the next film's picture",
  "player-story": "Player · Read the story",

  "work-to-library": "Work · down to the library",
  "library-filter": "Library · filter",
  "library-shape": "Library · vertical or landscape",
  "library-post": "Library · a post",
  "library-more": "Library · show more",
  "story-open": "Work · a case study",
  "story-clip": "Case study · play a film",
  "story-frame": "Case study · play a film from its frame",
  "services-who-clip": "Services · play the film beside who it is for",
  "story-feature": "Case study · play the feature film",
  "story-library": "Case study · more of their films",
  "story-source": "Case study · where a figure comes from",
  "story-before-after-source": "Case study · the account before and after is about",
  "story-results-all": "Case study · on to Results",
  "story-back": "Case study · back to Work",
  "story-all-work": "Case study · all the work",
  "story-next": "Case study · next",

  "results-story": "Results · read the case study",
  "results-source": "Results · the account itself",

  "services-library": "Services · to the library",
  "services-strategy-clip": "Services · play a film",
  "services-production-clip": "Services · play a film from the set",
  "service-clip": "Service · play a film",
  "services-paid": "Services · Paid advertising",
  "services-influencer": "Services · Influencer marketing",
  "service-next": "Service · next",
  "service-back": "Service · back to Services",
  "service-how-we-work": "Service · how we work",

  "about-careers": "About · careers",
  "education-ask": "Education · ask about it",
  "education-ask-end": "Education · ask about it (end)",
  "education-agency": "Education · have us do it instead",
  "careers-clip": "Careers · play a film",
  "careers-roles": "Careers · open roles",
  "careers-apply": "Careers · send your reel",

  "apply-book": "Work with us · Book a consultation",
  "apply-email": "Work with us · email",
  "apply-enquiry-back": "Enquiry form · back",
  "apply-referral-back": "Referral form · back",
  page: "The page itself",
};

const TAG: Record<string, string> = {
  a: "Link",
  button: "Button",
  input: "Field",
  select: "Field",
  textarea: "Field",
  summary: "Toggle",
  label: "Label",
};

const words = (slug: string) => {
  const s = slug.replace(/-/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const PREFIX: Array<[string, string]> = [
  ["door-", "Home · moving door · "],
  ["bar-", "Top bar · "],
  ["menu-social-", "Menu · "],
  ["menu-", "Menu · "],
  ["footer-social-", "Footer · "],
  ["footer-", "Footer · "],
  ["services-jump-", "Services · down to "],
  ["services-", "Services · "],
  ["service-", "Service · "],
  ["question-", "Question · "],
  ["story-", "Case study · "],
];

export function nameTarget(t: string) {
  if (KNOWN[t]) return KNOWN[t];
  const colon = t.indexOf(":");
  if (colon > 0) {
    const tag = t.slice(0, colon);
    const rest = t.slice(colon + 1);
    if (tag === "input" || tag === "select" || tag === "textarea") return "Field · " + rest;
    return (TAG[tag] ?? words(tag)) + " “" + rest + "”";
  }
  for (const [p, label] of PREFIX) if (t.startsWith(p)) return label + words(t.slice(p.length));
  if (/^[a-z]+$/.test(t)) return "A " + t + " element";
  return words(t);
}

/** A named moment ("enquiry-sent") in words. */
export function nameEvent(e: string) {
  const map: Record<string, string> = {
    "call-form-started": "Started the booking form",
    "call-form-about-you": "Said who they are",
    "call-form-finished": "Finished the booking form",
    "call-form-sent": "Their answers reached the studio",
    "call-booked": "Booked a call",
    "work-with-us-started": "Started the Work with us form",
    "work-with-us-booking": "Went to book a consultation",
    "enquiry-sent": "Sent the enquiry",
    "referral-sent": "Sent the referral",
    "enquiry-handed-off": "Enquiry handed to email",
    "referral-handed-off": "Referral handed to email",
    "film-play": "Played a film",
  };
  if (map[e]) return map[e];
  if (e.endsWith("-open")) return "Opened a question (" + words(e.replace(/-open$/, "")) + ")";
  return words(e);
}

/** Only a site path is ever put in a frame: one slash, then plain path characters. */
export const safePath = (p: string | undefined | null) => (p && /^\/(?![/\\])[A-Za-z0-9\-._~/]*$/.test(p) ? p : null);
