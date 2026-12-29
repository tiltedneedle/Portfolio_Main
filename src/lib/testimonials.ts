import { DRAFT } from "@/lib/draft";

/**
 * What clients have said about working with the studio, in their own words.
 *
 * Empty on purpose. The live site shows its testimonials section only when
 * this list has entries, so the section appears the day the first real quote
 * is added. Every entry must be something the person actually said or wrote,
 * with their permission to publish it: nothing here is ever drafted on a
 * client's behalf. A video comes first when there is one; publish it with
 * captions.
 */
export type Testimonial = {
  /** Their words, verbatim: a short, exact excerpt when there is a video. */
  quote: string;
  name: string;
  /** e.g. "Founder, The Jet Business" */
  role: string;
  /** The case study it belongs to, by its slug. */
  story?: string;
  /** A video of them saying it: its id on YouTube, and a still. */
  video?: { id: string; still: string };
};

export const testimonials: Testimonial[] = [];

/** The draft's empty seats: who has been asked for. The live site shows none. */
export const seats: { from: string; needs: string }[] = DRAFT
  ? [
      { from: "The Jet Business", needs: "A short video with captions, or an exact quote, and permission to publish it" },
      { from: "Youmi", needs: "A short video with captions, or an exact quote, and permission to publish it" },
      { from: "A third client", needs: "The client to be confirmed, then a short video or an exact quote" },
    ]
  : [];
