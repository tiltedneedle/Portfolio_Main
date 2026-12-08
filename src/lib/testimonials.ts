/**
 * What clients have said about working with the studio, in their own words.
 *
 * Empty on purpose. The case studies page shows its testimonials section only
 * when this list has entries, so the section appears the day the first real
 * quote is added. Every entry must be something the person actually said or
 * wrote, with their permission to publish it: nothing here is ever drafted on
 * a client's behalf.
 */
export type Testimonial = {
  /** Their words, verbatim. */
  quote: string;
  name: string;
  /** e.g. "Founder, The Jet Business" */
  role: string;
  /** The film's slug, when the quote belongs to one of the eight films. */
  film?: string;
};

export const testimonials: Testimonial[] = [];
