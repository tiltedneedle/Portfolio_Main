/**
 * The site's main words: the hero, what the studio does, how it works with a
 * client, and the way in. One place, so a change here changes every page that
 * says it.
 *
 * A line with a figure or a price in it does not belong here. Those live where
 * each can be held in the draft until it is finished: lib/stories (the case
 * studies), lib/questions, lib/enquiry (the budget bands).
 */

/** The one button the whole site asks for, and where it goes. */
export const CALL = { label: "Book a strategy call", short: "Book a call", href: "/book-a-call" } as const;

export const HERO = {
  eyebrow: "Content & personal branding for founders and brands",
  /** Two lines; the last word of the second is set in the serif. */
  title: ["Your expertise.", "A bigger stage."],
  body: "We turn what makes you and your business exceptional into content people want to watch. Strategy, filming, editing and distribution — handled by Tilted Needle.",
  second: { label: "See the work", href: "/work" },
} as const;

/** The before-and-after page (/results) and its band on the home page (which clients: lib/results). */
export const RESULTS_COPY = {
  label: "Results",
  title: "Before and after.",
  lede: "The same account, twice: around the time we started, and now.",
  description: "Clients' own accounts around the time we started and today: the count each page showed, its date and a screenshot of it.",
  more: "See the results",
  counting: "Every count is the one on the account's own page, on the date beside it. This is what happened for these clients. How yours grows depends on your field, your subject and how often you publish.",
} as const;

/** Over the row of films under the headline (which films: lib/stories, filmRow). */
export const FILMS = { label: "The films", title: "Watch a few.", body: "One film each, from five of our clients." } as const;

/** One sentence on who the studio is: the footer, llms.txt, search and share cards. */
export const WHO =
  "Tilted Needle is a content and personal-branding agency in London and Dubai, working with founders, business owners and brands internationally.";

/* ------------------------------------------------------------ what we do */

export type Capability = {
  key: "strategy" | "production" | "distribution";
  title: string;
  /** what it is, in a line */
  line: string;
  body: string;
  /** what it covers, each with a sentence for the services page */
  parts: { title: string; body: string }[];
};

export const CAPABILITIES: Capability[] = [
  {
    key: "strategy",
    title: "Strategy",
    line: "What to say, who to reach and how to position the brand.",
    body: "Before anything is filmed, we work out what you should be known for, who needs to hear it and which ideas are worth their time.",
    parts: [
      { title: "Positioning", body: "What you want to be known for, and how you want to come across." },
      { title: "Audience", body: "Who you need to reach, what they already watch and what they ask about." },
      { title: "Ideas", body: "Topics and angles drawn from what you know, checked against what works in your field." },
    ],
  },
  {
    key: "production",
    title: "Production",
    line: "Scripting, filming and editing.",
    body: "We write the scripts, bring the crew, direct you on camera and edit each film for the platform it is going on.",
    parts: [
      { title: "Scripting", body: "Scripts and talking points, written once you have approved the idea." },
      { title: "Filming", body: "A crew, a plan for the day and direction while you are on camera." },
      { title: "Short-form and long-form editing", body: "Vertical films for the feed, and longer ones for YouTube." },
    ],
  },
  {
    key: "distribution",
    title: "Distribution",
    line: "Publishing, clipping and learning from performance.",
    body: "We publish across your platforms, cut long videos into short ones, and use each month's numbers to decide what to make next.",
    parts: [
      { title: "Publishing", body: "Each film titled, captioned and posted for Instagram, TikTok, YouTube, Facebook or X." },
      { title: "Clipping", body: "One interview, talk or podcast cut into many short films." },
      { title: "Performance review", body: "A monthly look at what worked, what did not and what to change." },
    ],
  },
];

/* --------------------------------------------- how working with us feels */

export const WORKING = {
  label: "How it works",
  title: "How working with us feels.",
  body: "Making content every week is hard when you are running a business. We run the process, so you always know what comes next and what we need from you.",
  steps: [
    {
      title: "Understand the business",
      we: "Learn what you do, who you want to reach and how you want to be seen.",
      you: "Talk us through the business and what matters to it.",
    },
    {
      title: "Develop ideas",
      we: "Research what works in your field, and turn what you know into ideas.",
      you: "Tell us what is accurate, and what is off limits.",
    },
    {
      title: "Approve the plan",
      we: "Show you the ideas before anything is filmed.",
      you: "Approve them, change them or turn them down.",
    },
    {
      title: "Film",
      we: "Plan the shoot, bring the crew and direct you on camera.",
      you: "Be there on the day.",
    },
    {
      title: "Edit and approve",
      we: "Edit each film and send it to you before it goes out.",
      you: "Give us your feedback, then approve it.",
    },
    {
      title: "Publish and review",
      we: "Publish across your platforms, and review how it performed every month.",
      you: "Tell us what you are hearing from customers.",
    },
  ],
  part: {
    label: "Your part, in short",
    items: ["Time to talk about the business", "A decision on ideas and edits", "Filming days, agreed in advance"],
  },
} as const;

/* ------------------------------------------------------------ the way in */

export const CLOSING = {
  label: "Work together",
  title: "Ready for a bigger stage?",
  body: "Tell us about your brand and what you want it to do.",
  next: {
    label: "What happens next",
    steps: [
      { title: "You tell us the basics", body: "A short form: who you are, what you need and when." },
      { title: "You choose a time", body: "Straight into our calendar." },
      { title: "We talk", body: "Your goals, your current content, whether we are a fit, and the next steps." },
    ],
  },
} as const;
