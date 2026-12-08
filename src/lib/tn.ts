import { HERO } from "@/lib/site-copy";

/**
 * The redesign's shared words and lists. Every line here is the studio's own
 * (the brief in lib/site-copy.ts, the current site's copy, its data files,
 * or a page's name); nothing new is claimed.
 */

/**
 * The four doors, in the brief's navigation order: the bar, the home page's
 * reels, the menu, the footer. Each note is a line of the brief or of the
 * page it opens.
 */
export const DOORS = [
  { key: "story", href: "/story", label: "The Story", note: "From London to the World." },
  { key: "services", href: "/services", label: "Our Services", note: "What We Do." },
  { key: "work", href: "/work", label: "Our Work", note: "Eight films" },
  { key: "apply", href: "/apply", label: "Work With Us", note: "One question first" },
] as const;

export type DoorKey = (typeof DOORS)[number]["key"];

/** The pages one step behind the doors: in the menu and the footer. */
export const MORE = [
  { key: "cases", href: "/case-studies", label: "Case studies", note: "What came true" },
  { key: "book-demo", href: "/book-demo", label: "Book a demo", note: "A call with the studio" },
  { key: "careers", href: "/careers", label: "Careers", note: "London · Dubai" },
] as const;

export const EMAIL = "info@tiltedneedle.com";
export const PLACES = "London · Dubai · Global";

export const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/tiltedneedle/?hl=en" },
  { label: "TikTok", href: "https://www.tiktok.com/@tiltedneedle" },
  { label: "YouTube", href: "https://www.youtube.com/@tiltedneedle" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/tilted-needle" },
];

/** The studio's figures, as the brief's hero states them. */
export const STATS = HERO.stats;

export const FOOTER_LINE =
  "A short-form production studio. Founders, brands and creators, cut for the scroll and measured in what happened next.";

export const DESCRIPTION =
  "A short-form production studio in London and Dubai. Eight films, 5B+ views, $500M+ in client sales supported.";

/**
 * A result's figure and the words after it: "$150M+ in corporate jets sold"
 * is "$150M+" and "in corporate jets sold". A line with no leading figure
 * comes back whole as `rest`.
 */
export function splitHighlight(line: string): { figure: string; rest: string } {
  const m = line.match(/^([$£+]?[\d.,]+[a-zA-Z%]*\+?)\s+(.+)$/);
  return m ? { figure: m[1], rest: m[2] } : { figure: "", rest: line };
}
