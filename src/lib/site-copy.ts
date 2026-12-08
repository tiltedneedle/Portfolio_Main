/**
 * The new site's copy, word for word from the studio's brief ("TN WEBSITE",
 * December 2026). Every heading, body line, figure and button label here is
 * the brief's own: change the wording only with the studio.
 *
 * The brief stops part-way through 2.3 ("How We Work With You"), so that
 * section is not set on any page until its full text arrives.
 */

/* ------------------------------------------------------------ 00. homepage */

export const HERO = {
  title: "A Global Growth Partner.",
  subtitle: "Whatever your goal, we understand how to use digital marketing to help you achieve it.",
  stats: [
    { value: "5B+", label: "Organic Views" },
    { value: "$500M+", label: "in Client Sales Supported" },
    { value: "5,000+", label: "Videos Created" },
    { value: "50+", label: "Brands" },
  ],
  primary: { label: "Discover Our Work", href: "/work" },
  secondary: { label: "Work With Us", href: "/apply" },
} as const;

/* ------------------------------------------------ 01. the story of tilted needle */

export type StorySection = {
  id: string;
  number: string;
  label: string;
  title: string;
  body: string[];
};

export const STORY_TITLE = "The Story of Tilted Needle";

export const STORY: StorySection[] = [
  {
    id: "who-we-are",
    number: "1.1",
    label: "Who We Are",
    title: "We Are a Growth Partner.",
    body: [
      "Every individual and every business has a different goal.",
      "For some, it is increasing revenue. For others, it is increasing the valuation of their business, building a globally recognised brand or attracting the best talent in the world.",
      "For an entrepreneur, it may be becoming one of the most influential and recognised figures in their industry.",
      "At Tilted Needle, we understand how to use digital marketing to help you achieve these goals.",
    ],
  },
  {
    id: "our-story",
    number: "1.2",
    label: "Our Story",
    title: "From London to the World.",
    body: [
      "Tilted Needle was founded in London in 2023 and expanded to Dubai in 2024.",
      "Today, with offices in both cities, we work with clients across the world, from the United States to Hong Kong.",
      "Our clients range from entrepreneurs and privately owned businesses to billionaires, publicly listed corporations and international institutions.",
      "In three years, our work has generated more than five billion organic views and supported over half a billion dollars in client sales.",
    ],
  },
  {
    id: "our-philosophy",
    number: "1.3",
    label: "Our Philosophy",
    title: "It All Comes Down to Strategy.",
    body: [
      "Behind every exceptional result is an exceptional strategy.",
      "Having created, published and analysed more than 5,000 videos, we have developed a deep understanding of what makes content go viral, why people engage with it and how attention can be turned into meaningful results.",
      "This understanding can be applied to a person, a business, a product, a service or a message.",
      "Everything we do begins with strategy.",
    ],
  },
  {
    id: "what-makes-us-different",
    number: "1.4",
    label: "What Makes Us Different",
    title: "We Understand Virality.",
    body: [
      "Our greatest strength is our understanding of how to make something go viral.",
      "But reaching millions of people is only one part of the equation.",
      "The other is ensuring that the person, business, product or message we put in front of those people is perceived exactly as intended.",
      "We combine our understanding of virality with carefully controlled messaging, allowing our clients to reach enormous audiences without compromising their positioning, reputation or brand identity.",
    ],
  },
  {
    id: "our-results",
    number: "1.5",
    label: "Our Results",
    title: "World-Class Results.",
    body: [
      "We believe the quality of a marketing firm should be judged by the results it achieves.",
      "We have built some of the most recognised personal brands in their respective industries, helped businesses generate hundreds of millions of dollars in sales and transformed companies with little online presence into globally recognised brands.",
      "Our results speak for themselves.",
    ],
  },
  {
    id: "our-vision",
    number: "1.6",
    label: "Our Vision",
    title: "Setting the Global Standard.",
    body: [
      "Our vision is to set the global standard for what can be achieved through digital marketing.",
      "To work with the world's most ambitious individuals, businesses and institutions, and deliver results that redefine what they believe is possible.",
    ],
  },
];

/** 1.5's figures, as the brief writes them there. */
export const RESULTS_STATS = [
  { value: "5 Billion+", label: "Organic Views" },
  { value: "$500 Million+", label: "in Client Sales Supported" },
  { value: "5,000+", label: "Videos Created and Published" },
  { value: "50+", label: "Brands" },
] as const;

export const RESULTS_BUTTON = { label: "Explore Our Results", href: "/case-studies" } as const;

/** 1.2's timeline: the years and places the story names. */
export const TIMELINE = [
  { year: "2023", place: "London", line: "Tilted Needle was founded in London in 2023" },
  { year: "2024", place: "Dubai", line: "and expanded to Dubai in 2024." },
  { year: "Today", place: "The world", line: "Clients across the world, from the United States to Hong Kong." },
] as const;

/* ------------------------------------------------- 02. our services & our team */

export type BriefService = {
  key: string;
  title: string;
  body: string;
  /** the site's existing page for the service, where it has one */
  href?: string;
};

export const SERVICES_INTRO = {
  label: "Our Services",
  title: "What We Do.",
  subtitle: "We combine the right services with the right strategy to achieve your objectives.",
  closing: "Not every client needs every service. We identify the right combination based on what you want to achieve.",
} as const;

export const BRIEF_SERVICES: BriefService[] = [
  {
    key: "short-form",
    title: "Short-Form Video Content",
    body: "We develop, script, film and edit short-form video content designed to reach millions of people, grow audiences and achieve specific objectives.",
    href: "/services/content-creation",
  },
  {
    key: "long-form",
    title: "Long-Form Video Content",
    body: "We create long-form content that builds deeper relationships with audiences, establishes authority and strengthens trust.",
  },
  {
    key: "paid",
    title: "Paid Advertising",
    body: "We develop and manage paid advertising campaigns designed to reach the right audiences, acquire customers and generate measurable returns.",
    href: "/services/paid-advertising-performance",
  },
  {
    key: "influencer",
    title: "Influencer Marketing",
    body: "We connect businesses with relevant influencers and personalities, developing campaigns that increase awareness, credibility and sales.",
    href: "/services/influencer-marketing",
  },
  {
    key: "clipping",
    title: "Clipping",
    body: "We distribute content at scale through networks of social media accounts, allowing individuals, businesses and messages to reach significantly larger audiences.",
  },
  {
    key: "email-sms",
    title: "Email & SMS Marketing",
    body: "We help businesses turn their audiences into customers, increase repeat purchases and build long-term relationships through email and SMS marketing.",
  },
];

export const CLIENTS_INTRO = {
  label: "Who We Work With",
  title: "Different Clients. Different Goals.",
  subtitle: "Our approach is built around your objectives, regardless of your industry or the size of your business.",
} as const;

export const CLIENT_TYPES = [
  {
    title: "Corporations & Publicly Listed Companies",
    body: "Increasing brand awareness, strengthening market positioning, supporting commercial growth and attracting world-class talent.",
  },
  {
    title: "Private Equity & Investment Firms",
    body: "Helping portfolio companies increase revenue, strengthen their brands and build long-term enterprise value.",
  },
  {
    title: "Business Leaders",
    body: "Building influential personal brands that strengthen the reputation, visibility and commercial opportunities of the businesses they lead.",
  },
  {
    title: "Businesses",
    body: "Increasing revenue, acquiring customers, entering new markets and becoming recognised leaders within their industries.",
  },
  {
    title: "Entrepreneurs & Individuals",
    body: "Building globally recognised personal brands that create authority, influence and new opportunities.",
  },
  {
    title: "Foundations & Institutions",
    body: "Increasing awareness, communicating important messages and reaching audiences around the world.",
  },
] as const;
