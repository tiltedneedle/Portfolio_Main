import "server-only";

/**
 * Whether this build is a draft.
 *
 * A draft shows what is not finished yet (a photograph to come, a quote, a
 * figure still to be dated, an answer still to be read over) in place, with a
 * label saying what it waits for. The live site shows none of it: the piece,
 * and a section with nothing else in it, is left out.
 *
 * It is off unless something says otherwise, so the mistake this can make is
 * hiding a finished thing, never publishing an unfinished one: on in
 * development, on Vercel's previews, and where SITE_DRAFT=1 is set by hand
 * (a local production build of the draft).
 *
 * Server only. The browser has none of these variables, so a client component
 * reading this would disagree with the page it was served in: decide here, on
 * the server, and pass down what is left.
 */
export const DRAFT =
  process.env.SITE_DRAFT === "1" || process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";

/** Something that may be shown to everyone once `waiting` is gone. */
export type Pending = {
  /** What it is waiting for, as the draft's label says it. Absent when it is ready. */
  waiting?: string;
};

/** What this build may show: everything in a draft, only what is ready on the live site. */
export function shown<T extends Pending>(items: readonly T[]): T[] {
  return items.filter((i) => DRAFT || !i.waiting);
}
