import type { Pending } from "@/lib/draft";

/**
 * The education offer's page (/education), second to the agency: the footer and
 * the questions lead to it, the bar does not. Set READY to false to take it off
 * the live site: it then answers 404 and nothing links to it.
 */
export const READY = true;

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
    { title: "What you learn", body: "What you should be known for, where ideas come from, how to write a script, film it and edit it, and how to read the numbers after you publish." },
    { title: "How it is taught", body: "One to one, or with your team. We agree the format with you, around what you already know." },
    { title: "What it costs", body: "That depends on the format and how many people take part. Ask us, and you will have the details before you decide." },
  ] satisfies (Pending & { title: string; body?: string })[],
  duty: {
    title: "Your part.",
    body: "We can show you what works and why. We cannot do it for you, and we do not promise a result: that depends on what you put into practice, and how often.",
  },
  ask: { label: "Ask about education", subject: "Education" },
} as const;
