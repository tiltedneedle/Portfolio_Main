/**
 * Work with us: the studio's own landing page (TiltedNeedle.html, handed
 * over on 2026-12-23), rebuilt as the page at /apply and on
 * apply.tiltedneedle.com. The words are the landing page's, as written, but
 * for what the studio changed: "over $250M" is $500M, the figure the site
 * uses everywhere; the button books a consultation on Calendly (it read "Send
 * enquiry"); and Company is no longer marked optional, though it still is.
 */

export const LANDING = {
  title: "Work with Tilted Needle | London & Dubai",
  description:
    "Tilted Needle scripts, films and edits social videos for founders and brands. See our client results and tell our London and Dubai team about your business.",

  headline: { first: "5 billion views.", second: "Your turn" },
  lead: {
    before: "We’re Tilted Needle. We script, film and edit short videos that have generated ",
    strong: "over $500M in revenue",
    after: " for our clients. Let’s see how we can do the same for your brand.",
  },

  form: {
    title: "Work with us",
    name: { label: "Full name", placeholder: "Your full name" },
    email: { label: "Email address", placeholder: "you@company.com" },
    company: { label: "Company", placeholder: "Your company name" },
    message: { label: "How can we help?", placeholder: "What would you like to achieve?" },
    optional: "optional",
    book: "Book a consultation",
    opening: "Opening calendar…",
    direct: "Or email",
  },

  clients: "Trusted by",
} as const;

export const EMAIL = "info@tiltedneedle.com";

/**
 * The landing page's client strip, in its order. Seven are the site's own
 * white marks; Flexjet (trimmed of its empty left edge, so it needs none of
 * the landing page's negative margin) and YOO came with the landing page.
 * `w` is each mark's share of the row on a wide screen, as the landing page
 * set it; `wPhone` overrides the phone grid's default width where it did.
 */
export const CLIENT_MARKS = [
  { name: "Aston Martin", src: "/logos/white/aston-martin.png", width: 3762, height: 1488, w: "9.3%" },
  { name: "The Jet Business", src: "/logos/white/tjb.png", width: 1188, height: 916, w: "6.9%", wPhone: "min(75%,5.25rem)" },
  { name: "Toyota", src: "/logos/white/toyota.svg", width: 950, height: 157, w: "10.8%" },
  { name: "Youmi Beauty", src: "/logos/white/youmi-beauty.png", width: 167, height: 56, w: "9.4%" },
  { name: "Jetex", src: "/logos/white/jetex.png", width: 436, height: 148, w: "7.1%", wPhone: "min(75%,5.25rem)" },
  { name: "EuroEyes", src: "/logos/white/euroeyes.png", width: 178, height: 37, w: "9.6%" },
  { name: "Flexjet", src: "/logos/white/flexjet.png", width: 675, height: 111, w: "12%", wPhone: "min(94.5%,6.96rem)" },
  { name: "Ohana Developments", src: "/logos/white/ohana.png", width: 116, height: 124, w: "5.1%", wPhone: "min(55%,3.25rem)" },
  { name: "YOO", src: "/logos/white/yoo.svg", width: 120, height: 49, w: "5.5%", wPhone: "min(59%,4.35rem)" },
] as const;
