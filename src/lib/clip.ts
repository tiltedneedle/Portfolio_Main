import type { Pending } from "@/lib/draft";

/** What the player needs of a film (components/tn/Screening). */
export type Film = {
  /** Its id on YouTube. */
  id: string;
  title: string;
  wide?: boolean;
  /** A picture of it, for until it plays. */
  still?: string;
  /** Whose it is, and their case study, by its slug. One without is the studio's own. */
  client?: string;
  story?: string;
  /** Where it went out, and when: "YouTube, 13 August 2026". */
  out?: string;
};

/** A published film. */
export type Clip = Pending & {
  /** Its id on YouTube, when it can play here. */
  id?: string;
  /** Where it was published: a film with no `id` opens there instead. */
  url: string;
  platform: string;
  title: string;
  /** Whose film it is, where films of several clients stand together: named under it. */
  client?: string;
  /** The same for the player, and their case study: lib/stories fills these in. */
  of?: { client: string; story?: string };
  /** The day it was published: "2026-08-13". */
  posted: string;
  /** Its own still. Written out in full: scripts/display-copies looks for it. */
  still: string;
  /** 9:16 unless it says otherwise. */
  shape?: "wide";
};

/**
 * One frame out of a film (public/work): what the site uses when it shows the
 * work large.
 *
 * Most are wide. A wide frame is the top of an upright film, cut above the
 * words the film carries across its middle, or the whole of a widescreen one.
 * Both are 720 tall, so a row of them stands at one height with nothing
 * trimmed off any of them.
 */
export type Shot = Pending & {
  src: string;
  alt: string;
  /** How many times as wide as it is tall: CUT or FULL. One without it is upright, 9:16. */
  ratio?: number;
  /** The film it is from, when pressing it should play it. */
  film?: Film;
  /** What to keep when the frame is cropped: an object-position. */
  keep?: string;
};

/** A wide frame cut from an upright film: 1080 by 720. */
export const CUT = 3 / 2;
/** A frame of a widescreen film, whole: 1280 by 720. */
export const FULL = 16 / 9;

/** The shape a frame is drawn in. */
export const ratioOf = (shot: Shot) => shot.ratio ?? 9 / 16;

/** The film a frame is from, as the player takes it. */
export const filmOfShot = ({ film, src }: Shot): Film | undefined => film && { still: src, ...film };

/** The same for a clip: one with nothing to play here has none. */
export const filmOfClip = (c: Clip): Film | undefined =>
  c.id ? { id: c.id, title: c.title, wide: c.shape === "wide", still: c.still, client: c.client ?? c.of?.client, story: c.of?.story, out: c.platform + ", " + longDate(c.posted) } : undefined;

/** Films to go through, each once. */
export const bill = (films: (Film | undefined)[]): Film[] => films.filter((f, i): f is Film => !!f && films.findIndex((x) => x?.id === f.id) === i);

/** "13 August 2026", from a posted date. */
export function longDate(iso: string) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
