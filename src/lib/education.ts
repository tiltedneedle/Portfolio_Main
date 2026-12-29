import type { Pending } from "@/lib/draft";

/**
 * The education offer's page (/education). It is a draft until the offer is
 * confirmed: the live site answers 404 and nothing there links to it. To put
 * it out, fill in the `waiting` lines and set READY.
 */
export const READY = false;

export const EDUCATION = {
  label: "Education",
  title: "Learn to do it yourself.",
  lede: "For founders and teams who want to make their own content. We teach you how we work. Doing the work is up to you.",
  split: {
    title: "Two ways to work with us.",
    rows: [
      { part: "Strategy", agency: "We set it with you", education: "You learn to set your own" },
      { part: "Scripts", agency: "We write them, you approve them", education: "You write them" },
      { part: "Filming", agency: "We bring the crew and direct you", education: "You film yourself, or with your team" },
      { part: "Editing", agency: "We edit, you approve", education: "You edit, or hire an editor" },
      { part: "Publishing", agency: "We publish for you", education: "You publish" },
      { part: "The result", agency: "We review it with you every month", education: "Depends on what you put into practice" },
    ],
  },
  offer: [
    { title: "What you learn", waiting: "Topics to add" },
    { title: "How it is taught", waiting: "Format to add: course, workshop or one to one" },
    { title: "What it costs", waiting: "Price, and how to buy, to add" },
  ] satisfies (Pending & { title: string; body?: string })[],
  duty: {
    title: "Your part.",
    body: "We can show you what works and why. We cannot do it for you, and we do not promise a result: that depends on what you put into practice, and how often.",
  },
  ask: { label: "Ask about education", subject: "Education" },
} as const;
