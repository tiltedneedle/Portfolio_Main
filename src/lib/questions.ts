import { shown, type Pending } from "@/lib/draft";

/**
 * The questions people ask before working with the studio.
 *
 * Each answer says what the services pages say. One that is not finished has a
 * `waiting` note and stays off the live site: delete the note to publish it.
 */
export type Question = Pending & { question: string; answer: string };

const QUESTIONS: Question[] = [
  {
    question: "How much of my time will this require?",
    answer:
      "Your time goes into three things: telling us about the business, approving ideas and edits, and being there to film. We plan each shoot to capture several weeks of content at once, and agree the filming days with you in advance.",
    waiting: "Usual hours or filming days to add",
  },
  {
    question: "What if I am uncomfortable on camera?",
    answer:
      "Coaching is part of the job. We work on your delivery with you while we film, from a script or talking points you have already approved.",
  },
  {
    question: "Where can filming happen?",
    answer:
      "At your office, on location, or wherever the story is. We are based in London and Dubai and regularly travel for shoots, working with clients from Los Angeles to Hong Kong.",
  },
  {
    question: "Who develops the ideas?",
    answer:
      "We do. Our creative team researches what works in your field, builds ideas around what you know and writes the scripts. You approve the ideas before we film them.",
  },
  {
    question: "Do I approve content before publication?",
    answer: "Yes. You see every edit, give feedback, and we refine it before anything is published.",
  },
  {
    question: "What is included?",
    answer:
      "That depends on what you need. An engagement can cover strategy, ideas and scripting, filming, editing, publishing, clipping and a monthly performance review. We agree the exact scope with you before work starts.",
  },
  {
    question: "How is investment determined?",
    answer:
      "By the scope: how much we film and edit, how often you publish, where we film and which parts you want us to run. We work on monthly retainers, and agree the scope and the fee before work starts.",
    waiting: "Wording to approve",
  },
  {
    question: "How do we measure progress?",
    answer:
      "Against the objective we agree at the start. At the end of each month we review performance across every platform, look at what worked and why, and use it to plan the next month. Views are one part of that. Who is watching, and what they do next, is the other.",
  },
  {
    question: "How does the agency service differ from education?",
    answer:
      "With the agency, our team does the work: strategy, scripts, filming, editing and publishing. With education, we teach you how to do it, and putting it into practice is your responsibility. They are separate offers.",
    waiting: "Goes live with the education page",
  },
];

export function questions(): Question[] {
  return shown(QUESTIONS);
}
