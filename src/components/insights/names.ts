/**
 * Readable names for what the tracker records: a click's target is a
 * data-track label ("door-work"), or a tag and a few words of its text
 * ("a:Privacy"). The insights pages show these names, never the raw labels.
 */

const KNOWN: Record<string, string> = {
  "door-story": "The story door",
  "door-work": "Our work door",
  "door-services": "Our services door",
  "door-cases": "Case studies door",
  "door-apply": "Work with us door",
  "menu-open": "Menu button",
  "menu-story": "Menu · The story",
  "menu-logo": "Menu · logo",
  "bar-story": "Top bar · The story",
  "bar-services": "Top bar · Our services",
  "bar-work": "Top bar · Our work",
  "bar-apply": "Top bar · Work with us",
  "hero-work": "Home · Discover Our Work",
  "hero-apply": "Home · Work With Us",
  "story-start": "Story · start reading",
  "story-results": "Story · Explore Our Results",
  "story-work": "Story · Discover Our Work",
  "story-apply": "Story · Work With Us",
  "work-to-cases": "Our work · Case studies (top)",
  "work-cases-open": "Our work · Case studies (band)",
  "menu-close": "Menu · close",
  "menu-work": "Menu · Our work",
  "menu-services": "Menu · Our services",
  "menu-cases": "Menu · Case studies",
  "menu-apply": "Menu · Work with us",
  "menu-careers": "Menu · Careers",
  "menu-email": "Menu · email",
  "menu-book-demo": "Menu · Book a demo",
  logo: "Logo",
  "footer-logo": "Footer · logo",
  "bar-book-demo": "Top bar · Book a demo",
  "apply-send": "Work with us · Send enquiry",
  "apply-open-email": "Work with us · Open email app",
  "apply-copy": "Work with us · Copy details",
  "apply-edit": "Work with us · Edit details",
  "apply-again": "Work with us · Send another enquiry",
  "apply-email": "Work with us · email",
  // The budget question Work with us asked until 2026-12-23.
  "apply-yes": "Yes, it is within budget",
  "apply-no": "No, it is not",
  "apply-enquiry-back": "Enquiry form · back",
  "apply-referral-back": "Referral form · back",
  "case-deck-next": "Case deck · next",
  "case-deck-prev": "Case deck · previous",
  "film-play": "Film poster · play",
  "film-play-button": "Play the film",
  "film-next": "Next film",
  "film-back": "Back to Our work",
  "film-work-with-us": "Film · Work with us",
  "film-open-post": "Open the published cut",
  "library-filter": "Library · filter",
  "library-post": "Library · a post",
  "library-more": "Library · show more",
  "work-to-library": "Our work · to the library",
  "services-see-work": "Services · see the work",
  "services-book-demo": "Services · Book a demo",
  "service-next": "Next service",
  "service-back": "Back to Our services",
  "service-how-we-work": "Service · How we work",
  "service-book-demo": "Service · Book a demo",
  "service-cta-book-demo": "Service · Book a demo (end)",
  "service-all-services": "Service · All services",
  "careers-roles": "Careers · open roles",
  "careers-apply": "Careers · send your reel",
  "home-email": "Home · email",
  "home-careers": "Home · careers",
  "footer-your-film-next": "Footer · Your film next",
  "footer-email": "Footer · email",
  "footer-careers": "Footer · careers",
  "footer-book-demo": "Footer · Book a demo",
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
  ["case-open-", "Case · open the film · "],
  ["story-rail-", "Story · index · "],
  ["services-jump-", "Services · jump to · "],
  ["services-", "Services · "],
  ["result-", "Results list · "],
  ["film-", "Film · "],
  ["service-", "Service · "],
  ["menu-social-", "Menu · "],
  ["home-social-", "Home · "],
  ["footer-social-", "Footer · "],
  ["footer-", "Footer · "],
  ["menu-", "Menu · "],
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
    "work-with-us-started": "Started the Work with us form",
    "work-with-us-sent": "Sent the Work with us enquiry",
    "work-with-us-handed-off": "Work with us enquiry handed to email",
    "work-with-us-error": "Work with us enquiry refused or lost",
    "enquiry-sent": "Sent the enquiry",
    "referral-sent": "Sent the referral",
    "enquiry-handed-off": "Enquiry handed to email",
    "referral-handed-off": "Referral handed to email",
    "film-play": "Played a film",
    "case-deck-drag": "Dragged the case deck",
    "case-deck-key": "Used the deck's arrow keys",
  };
  if (map[e]) return map[e];
  if (e.endsWith("-open")) return "Opened a question (" + words(e.replace(/-open$/, "")) + ")";
  return words(e);
}

/** Only a site path is ever put in a frame: one slash, then plain path characters. */
export const safePath = (p: string | undefined | null) => (p && /^\/(?![/\\])[A-Za-z0-9\-._~/]*$/.test(p) ? p : null);
