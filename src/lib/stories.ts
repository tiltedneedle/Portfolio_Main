import { CUT, FULL, type Clip, type Shot } from "@/lib/clip";
import { DRAFT, shown, type Pending } from "@/lib/draft";
import { wentOut } from "@/lib/published";

/**
 * The case studies: one entry a client, and one page each at /film/<slug>.
 *
 * What is written here is either public (each client's own site and channels,
 * and the press named as a source) or the studio's own published posts.
 * A part that is not finished carries a `waiting` note, and lib/draft keeps it
 * off the live site until the note is deleted. To finish a story: replace the
 * text, then delete its note.
 *
 * Two rules for figures. A result needs a date and says what was counted.
 * Views won by clipping are never added to views on a client's own accounts.
 */

export type Source = { label: string; url: string };

export type Line = Pending & { text: string; source?: Source };

export type Result = Pending & {
  value: string;
  label: string;
  /** when, where, and what was counted */
  detail?: string;
  source?: Source;
};

export type Story = {
  slug: string;
  client: string;
  /** Who is on camera, when the client is a company. */
  person?: string;
  field: string;
  place?: string;
  /** One of the stories the home page shows in full. */
  lead?: true;
  /** The story in a line. */
  line: string;
  /** Who the client is. */
  context: string;
  /** Frames from the work, for the story's own page. */
  shots?: Shot[];
  /** The one that has the width of that page to itself, and plays. */
  feature?: Shot;
  /** The frames it is listed by: `home` on the home page, `face` everywhere else. */
  home: Shot[];
  face: Shot[];
  /** Where the client was at the start. */
  situation?: Line;
  objective?: Line;
  role?: Pending & { items: string[] };
  approach?: Line[];
  clips: Clip[];
  results: Result[];
  /** What the client said, in their own words. */
  feedback?: Line;
  /** The draft's note on the parts nobody has written yet. */
  missing?: string;
};

const OURS = "Credit to add";

/** A story as it is written below: the frames it is listed by, and the one it features, are named out of its `shots`. */
type Entry = Omit<Story, "home" | "face" | "feature"> & { home?: string[]; face: string[]; feature?: [name: string, keep: string] };

const STORIES: Entry[] = [
  {
    slug: "the-jet-broker",
    client: "The Jet Business",
    person: "Steve Varsano, founder",
    field: "Aviation",
    place: "London",
    lead: true,
    line: "The questions people ask about private jets, answered by someone who sells them.",
    context:
      "A corporate jet brokerage with a showroom in London, founded by Steve Varsano in 2011. Flexjet bought the company in June 2026.",
    home: ["jets-hangar", "jets-wall", "jets-steps"],
    face: ["jets-nose", "jets-lobby"],
    feature: ["jets-apron", "50% 100%"],
    shots: [
      {
        src: "/work/jets-hangar.jpg",
        ratio: CUT,
        alt: "Two people greet each other laughing in a hangar, a white jet behind them",
        film: { id: "qj-bCVEaxko", title: "Sharing some insights on negotiation tactics used when selling corporate jets." },
      },
      {
        src: "/work/jets-wall.jpg",
        ratio: CUT,
        alt: "In the showroom: a person points to a jet's cabin, drawn at full size across a wall of screens",
        film: { id: "D_ubro-OuZ0", title: "How the video wall works." },
      },
      {
        src: "/work/jets-steps.jpg",
        ratio: CUT,
        alt: "Two people talk at the steps of a black jet under a blue sky",
        film: { id: "DUCIKKJp2TE", title: "How we achieve data-driven excellence in corporate jet sales." },
      },
      { src: "/work/jets-lobby.jpg", ratio: CUT, alt: "Two people in suits talk in a dark panelled lobby" },
      {
        src: "/work/jets-apron.jpg",
        ratio: CUT,
        alt: "A person in a blue suit talks to camera in front of a white jet",
        film: { id: "E27rbLH-Elc", title: "Touring a $60,000,000 corporate jet!" },
      },
      { src: "/work/jets-nose.jpg", ratio: CUT, alt: "Two people talk beside the nose of a white jet, its door open", keep: "50% 100%" },
      {
        src: "/work/jets-street.jpg",
        ratio: CUT,
        alt: "A person takes a call on a London street",
        film: { id: "LXKSK6wOidM", title: "How to network better." },
      },
    ],
    situation: {
      text: "Very few people ever buy a corporate jet, and most of the sale happens in private. From the outside, it is hard to know where to begin.",
      waiting: "Starting numbers to add",
    },
    objective: {
      text: "Find new customers. That is the reason Steve Varsano gives for going onto social media in the first place.",
      source: {
        label: "Corporate Jet Investor, June 2026",
        url: "https://www.corporatejetinvestor.com/news/flexjet-buys-the-jet-business/",
      },
    },
    role: {
      items: ["Ideas and scripts", "Filming", "Editing", "Publishing"],
      waiting: "Exact scope and start date to add",
    },
    approach: [
      {
        text: "Each film starts with a question someone might really ask. What does a $15M jet cost to own? How do you buy one for $25M? Why do two that look the same carry different prices?",
      },
      { text: "The answers are filmed where the jets are: in the cabin, in the hangar, on the apron and in the London showroom." },
    ],
    clips: [
      {
        id: "gDw0saCDa7w",
        url: "https://www.youtube.com/watch?v=gDw0saCDa7w",
        platform: "YouTube",
        title: "What does it REALLY cost to own a $15M private jet?",
        posted: "2026-08-19",
        still: "https://i.ytimg.com/vi/gDw0saCDa7w/oardefault.jpg",
      },
      {
        id: "1JyE72paX1A",
        url: "https://www.youtube.com/watch?v=1JyE72paX1A",
        platform: "YouTube",
        title: "How to buy a $25,000,000 corporate jet",
        posted: "2026-08-13",
        still: "https://i.ytimg.com/vi/1JyE72paX1A/oardefault.jpg",
      },
      {
        id: "ty1jgO5T5F0",
        url: "https://www.youtube.com/watch?v=ty1jgO5T5F0",
        platform: "YouTube",
        title: "Same look, completely different price tags. Here’s why.",
        posted: "2026-08-11",
        still: "https://i.ytimg.com/vi/ty1jgO5T5F0/oardefault.jpg",
      },
      {
        id: "ealHy50xGIg",
        url: "https://www.youtube.com/watch?v=ealHy50xGIg",
        platform: "YouTube",
        title: "What is a high-performance takeoff?",
        posted: "2026-05-23",
        still: "https://i.ytimg.com/vi/ealHy50xGIg/oardefault.jpg",
      },
    ],
    results: [
      {
        value: "4M+",
        label: "Followers",
        detail: "Across TikTok, YouTube and Instagram in June 2026.",
        source: { label: "RockWater, June 2026", url: "https://wearerockwater.com/flexjet-buys-the-jet-business/" },
        waiting: "Client sign-off to come",
      },
      { value: "1B+", label: "Views", waiting: "Period, platforms and source to add" },
    ],
    feedback: { text: "", waiting: "Steve Varsano's own words, or a short video with captions" },
  },
  {
    slug: "luxury-beauty-brand",
    client: "Youmi",
    person: "Youmna “Youmi” Khoury, founder of Youmi Beauty",
    field: "Beauty",
    place: "Dubai",
    lead: true,
    line: "Starting a YouTube channel for a founder people already follow.",
    context: "Youmi Beauty began in Lebanon in 2017. It is now based in Dubai, and sells contact lenses, hair tools and beauty products.",
    home: ["youmi-cabin"],
    face: ["youmi-set", "youmi-cabin"],
    feature: ["youmi-set", "50% 100%"],
    shots: [
      { src: "/work/youmi-cabin.jpg", ratio: CUT, alt: "A person in silver sunglasses beside the window of a private jet" },
      {
        src: "/work/youmi-portrait.jpg",
        alt: "A person in a straw hat smiles at the camera from the back of a car",
        keep: "50% 14%",
        film: { id: "NY7r0fIoX74", title: "Should we be posting more?!" },
        waiting: OURS,
      },
      {
        src: "/work/youmi-set.jpg",
        ratio: CUT,
        alt: "A camera operator films a person beside a lit staircase",
        keep: "50% 100%",
        film: { id: "VLc98MZRCqw", title: "how we started Youmi's YouTube channel" },
      },
    ],
    situation: {
      text: "A large following on Instagram and Snapchat, and no YouTube channel.",
      waiting: "Dates to add",
    },
    objective: { text: "To be written with the client.", waiting: "The client's objective, in their words" },
    role: {
      items: ["Starting the YouTube channel", "Filming", "Editing"],
      waiting: "Exact scope and start date to add",
    },
    approach: [{ text: "Easy conversation, straight to camera, with captions in both English and Arabic.", waiting: "Producer to check" }],
    clips: [
      {
        id: "VLc98MZRCqw",
        url: "https://www.youtube.com/watch?v=VLc98MZRCqw",
        platform: "YouTube",
        title: "how we started Youmi's YouTube channel",
        posted: "2026-08-04",
        still: "https://i.ytimg.com/vi/VLc98MZRCqw/oardefault.jpg",
      },
      {
        id: "NY7r0fIoX74",
        url: "https://www.youtube.com/watch?v=NY7r0fIoX74",
        platform: "YouTube",
        title: "Should we be posting more?!",
        posted: "2026-08-31",
        still: "/work/youmi-portrait.jpg",
        waiting: OURS,
      },
    ],
    results: [
      { value: "50M+", label: "Organic views", detail: "On the client's own accounts.", waiting: "Period and source to add" },
      { value: "2M+", label: "Followers", waiting: "Accounts, period and source to add" },
    ],
    feedback: { text: "", waiting: "Youmi's own words, or a short video with captions" },
  },
  {
    slug: "aviation-hypercars",
    client: "Ameerh Naran",
    field: "Aviation and cars",
    place: "London",
    line: "A founder's week, from private jets to hypercars.",
    context: "The founder of Vimana Private Jets, a private jet broker, and of Naran Automotive.",
    face: ["naran-cabin"],
    feature: ["naran-helmet", "50% 36%"],
    shots: [
      {
        src: "/work/naran-cabin.jpg",
        ratio: FULL,
        alt: "A person in a dark suit stands with folded arms in the cabin of a private jet",
        film: { id: "-0Q2mEIYrtQ", title: "The Struggle That Forged My Entrepreneurial Empire", wide: true },
      },
      {
        src: "/work/naran-helmet.jpg",
        ratio: CUT,
        alt: "A racing driver in a black helmet with a blue visor",
        film: { id: "hhIFaEOyTCI", title: "Why I want to win Le Mans" },
      },
      {
        src: "/work/naran-tails.jpg",
        ratio: CUT,
        alt: "The tail fins of two jets against a blue sky",
        film: { id: "-WfGeHhZBH8", title: "Why Time Has Become My Most Valuable Asset" },
      },
      {
        src: "/work/naran-blue.jpg",
        ratio: FULL,
        alt: "A person in a white shirt in front of a row of hypercars, the nearest one blue",
        film: { id: "084bfhP1bNg", title: "24 Hours With My Koenigsegg Jesko & Hypercars At Goodwood", wide: true },
      },
      {
        src: "/work/naran-suit.jpg",
        ratio: CUT,
        alt: "A driver in white overalls beside a race car at the track",
        film: { id: "1U48x8nYG2U", title: "The Road to Le Mans" },
      },
      { src: "/work/naran-dusk.jpg", ratio: CUT, alt: "A jet comes in to land at dusk" },
      {
        src: "/work/naran-window.jpg",
        ratio: CUT,
        alt: "A person in a grey suit smiles in the seat of a jet",
        film: { id: "GQva_SKE-fs", title: "Why I travel so much" },
      },
      {
        src: "/work/naran-cockpit.jpg",
        ratio: FULL,
        alt: "A driver strapped into a race car lifts the visor of the helmet",
        film: { id: "sfZ40u_uFdo", title: "What It Takes To Be A Racing Driver", wide: true },
      },
    ],
    clips: [
      {
        id: "0ZEOkKHVZSk",
        url: "https://www.youtube.com/watch?v=0ZEOkKHVZSk",
        platform: "YouTube",
        title: "When the Vimana dream became reality",
        posted: "2026-08-27",
        still: "https://i.ytimg.com/vi/0ZEOkKHVZSk/oardefault.jpg",
      },
      {
        id: "SfmkLv9GNa8",
        url: "https://www.youtube.com/watch?v=SfmkLv9GNa8",
        platform: "YouTube",
        title: "I've driven this car at 400kmh several times",
        posted: "2026-07-24",
        still: "https://i.ytimg.com/vi/SfmkLv9GNa8/oardefault.jpg",
      },
    ],
    results: [
      { value: "25M+", label: "Views", waiting: "Period, platforms and source to add" },
      { value: "500k+", label: "Followers", waiting: "Accounts, period and source to add" },
    ],
  },
  {
    slug: "healthcare-performance",
    client: "EuroEyes",
    field: "Healthcare",
    place: "Hamburg and London",
    line: "What people want to know before eye surgery, answered on camera.",
    context: "An eye clinic group founded in Hamburg in 1993, known for laser and lens surgery.",
    face: ["euroeyes-theatre"],
    feature: ["euroeyes-scope", "50% 0%"],
    shots: [
      {
        src: "/work/euroeyes-theatre.jpg",
        ratio: CUT,
        alt: "A surgeon in a blue cap looks into a microscope",
        keep: "50% 100%",
      },
      {
        src: "/work/euroeyes-screen.jpg",
        ratio: CUT,
        alt: "A surgeon and a nurse beside a screen with an eye on it",
        film: { id: "BMJRmRhtjOg", title: "See what SMILE surgery really looks like through Brett’s eyes" },
      },
      {
        src: "/work/euroeyes-clinic.jpg",
        ratio: CUT,
        alt: "Two people talk in the reception of a clinic, under a ring of light",
        film: { id: "yvWQLwsfoJ8", title: "Ihre Sehreise endet nicht mit dem Eingriff." },
      },
      {
        src: "/work/euroeyes-scope.jpg",
        ratio: CUT,
        alt: "A surgeon in blue scrubs at a microscope",
        film: { id: "cwaYYDkT6SU", title: "No glasses, no contacts, just clearer vision." },
      },
      {
        src: "/work/euroeyes-icl.jpg",
        ratio: CUT,
        alt: "Two people in green caps and masks at an operating microscope",
        film: { id: "G6D8HLeDOrA", title: "ICL‑OP Schritt für Schritt" },
      },
    ],
    clips: [
      {
        id: "lQzSiy-grWo",
        url: "https://www.youtube.com/watch?v=lQzSiy-grWo",
        platform: "YouTube",
        title: "What happens if you sneeze during laser eye surgery?",
        posted: "2026-08-21",
        still: "https://i.ytimg.com/vi/lQzSiy-grWo/oardefault.jpg",
      },
      {
        id: "_Bnds7UrVWM",
        url: "https://www.youtube.com/watch?v=_Bnds7UrVWM",
        platform: "YouTube",
        title: "Which laser eye treatment is right for you?",
        posted: "2026-08-28",
        still: "https://i.ytimg.com/vi/_Bnds7UrVWM/oardefault.jpg",
      },
    ],
    results: [{ value: "12M+", label: "TikTok views", waiting: "Paid or organic, the period and the source to add" }],
  },
  {
    slug: "high-end-interior-design",
    client: "Celine Interior Design",
    person: "Noor Charchafchi, founder",
    field: "Interiors",
    place: "London",
    line: "An interior designer's working week, seen from the inside.",
    context: "A London studio designing private homes and commercial spaces, founded by Noor Charchafchi in 2014.",
    face: ["celine-car", "set-yacht"],
    feature: ["studio-skyline", "50% 100%"],
    shots: [
      {
        src: "/work/celine-car.jpg",
        ratio: CUT,
        alt: "A person smiles in the back of a car, phone in hand",
        waiting: OURS,
      },
      {
        src: "/work/set-yacht.jpg",
        ratio: CUT,
        alt: "On set: a crew member films a person in a blue blazer on the stairs of a yacht",
        keep: "50% 100%",
        film: { id: "yEN_FW-UsoA", title: "How we make content for the world's best interior designer!" },
      },
      {
        src: "/work/studio-skyline.jpg",
        ratio: CUT,
        alt: "Two people on a terrace look out over the water at a city skyline",
        film: { id: "yEN_FW-UsoA", title: "How we make content for the world's best interior designer!" },
      },
    ],
    clips: [
      {
        id: "S1yoGjXeXMQ",
        url: "https://www.youtube.com/watch?v=S1yoGjXeXMQ",
        platform: "YouTube",
        title: "A productive conversation around a hotel project we’d absolutely love to take on.",
        posted: "2026-08-31",
        still: "https://i.ytimg.com/vi/S1yoGjXeXMQ/oardefault.jpg",
        waiting: OURS,
      },
    ],
    results: [
      { value: "6M+", label: "Organic views", detail: "In the first seven days.", waiting: "Which seven days, and the source, to add" },
      { value: "200k+", label: "New Instagram followers", detail: "In the first seven days.", waiting: "Which seven days, and the source, to add" },
    ],
  },
  {
    slug: "luxury-watch-dealer",
    client: "Trilogy Jewellers",
    person: "Frankie Mardell",
    field: "Watches",
    place: "London",
    line: "Luxury watches, bought, sold and talked about on camera.",
    context: "A watch and jewellery dealer in Hatton Garden, London.",
    face: ["trilogy-table"],
    shots: [
      {
        src: "/work/trilogy-table.jpg",
        ratio: FULL,
        alt: "Two people in suits at a long table with a tray of watches between them",
        keep: "50% 100%",
        film: { id: "x1ODHrsOAjw", title: "Watches & Wonders 2026: Frankie & Antoni Break Down Every Major Drop", wide: true },
      },
    ],
    clips: [
      {
        url: "https://www.instagram.com/p/DbI4BNviXEj/",
        platform: "Instagram",
        title: "EBAY live £1 start highlights - a White Gold submariner for £1?",
        posted: "2026-07-23",
        still: "/work/trilogy-watch.jpg",
      },
      {
        id: "x1ODHrsOAjw",
        url: "https://www.youtube.com/watch?v=x1ODHrsOAjw",
        platform: "YouTube",
        title: "Watches & Wonders 2026: Frankie & Antoni Break Down Every Major Drop",
        posted: "2026-07-28",
        still: "https://i.ytimg.com/vi/x1ODHrsOAjw/mqdefault.jpg",
        shape: "wide",
      },
    ],
    results: [
      { value: "10M+", label: "Views", detail: "In six months.", waiting: "Which six months, and the source, to add" },
      { value: "130k+", label: "New followers", detail: "In six months.", waiting: "Which six months, and the source, to add" },
    ],
  },
  {
    slug: "restaurant-revival",
    client: "Gauthier Soho",
    person: "Alexis Gauthier, chef patron",
    field: "Hospitality",
    place: "London",
    line: "French cooking without the meat, explained by the chef.",
    context: "A French restaurant in Soho, London, with an entirely vegan menu since 2021.",
    face: ["gauthier-chef"],
    shots: [
      { src: "/work/gauthier-chef.jpg", ratio: CUT, alt: "A person in glasses talks to camera in a steel kitchen", waiting: OURS },
      { src: "/work/gauthier-croissants.jpg", ratio: CUT, alt: "Croissants on a dark plate", waiting: OURS },
    ],
    clips: [
      {
        id: "uMDp2WaEX7Q",
        url: "https://www.youtube.com/watch?v=uMDp2WaEX7Q",
        platform: "YouTube",
        title: "WHO SAID FRENCH CUISINE CAN’T BE VEGAN?",
        posted: "2026-08-31",
        still: "https://i.ytimg.com/vi/uMDp2WaEX7Q/oardefault.jpg",
        waiting: OURS,
      },
    ],
    results: [
      { value: "14M+", label: "Views", waiting: "Period, platforms and source to add" },
      { value: "120k", label: "Followers", waiting: "Accounts, period and source to add" },
    ],
  },
  {
    slug: "e-commerce-scale",
    client: "Rastah",
    field: "Fashion",
    place: "Lahore",
    line: "A streetwear label and the ideas behind its clothes.",
    context: "A streetwear label from Lahore, founded in 2018, that builds Pakistani culture into its clothes.",
    face: ["rastah-coat"],
    shots: [
      {
        src: "/work/rastah-jacket.jpg",
        ratio: CUT,
        alt: "A person in sunglasses, a tall cap and a patterned jacket waves, drawings of clothes pinned up behind",
        film: { id: "8XqZkt7fI4E", title: "The Archive Delivery; Live Now on our website" },
        waiting: OURS,
      },
      { src: "/work/rastah-coat.jpg", ratio: CUT, alt: "A person in a hood, sunglasses and a black coat holds up a phone in the same studio", waiting: OURS },
    ],
    clips: [
      {
        id: "8XqZkt7fI4E",
        url: "https://www.youtube.com/watch?v=8XqZkt7fI4E",
        platform: "YouTube",
        title: "The Archive Delivery; Live Now on our website",
        posted: "2026-08-31",
        still: "https://i.ytimg.com/vi/8XqZkt7fI4E/oardefault.jpg",
        waiting: OURS,
      },
    ],
    results: [
      { value: "14M+", label: "Views", waiting: "Period, platforms and source to add" },
      { value: "105k", label: "Followers", detail: "Up from 12k.", waiting: "Accounts, period and source to add" },
    ],
  },
];

/** A thing this build may show, or nothing. */
function ready<T extends Pending>(x: T | undefined): T | undefined {
  return x && (DRAFT || !x.waiting) ? x : undefined;
}

/** The parts of a story still to be written, for the draft's label. */
function missing(s: Entry): string | undefined {
  if (!DRAFT) return undefined;
  const parts = [
    !s.situation && "where the client started",
    !s.objective && "their objective",
    !s.role && "exactly what we did",
    !s.approach && "the approach",
    !s.feedback && "their feedback",
  ].filter(Boolean);
  return parts.length ? "Still to write with the client: " + parts.join(", ") : undefined;
}

/** A story as this build may show it: on the live site, without what is still waiting. */
function cut(s: Entry): Story {
  const of = { client: s.client, story: s.slug };
  const shots = shown(s.shots ?? []).map((x) => (x.film ? { ...x, film: { ...x.film, ...of, out: wentOut(x.film.id) } } : x));
  const named = (names: string[] = []) => names.flatMap((n) => shots.find((x) => x.src === `/work/${n}.jpg`) ?? []);
  return {
    ...s,
    shots,
    home: named(s.home),
    face: named(s.face),
    feature: s.feature && named([s.feature[0]]).map((x) => ({ ...x, keep: s.feature![1] }))[0],
    situation: ready(s.situation),
    objective: ready(s.objective),
    role: ready(s.role),
    approach: s.approach && shown(s.approach),
    clips: shown(s.clips).map((c) => ({ ...c, of })),
    results: shown(s.results),
    feedback: ready(s.feedback),
    missing: missing(s),
  };
}

export const stories: Story[] = STORIES.map(cut);
export const leadStories: Story[] = stories.filter((s) => s.lead);

/** Films to play from across the stories: one from each client in turn, then a second. */
export function filmShots(n: number): Shot[] {
  const each = stories.map((s) => (s.shots ?? []).filter((x) => x.film && !x.waiting));
  return [0, 1].flatMap((turn) => each.flatMap((shots) => shots[turn] ?? [])).slice(0, n);
}

/** A frame on the home page's showreel, with whose film it is out of. */
export type ReelFrame = Shot & { slug: string; client: string; where: string };

/**
 * The showreel, in the order it is cut: a frame from each client, and what to
 * keep of it. The screen is wider than the frames on a computer and nearer
 * square on a phone, so the first figure is for the phone and the second for
 * the computer.
 */
const REEL: [slug: string, name: string, keep: string][] = [
  ["the-jet-broker", "jets-apron", "50% 100%"],
  ["aviation-hypercars", "naran-blue", "24% 0%"],
  ["luxury-beauty-brand", "youmi-set", "35% 100%"],
  ["healthcare-performance", "euroeyes-theatre", "40% 100%"],
  ["luxury-watch-dealer", "trilogy-table", "15% 100%"],
  ["restaurant-revival", "gauthier-croissants", "50% 40%"],
  ["high-end-interior-design", "set-yacht", "55% 100%"],
  ["e-commerce-scale", "rastah-jacket", "50% 60%"],
];

export const showreel: ReelFrame[] = REEL.flatMap(([slug, name, keep]) => {
  const s = stories.find((x) => x.slug === slug);
  const shot = s?.shots?.find((x) => x.src === `/work/${name}.jpg`);
  return s && shot ? [{ ...shot, keep, slug, client: s.client, where: [s.field, s.place].filter(Boolean).join(" · ") }] : [];
});

/** One frame by its name, out of whichever story it belongs to, with its film and whose it is. */
export const frame = (name: string): Shot | undefined => stories.flatMap((s) => s.shots ?? []).find((x) => x.src === `/work/${name}.jpg`);

/** The frame a story is shown by when it has the width of the screen: its one on the showreel. */
export const wideFace = (s: Story): Shot | undefined => showreel.find((f) => f.slug === s.slug) ?? s.face[0];

/** A film in the home page's row, and whose it is. */
export type RowFilm = { clip: Clip; client: string; field: string };

/** The films in that row, one from each of five clients, by the end of their addresses. */
const ROW = ["v=ealHy50xGIg", "v=VLc98MZRCqw", "v=SfmkLv9GNa8", "v=_Bnds7UrVWM", "/DbI4BNviXEj/"];

export const filmRow: RowFilm[] = ROW.flatMap((end) => stories.flatMap((s) => s.clips.filter((c) => c.url.endsWith(end)).map((clip) => ({ clip, client: s.client, field: s.field }))));

/** The third lead story's seat, held in the draft until there is one. */
export const RESERVED: string | undefined = DRAFT ? "Client, footage and permission to be confirmed" : undefined;

/** A client's case study, by its slug. */
export const storyOf = (client?: string) => stories.find((s) => s.client === client)?.slug;

/** Films kept with the examples (lib/examples), with the way to their clients' stories. */
export const credited = (clips: Clip[]): Clip[] => clips.map((c) => (c.client ? { ...c, of: { client: c.client, story: storyOf(c.client) } } : c));

export function storyBySlug(slug: string) {
  return stories.find((s) => s.slug === slug);
}

export function nextStory(s: Story) {
  return stories[(stories.findIndex((x) => x.slug === s.slug) + 1) % stories.length];
}
