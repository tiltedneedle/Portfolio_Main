export type ServiceStep = { step: number; title: string; description: string };

export type ServiceFaq = { question: string; answer: string };

/**
 * The pages behind /services, one a service: what it is, what it covers, how
 * it goes and what people ask. What it has done for a client belongs with
 * that client's story (lib/stories), with its dates and what was counted.
 */
export type Service = {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  /** what it is, in a sentence or two */
  description: string;
  /** the fuller account */
  body: string[];
  /** what it covers */
  features: string[];
  process: ServiceStep[];
  faq: ServiceFaq[];
  /** What stands under the opening: films to play, or the published work going by. */
  shows?: "films" | "wall";
};

const steps = (list: [string, string][]): ServiceStep[] => list.map(([title, description], i) => ({ step: i + 1, title, description }));

export const servicesList: Service[] = [
  {
    slug: "content-creation",
    shows: "films",
    title: "Content Creation",
    shortTitle: "Content Creation",
    tagline: "Short-form and long-form video, from the idea to the published film.",
    description: "Short-form films for the feed and longer ones for YouTube, made by one team from the first idea to the published film.",
    body: [
      "Every idea is tailored to your field, your goals and the way you want to be perceived online. Our in-house team handles strategy, scriptwriting, filming, on-camera coaching, editing, publishing and analytics, so you can stay focused on your business.",
      "For YouTube we also plan the title and the thumbnail before anything is filmed, and cut each long video into Shorts and clips for your other platforms.",
    ],
    features: [
      "Short-form content for personal brands",
      "Short-form content for commercial campaigns",
      "Long-form content for YouTube",
      "Scripts written for each platform",
      "Filming and on-camera coaching",
      "In-house editing",
      "Publishing on Instagram, TikTok, YouTube, Facebook and X",
      "Monthly performance reviews",
    ],
    process: steps([
      ["Discovery and onboarding", "A detailed first call to understand your brand, your goals, who you want to reach and how you want to be perceived online. From it we build a content strategy."],
      ["Ideas", "Our creative team develops ideas around your field and your goals, using what already works there."],
      ["Scripts", "Once you have approved the ideas, our scriptwriters write a script for each one, made for the platform it is going on."],
      ["Filming and coaching", "We handle the filming and the creative direction, and coach you on camera as we go."],
      ["Editing", "Our editors turn the footage into a finished film for each platform. You see it before anyone else does."],
      ["Publishing", "We publish across your platforms, so you do not have to."],
      ["Performance review", "At the end of each month we look at how everything performed, and use it to plan the next month."],
    ]),
    faq: [
      { question: "Is there a trial period?", answer: "We work on monthly retainers. Book a call and we will talk through the best way to get started." },
      { question: "How many filming days are there?", answer: "That depends on your scope and how often you publish. We plan each shoot to capture several weeks of content at once." },
      { question: "Can you travel to film with me?", answer: "Yes. We are based in London and Dubai and regularly travel for shoots, working with clients from Los Angeles to Hong Kong." },
      { question: "How do revisions work?", answer: "You see every edit and give feedback, and we refine it before anything is published." },
    ],
  },
  {
    slug: "influencer-marketing",
    shows: "wall",
    title: "Influencer Marketing",
    shortTitle: "Influencer Marketing",
    tagline: "The right person to introduce your brand.",
    description: "We connect businesses with relevant influencers and personalities, developing campaigns that increase awareness, credibility and sales.",
    body: [
      "We handle the whole campaign: finding and vetting the right people, writing the creative brief, negotiating terms, producing the content and tracking how it performs.",
    ],
    features: [
      "Finding and vetting the right people",
      "The creative brief",
      "Terms, deliverables and dates",
      "Producing the content",
      "Putting paid support behind what works",
      "Reporting on reach, engagement and sales",
    ],
    process: steps([
      ["Strategy and sourcing", "We agree the goal, then draw up a shortlist of people whose audience, field and style suit your brand."],
      ["Brief and terms", "We write the creative brief, negotiate the terms and agree what is delivered and when."],
      ["Production", "Our team manages the production and reviews every piece, so it is on brand and still sounds like the person making it."],
      ["Reporting", "We put support behind what performs, and report on the campaign from reach through to sales where they can be traced."],
    ]),
    faq: [
      { question: "Do you manage the whole campaign?", answer: "Yes. From the shortlist and the brief through to production, publishing and reporting." },
      { question: "Can you match my brand with the right person?", answer: "That is where we start. We look at audience, field and style, and show you a shortlist before we approach anyone." },
      { question: "How do you measure results?", answer: "By reach and engagement, and by sales wherever they can be traced back to the campaign." },
    ],
  },
  {
    slug: "paid-advertising-performance",
    shows: "wall",
    title: "Paid Advertising & Performance Marketing",
    shortTitle: "Paid Advertising",
    tagline: "Your best films, in front of the right people.",
    description: "We develop and manage paid advertising campaigns designed to reach the right audiences, acquire customers and generate measurable returns.",
    body: [
      "We make the ads and manage the spend, so what we learn from one goes straight into the other. Your long-form content can be cut into short films made for the campaign.",
      "Where it helps, we support the campaign with press releases and media outreach.",
    ],
    features: [
      "Ads on Facebook and Instagram",
      "Creative made for the campaign",
      "Testing one version against another",
      "Audience targeting and budget management",
      "Reporting on what was spent and what came back",
      "Long-form content cut into ads",
      "Press releases and media outreach",
    ],
    process: steps([
      ["Audit and strategy", "We look at how you are performing now, who you want to reach and what others in your market are doing, then plan the campaign."],
      ["Creative", "We make the ads, and cut your long-form content into short ones."],
      ["Launch and testing", "We launch on Facebook and Instagram, test versions against each other and manage the budget."],
      ["Report and scale", "We show you what the spend is returning, and put more behind what works."],
    ]),
    faq: [
      { question: "What does managing the campaign include?", answer: "Making and testing the ads, choosing who sees them, managing the budget and reporting on what it returns, across Facebook and Instagram." },
      { question: "What is clipping?", answer: "Taking a long recording, such as a podcast, a talk or an interview, and cutting it into many short films." },
      { question: "Can you get me into the press?", answer: "We can write press releases and approach publications for you. What they publish is always their decision." },
    ],
  },
  {
    slug: "app-web-development",
    title: "Application & Web Development",
    shortTitle: "App & Web Development",
    tagline: "Somewhere for your audience to go next.",
    description: "Design and development of websites, online stores, membership sites and digital courses.",
    body: [
      "We design the site, build it and look after the technical side: payments, video hosting, course platforms and the emails a new customer gets.",
    ],
    features: [
      "Websites and online stores",
      "Custom design for desktop and mobile",
      "Frontend and backend development",
      "Payments",
      "Membership sites and digital courses",
      "Course platforms, such as Skool and Kajabi",
      "Video hosting and onboarding emails",
    ],
    process: steps([
      ["Discovery", "We map out your goals, your audience and what the site has to do."],
      ["Design", "We design it for desktop and mobile, and you approve it before we build."],
      ["Build", "Our developers build the frontend and the backend."],
      ["Integrations", "We connect payments, course platforms, video hosting and onboarding emails."],
      ["Launch", "We launch it, watch how it performs and improve it."],
    ]),
    faq: [
      { question: "What kind of websites do you build?", answer: "Company sites, online stores, membership sites and course platforms." },
      { question: "Can you build a course or membership platform?", answer: "Yes, including course platforms such as Skool and Kajabi, video hosting, onboarding emails and different levels of membership." },
      { question: "Do you connect payments?", answer: "Yes. Payments are part of every store and membership site we build." },
    ],
  },
];
