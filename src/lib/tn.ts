/**
 * The site's shared lists: the pages, how to reach the studio, where it is.
 * The words of the pages themselves are in lib/home-copy.
 */

/**
 * The four pages of the bar, in its order. They are the home page's four
 * moving doors, the menu and the footer too.
 */
export const DOORS = [
  { key: "work", href: "/work", label: "Work", note: "Selected stories, and the films themselves" },
  { key: "services", href: "/services", label: "Services", note: "Strategy, production, distribution" },
  { key: "about", href: "/about", label: "About", note: "The studio and the people in it" },
  { key: "call", href: "/book-a-call", label: "Book a call", note: "Your goals, and whether we are a fit" },
] as const;

export type DoorKey = (typeof DOORS)[number]["key"];

/** Before and after. It stands after Work in the lists below once it is open (lib/results). */
export const RESULTS = { key: "results", href: "/results", label: "Results", note: "Accounts before we started, and now" } as const;

export type PageKey = DoorKey | typeof RESULTS.key;

/** The site's main pages, in the order the bar, the menu and the footer name them. */
export const pages = (results?: boolean) => {
  const [work, ...rest] = DOORS;
  return results ? [work, RESULTS, ...rest] : [...DOORS];
};

/**
 * The pages one step behind the doors: in the menu and the footer. The first
 * is for clients and the second for people looking for a job, so the footer
 * lists the first with the doors.
 */
export const MORE = [
  { key: "apply", href: "/apply", label: "Work with us" },
  { key: "careers", href: "/careers", label: "Careers" },
] as const;

export const EMAIL = "info@tiltedneedle.com";
export const PLACES = "London · Dubai · Global";

export const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/tiltedneedle/?hl=en" },
  { label: "TikTok", href: "https://www.tiktok.com/@tiltedneedle" },
  { label: "YouTube", href: "https://www.youtube.com/@tiltedneedle" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/tilted-needle" },
];
