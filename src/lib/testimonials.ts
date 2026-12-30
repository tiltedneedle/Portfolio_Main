import { DRAFT } from "@/lib/draft";

/**
 * What clients have said about working with the studio, in their own words.
 *
 * Empty on purpose. The live site shows its testimonials section only when
 * this list has entries, so the section appears the day the first real one
 * is added. Every entry must be something the person actually said or wrote,
 * with their permission to publish it: nothing here is ever drafted on a
 * client's behalf.
 *
 * The section is made for films first: upright, short, with captions. Put one
 * on YouTube (unlisted will do) and give its id here with a still, then the
 * best line from it, word for word, as the quote. A client who would rather
 * write goes in with a quote and no video.
 */
export type Testimonial = {
  /** Their words, verbatim: a short, exact excerpt when there is a video. */
  quote: string;
  name: string;
  /** e.g. "Founder, The Jet Business" */
  role: string;
  /** The case study it belongs to, by its slug. */
  story?: string;
  /** A video of them saying it: its id on YouTube, a still, and how long it runs ("0:42"). */
  video?: { id: string; still: string; runs?: string };
};

export const testimonials: Testimonial[] = [];

/** The draft's empty seats: who has been asked for. The live site shows none. */
export const seats: { from: string; needs: string }[] = DRAFT
  ? [
      { from: "Steve Varsano", needs: "The Jet Business. An upright film of 30 to 60 seconds, and a yes to publish it" },
      { from: "Youmi", needs: "Youmi Beauty. An upright film of 30 to 60 seconds, and a yes to publish it" },
      { from: "A third client", needs: "Who it is, then the same: a short upright film, and a yes to publish it" },
    ]
  : [];
