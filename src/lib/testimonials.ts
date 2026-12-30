import { storyBySlug, type Line } from "@/lib/stories";

/**
 * What clients have said about working with the studio, in their own words.
 *
 * Every entry must be something the person actually said or wrote, and that
 * they are happy to have published: nothing here is ever drafted on a client's
 * behalf. The site shows the section only while this list has entries.
 *
 * It is made for films first: upright, short, with captions. Put one on
 * YouTube (unlisted will do) and give its id here with a still, then the best
 * line from it, word for word, as the quote. A client who would rather write
 * goes in with a quote and no video.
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

export const testimonials: Testimonial[] = [
  {
    // The film does not name them, so neither does the site.
    quote: "I think we have done very much business, good videos.",
    name: "A client of three years",
    role: "Asked by Yusuf, on camera, how it has been",
    video: { id: "p6gHErzUYD8", still: "/work/client-on-film.jpg", runs: "0:29" },
  },
];

/** What the trade press wrote about the work: it stands under what clients say. */
export const inThePress: Line | undefined = storyBySlug("the-jet-broker")?.press;
