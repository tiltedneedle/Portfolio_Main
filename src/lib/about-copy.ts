import { CUT, FULL, type Shot } from "@/lib/clip";

/**
 * The about page's words, from the studio's own account of itself (December
 * 2026). Lines with a figure in them are left out until there is a source to
 * put beside the figure.
 */

export const STUDIO = {
  title: "The studio.",
  thinking: {
    label: "How we think",
    first: {
      title: "It all comes down to strategy.",
      body: [
        "Behind every exceptional result is an exceptional strategy.",
        "We have developed a deep understanding of what makes content go viral, why people engage with it and how attention can be turned into meaningful results.",
        "This understanding can be applied to a person, a business, a product, a service or a message.",
        "Everything we do begins with strategy.",
      ],
    },
    second: {
      title: "We understand virality.",
      body: [
        "Our greatest strength is our understanding of how to make something go viral.",
        "But reaching millions of people is only one part of the equation.",
        "The other is ensuring that the person, business, product or message we put in front of those people is perceived exactly as intended.",
        "We combine our understanding of virality with carefully controlled messaging, allowing our clients to reach enormous audiences without compromising their positioning, reputation or brand identity.",
      ],
    },
  },
  story: {
    label: "Our story",
    title: "From London to the world.",
    body: "Tilted Needle was founded in London in 2023 and expanded to Dubai in 2024. Today, with offices in both cities, we work with clients across the world, from the United States to Hong Kong.",
  },
  vision: {
    label: "Our vision",
    title: "Setting the global standard.",
    body: "Our vision is to set the global standard for what can be achieved through digital marketing. To work with the world's most ambitious individuals, businesses and institutions, and deliver results that redefine what they believe is possible.",
  },
} as const;

/** What the page opens on. */
export const OPENING: Shot = {
  src: "/work/studio-office.jpg",
  ratio: FULL,
  alt: "Two people talk at the glass door of an office, one of them holding a camera",
  keep: "50% 30%",
};

/** The years and places the story names, and a frame from a film made in each. */
export const TIMELINE: { year: string; place: string; shot: Shot }[] = [
  { year: "2023", place: "London", shot: { src: "/work/naran-street.jpg", ratio: CUT, alt: "A hypercar parked on a London street", keep: "50% 100%" } },
  { year: "2024", place: "Dubai", shot: { src: "/work/studio-skyline.jpg", ratio: CUT, alt: "Two people look out over the water at the Dubai skyline", keep: "50% 100%" } },
  { year: "Today", place: "The world", shot: { src: "/work/studio-jet.jpg", ratio: CUT, alt: "A person climbs the steps of a dark red jet", keep: "70% 60%" } },
];
