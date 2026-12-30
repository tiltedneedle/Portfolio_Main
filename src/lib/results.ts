import { DRAFT, shown, type Pending } from "@/lib/draft";

/**
 * Before and after: one account at two moments, each as the account's own
 * page showed it, with its date and a picture of it. They are the results
 * page (/results); the first also stands on the home page and beside the
 * booking form, and each one on its client's case study.
 *
 * Every count here is the public one, copied from the page on the day it
 * carries. Nothing is rounded up, added together or estimated, and a picture
 * is a real screenshot of that page: take a new one with a new date in its
 * name, put it in public/results and run scripts/display-copies.mjs. Where
 * there was no account yet, `before` has no picture and the site draws an
 * empty page in its place. Where nobody kept a screenshot, the Internet
 * Archive may have a dated copy of the page (web.archive.org).
 *
 * To put one out, take its `waiting` line away once the studio has confirmed
 * the day the work began and the client is happy to have it shown. The page
 * opens on the live site, and joins the bar, the menu, the footer and the
 * sitemap, with the first one that is ready (OPEN).
 */
export type End = {
  /** The count, as the page shows it: "329K". */
  count: string;
  /** The day it was read. */
  on: string;
  /** What that day was, when it was more than a date. */
  says?: string;
  /** The top of the page on that day. */
  shot?: { src: string; alt: string; ratio: number };
  /** Where to check it. */
  source: { label: string; url: string };
};

export type Pair = Pending & {
  client: string;
  /** Its case study, by slug. */
  story: string;
  /** What is counted: "YouTube subscribers". */
  counted: string;
  /** What was done in between. */
  line: string;
  /** Missing only in a draft, while it is being found. */
  before?: End;
  after: End;
  /** The page's other counts on the second day. */
  also?: { value: string; label: string }[];
};

const PAIRS: Pair[] = [
  {
    client: "The Jet Business",
    story: "the-jet-broker",
    counted: "YouTube subscribers",
    line: "Questions about private jets, answered on film by someone who sells them.",
    before: {
      count: "1.68K",
      on: "2023-09-06",
      says: "The earliest saved copy of the page",
      shot: {
        src: "/results/jet-youtube-2023-09-06.png",
        alt: "The Jet Business's page on YouTube on 6 September 2023, as the Internet Archive saved it: 1.68K subscribers and 77 videos",
        ratio: 1629 / 492,
      },
      source: { label: "Saved by the Internet Archive", url: "https://web.archive.org/web/20230906192517/https://www.youtube.com/@TheJetBusiness" },
    },
    after: {
      count: "1.3M",
      on: "2026-12-30",
      shot: {
        src: "/results/jet-youtube-2026-12-30.png",
        alt: "The Jet Business's page on YouTube on 30 December 2026: 1.3M subscribers and 694 videos",
        ratio: 1170 / 612,
      },
      source: { label: "youtube.com/@TheJetBusiness", url: "https://www.youtube.com/@TheJetBusiness" },
    },
    also: [{ value: "694", label: "Videos" }],
    waiting: "The month we started, and the client's yes",
  },
  {
    client: "Youmi",
    story: "luxury-beauty-brand",
    counted: "YouTube subscribers",
    line: "There was no channel, so we started one.",
    before: {
      count: "0",
      on: "2025-12-05",
      says: "The day the channel opened",
      source: { label: "Joined 5 Dec 2025", url: "https://www.youtube.com/@Youmi.khoury/about" },
    },
    after: {
      count: "329K",
      on: "2026-12-30",
      shot: {
        src: "/results/youmi-youtube-2026-12-30.png",
        alt: "Youmi's page on YouTube on 30 December 2026: 329K subscribers and 388 videos",
        ratio: 1170 / 870,
      },
      source: { label: "youtube.com/@Youmi.khoury", url: "https://www.youtube.com/@Youmi.khoury" },
    },
    also: [
      { value: "388", label: "Videos" },
      { value: "49M", label: "Views" },
    ],
    waiting: "Start date to confirm, and Youmi's yes",
  },
];

export const pairs = shown(PAIRS);

/** Whether this build has the page at all. */
export const OPEN = pairs.length > 0;
/** Whether it may be found by search: once something on it is ready. */
export const READY = PAIRS.some((p) => !p.waiting);

/** The draft's note on the clients who are still to be added. The live site has none. */
export const TO_COME: { clients: string[]; needs: string } | undefined = DRAFT
  ? {
      clients: ["Ameerh Naran", "EuroEyes", "Celine", "Trilogy Jewellers", "Gauthier Soho", "Rastah"],
      needs: "For each: a screenshot of the account from the month we started, and one from today",
    }
  : undefined;

/** The one that belongs to a case study. */
export const pairOf = (story: string) => pairs.find((p) => p.story === story);

/** How long it took, counted up to the next whole month so it is never made to sound shorter. */
export function took({ before, after }: Pair): string | undefined {
  if (!before) return undefined;
  const from = new Date(before.on);
  const to = new Date(after.on);
  let months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth();
  if (to.getUTCDate() > from.getUTCDate()) months += 1;
  if (months < 24) return months === 1 ? "1 month" : `${months} months`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return `${years} years${rest ? ` and ${rest} ${rest === 1 ? "month" : "months"}` : ""}`;
}
