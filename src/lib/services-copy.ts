/**
 * The services page's own words. The three capabilities, and what each one
 * covers, are in lib/home-copy; the pages behind it are in lib/services-data.
 */

/** Done alongside the films when a client's goal calls for them. */
export const ALSO = {
  label: "Alongside the films",
  title: "When you need more.",
  body: "Not every client needs every service. We identify the right combination based on what you want to achieve.",
  items: [
    {
      key: "paid",
      title: "Paid advertising",
      body: "We develop and manage paid advertising campaigns designed to reach the right audiences, acquire customers and generate measurable returns.",
      link: { label: "How it works", href: "/services/paid-advertising-performance" },
    },
    {
      key: "influencer",
      title: "Influencer marketing",
      body: "We connect businesses with relevant influencers and personalities, developing campaigns that increase awareness, credibility and sales.",
      link: { label: "How it works", href: "/services/influencer-marketing" },
    },
    {
      key: "email-sms",
      title: "Email & SMS",
      body: "We help businesses turn their audiences into customers, increase repeat purchases and build long-term relationships through email and SMS marketing.",
      link: { label: "Ask us on a call", href: "/book-a-call" },
    },
  ],
} as const;

/** Who the studio is for. Audiences, not a list of clients: those are on /work. */
export const AUDIENCES = {
  label: "Who it is for",
  title: "People with a name to look after.",
  items: [
    {
      title: "Founders and executives",
      body: "You are the best person to explain what you do. We make it easy to do it often, and to do it well.",
    },
    {
      title: "Aviation, luxury and property",
      body: "Your buyers are few and careful. Content lets them get to know you long before the first conversation.",
    },
    {
      title: "Finance, crypto and AI",
      body: "Your subject is complicated. We help you explain it clearly, and still sound like yourself.",
    },
  ],
} as const;
