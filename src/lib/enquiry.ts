import { DRAFT, type Pending } from "@/lib/draft";

/**
 * The enquiry's words and choices: the short form on /book-a-call that comes
 * before the calendar. Change an option here and the form, the email the
 * studio gets and the answers sent to the calendar all follow.
 */
export const HELP = [
  "Strategy and positioning",
  "Ideas and scripting",
  "Filming and editing",
  "Publishing and distribution",
  "Clipping",
  "All of it",
  "Not sure yet",
];

export const OBJECTIVES = [
  "Reach new customers",
  "Build my personal brand",
  "Grow our brand's audience",
  "Launch something new",
  "Something else",
];

export const TIMINGS = ["As soon as possible", "In the next three months", "Later than that", "Just exploring"];

/**
 * The budget bands: a guide to what someone has in mind, never a price list.
 * While `waiting` is here the live site asks for the figure in words instead.
 * Delete it once the bands are approved.
 */
const BUDGET: Pending & { bands: string[] } = {
  bands: ["Under £3,000 a month", "£3,000 to £6,000 a month", "£6,000 to £10,000 a month", "Over £10,000 a month", "Not sure yet"],
  waiting: "Ranges to approve",
};

export type EnquiryOptions = {
  help: string[];
  objectives: string[];
  timings: string[];
  /** Absent: ask in words. */
  budget?: string[];
  budgetWaiting?: string;
};

export function enquiryOptions(): EnquiryOptions {
  const on = DRAFT || !BUDGET.waiting;
  return {
    help: HELP,
    objectives: OBJECTIVES,
    timings: TIMINGS,
    budget: on ? BUDGET.bands : undefined,
    budgetWaiting: on ? BUDGET.waiting : undefined,
  };
}
