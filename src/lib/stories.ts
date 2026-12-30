import { CUT, FULL, type Clip, type Shot } from "@/lib/clip";
import { DRAFT, shown, type Pending } from "@/lib/draft";
import { wentOut } from "@/lib/published";

/**
 * The case studies: one entry a client, and one page each at /film/<slug>.
 *
 * What is written here is either public (each client's own site and channels,
 * and the press named as a source) or the studio's own published films, where
 * it says how the work with a client began and what was done.
 * A part that is not finished carries a `waiting` note, and lib/draft keeps it
 * off the live site until the note is deleted.
 *
 * Two rules for figures. A result needs a date and says what was counted: the
 * ones here are the counts on each account's own public page, on the day they
 * name. Views won by clipping are never added to views on a client's own
 * accounts.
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
  /** The one that stands beside the idea on that page, and plays. */
  feature?: Shot;
  /** What it is listed by: the first frame of `home` on the home page, and of `face` everywhere else. */
  home: Shot[];
  face: Shot[];
  /** Where the client was at the start. */
  situation?: Line;
  objective?: Line;
  role?: Pending & { items: string[] };
  approach?: Line[];
  clips: Clip[];
  results: Result[];
  /** An account was there before the work was: the page heads its counts as numbers, not as what the work came to. */
  counts?: true;
  /** What the press said about the work, word for word, and where. */
  press?: Line;
  /** What the client said, in their own words. */
  feedback?: Line;
};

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
    home: ["jets-hangar", "jets-showroom", "jets-steps"],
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
        src: "/work/jets-showroom.jpg",
        ratio: CUT,
        alt: "In the showroom: a person in an armchair, and behind them the side of a jet with the company's name on it",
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
      text: "Corporate aviation is one of the most private businesses in the world, and very few people ever see a sale. When we began in 2023, Steve Varsano had about 3,000 followers.",
    },
    objective: {
      text: "Find new customers. That is the reason Steve Varsano gives for going onto social media in the first place.",
      source: {
        label: "Corporate Jet Investor, June 2026",
        url: "https://www.corporatejetinvestor.com/news/flexjet-buys-the-jet-business/",
      },
    },
    role: { items: ["Ideas and scripts", "Filming", "Editing", "Publishing"] },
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
      { value: "4M+", label: "Followers", detail: "2.5M on TikTok, 1.3M on YouTube and 488K on Instagram, on 30 December 2026." },
      {
        value: "725M+",
        label: "YouTube views",
        detail: "On the channel's own page, on 30 December 2026.",
        source: { label: "youtube.com/@TheJetBusiness", url: "https://www.youtube.com/@TheJetBusiness/about" },
      },
    ],
    press: {
      text: "produced by a talented young team at TiltedNeedle",
      source: { label: "BlueSky Business Aviation News on Steve Varsano's videos, 30 November 2023", url: "https://www.blueskynews.aero/issue-726/bizav-newsreel-301123.html" },
    },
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
      },
      {
        src: "/work/youmi-set.jpg",
        ratio: CUT,
        alt: "A camera operator films a person beside a lit staircase",
        keep: "50% 100%",
        film: { id: "VLc98MZRCqw", title: "how we started Youmi's YouTube channel" },
      },
    ],
    situation: { text: "A large following on Instagram and Snapchat, and no YouTube channel." },
    objective: { text: "Open the channel, and fill it with the life behind the business." },
    role: { items: ["Starting the YouTube channel", "Filming", "Editing", "Publishing", "Clipping"] },
    approach: [
      { text: "Follow the day as it happens. At home, in the office, in meetings, on the road, with family and friends: the vlogs are filmed as life goes on." },
      { text: "Every vlog is then cut into short films for YouTube Shorts, Instagram and TikTok, so one day of filming becomes months of content." },
    ],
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
      },
    ],
    results: [
      { value: "329K", label: "YouTube subscribers", detail: "In the channel's first 13 months, to 30 December 2026." },
      { value: "49M", label: "Views", detail: "On the channel, over 388 videos, to 30 December 2026." },
    ],
  },
  {
    slug: "aviation-hypercars",
    client: "Ameerh Naran",
    field: "Aviation and cars",
    place: "London",
    lead: true,
    line: "A founder's week, from private jets to hypercars.",
    context: "The founder of Vimana Private Jets, a private jet broker, and of Naran Automotive.",
    home: ["naran-apron"],
    face: ["naran-apron"],
    feature: ["naran-helmet", "50% 36%"],
    shots: [
      {
        src: "/work/naran-apron.jpg",
        ratio: CUT,
        alt: "A person in a dark coat walks past a white sports car and a silver saloon, a private jet behind them",
        film: { id: "riXOCdL-BFw", title: "A 20+ Koenigsegg Hypercar Rally - The 2025 Koenigsegg Ghost Tour", wide: true },
      },
      {
        src: "/work/naran-cabin.jpg",
        ratio: FULL,
        alt: "A person in a striped shirt talks to camera from the seat of a jet, a round window beside them",
        keep: "58% 50%",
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
    situation: { text: "Two companies, one founder, and no YouTube channel. It opened in March 2025." },
    objective: { text: "Put the person in front of both businesses: the jets and the cars." },
    role: { items: ["Ideas", "Filming", "Editing", "Publishing"] },
    approach: [
      { text: "Follow the founder's week. A flight, a meeting, a track day, a race." },
      { text: "The long films go on YouTube. Short ones, cut for the feed, go out on Instagram, TikTok and YouTube Shorts." },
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
    counts: true,
    results: [
      {
        value: "2.5M+",
        label: "YouTube views",
        detail: "From the day the channel opened, in March 2025, to 30 December 2026.",
        source: { label: "youtube.com/@AmeerhNaran", url: "https://www.youtube.com/@AmeerhNaran/about" },
      },
      { value: "260K+", label: "Followers", detail: "194K on Instagram, 48K on TikTok and 19K on YouTube, on 30 December 2026." },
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
    situation: { text: "Eye surgery is easy to put off. People have questions, and a leaflet rarely answers them." },
    objective: { text: "Answer what a patient would ask before booking, in English and in German." },
    role: { items: ["Ideas and scripts", "Filming", "Editing", "Publishing"] },
    approach: [{ text: "Teach, and let people decide. Surgeons explain each treatment in plain words, and the camera goes into the operating theatre to show it." }],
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
    counts: true,
    results: [
      { value: "5M+", label: "YouTube views", detail: "On the UK and German channels together, on 30 December 2026.", source: { label: "youtube.com/@EuroEyesUK", url: "https://www.youtube.com/@EuroEyesUK/about" } },
      { value: "200+", label: "Posts published", detail: "On YouTube, Instagram and TikTok, from October 2024 to September 2026." },
    ],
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
        film: { id: "S1yoGjXeXMQ", title: "A productive conversation around a hotel project we’d absolutely love to take on." },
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
    situation: { text: "A design is judged by the finished room. The work behind it is rarely seen. We began in 2023." },
    objective: { text: "Show the designer as well as the design." },
    role: { items: ["Ideas", "Filming", "Editing"] },
    approach: [{ text: "Follow the working week. Meetings, journeys, a hotel project, a day on the water: Noor Charchafchi talks it through as it happens." }],
    clips: [
      {
        id: "S1yoGjXeXMQ",
        url: "https://www.youtube.com/watch?v=S1yoGjXeXMQ",
        platform: "YouTube",
        title: "A productive conversation around a hotel project we’d absolutely love to take on.",
        posted: "2026-08-31",
        still: "https://i.ytimg.com/vi/S1yoGjXeXMQ/oardefault.jpg",
      },
    ],
    counts: true,
    results: [
      { value: "597K", label: "Instagram followers", detail: "On the page on 30 December 2026.", source: { label: "instagram.com/celineinteriordesign", url: "https://www.instagram.com/celineinteriordesign/" } },
      { value: "2.3M", label: "YouTube views", detail: "On the channel, on 30 December 2026.", source: { label: "youtube.com/@CelineInteriorDesign", url: "https://www.youtube.com/@CelineInteriorDesign/about" } },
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
        keep: "50% 42%",
        film: { id: "x1ODHrsOAjw", title: "Watches & Wonders 2026: Frankie & Antoni Break Down Every Major Drop", wide: true },
      },
    ],
    situation: { text: "Watches at this level are bought on trust, and trust is hard to put in a shop window." },
    objective: { text: "Let people get to know the dealer before they buy." },
    role: { items: ["Ideas", "Filming", "Editing"] },
    approach: [{ text: "Talk shop, on camera. What is new, what it is worth and what they would buy themselves, from the table where the watches change hands." }],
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
        still: "https://i.ytimg.com/vi/x1ODHrsOAjw/sddefault.jpg",
        shape: "wide",
      },
    ],
    counts: true,
    results: [
      { value: "12.7M", label: "YouTube views", detail: "On Frankie Mardell's channel, on 30 December 2026.", source: { label: "youtube.com/@frankiemardell-trilogy", url: "https://www.youtube.com/@frankiemardell-trilogy/about" } },
      { value: "51K", label: "Instagram followers", detail: "On the shop's page on 30 December 2026.", source: { label: "instagram.com/trilogyjewellers", url: "https://www.instagram.com/trilogyjewellers/" } },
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
      {
        src: "/work/gauthier-chef.jpg",
        ratio: CUT,
        alt: "A person in glasses talks to camera in a steel kitchen",
        film: { id: "uMDp2WaEX7Q", title: "Who said French cuisine can’t be vegan?" },
      },
      { src: "/work/gauthier-croissants.jpg", ratio: CUT, alt: "Croissants on a dark plate" },
    ],
    situation: { text: "French cooking without meat, butter or cream takes some explaining." },
    objective: { text: "Make people curious enough to book a table." },
    role: { items: ["Ideas", "Filming", "Editing"] },
    approach: [{ text: "Let the chef explain it. Alexis Gauthier talks from the kitchen, one dish and one question at a time." }],
    clips: [
      {
        id: "uMDp2WaEX7Q",
        url: "https://www.youtube.com/watch?v=uMDp2WaEX7Q",
        platform: "YouTube",
        title: "Who said French cuisine can’t be vegan?",
        posted: "2026-08-31",
        still: "https://i.ytimg.com/vi/uMDp2WaEX7Q/oardefault.jpg",
      },
    ],
    results: [],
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
        alt: "A person in sunglasses, a tall cap and a patterned jacket raises a hand, drawings of clothes pinned up behind",
        film: { id: "8XqZkt7fI4E", title: "The Archive Delivery; Live Now on our website" },
      },
      { src: "/work/rastah-coat.jpg", ratio: CUT, alt: "A person in a hood, sunglasses and a black coat leans in with a smile in the same studio" },
    ],
    situation: { text: "The clothes carry a lot of history, and a product photograph does not tell it." },
    objective: { text: "Give each release its story." },
    role: { items: ["Ideas", "Filming", "Editing"] },
    approach: [{ text: "Film in the studio, among the drawings. The clothes are worn and talked about in the room where they were thought up." }],
    clips: [
      {
        id: "8XqZkt7fI4E",
        url: "https://www.youtube.com/watch?v=8XqZkt7fI4E",
        platform: "YouTube",
        title: "The Archive Delivery; Live Now on our website",
        posted: "2026-08-31",
        still: "https://i.ytimg.com/vi/8XqZkt7fI4E/oardefault.jpg",
      },
    ],
    counts: true,
    results: [{ value: "337K", label: "Instagram followers", detail: "On the label's page on 30 December 2026.", source: { label: "instagram.com/rastahofficial", url: "https://www.instagram.com/rastahofficial/" } }],
  },
];

/** A thing this build may show, or nothing. */
function ready<T extends Pending>(x: T | undefined): T | undefined {
  return x && (DRAFT || !x.waiting) ? x : undefined;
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
    press: ready(s.press),
    feedback: ready(s.feedback),
  };
}

export const stories: Story[] = STORIES.map(cut);
export const leadStories: Story[] = stories.filter((s) => s.lead);

/** Films to play from across the stories: one from each client in turn, then a second. */
export function filmShots(n: number): Shot[] {
  const each = stories.map((s) => (s.shots ?? []).filter((x) => x.film && !x.waiting));
  return [0, 1].flatMap((turn) => each.flatMap((shots) => shots[turn] ?? [])).slice(0, n);
}

/** One frame by its name, out of whichever story it belongs to, with its film and whose it is. */
export const frame = (name: string): Shot | undefined => stories.flatMap((s) => s.shots ?? []).find((x) => x.src === `/work/${name}.jpg`);

/** A film in the home page's row, and whose it is. */
export type RowFilm = { clip: Clip; client: string; field: string };

/** The films in that row, one from each of five clients, by the end of their addresses. */
const ROW = ["v=ealHy50xGIg", "v=VLc98MZRCqw", "v=SfmkLv9GNa8", "v=_Bnds7UrVWM", "/DbI4BNviXEj/"];

export const filmRow: RowFilm[] = ROW.flatMap((end) => stories.flatMap((s) => s.clips.filter((c) => c.url.endsWith(end)).map((clip) => ({ clip, client: s.client, field: s.field }))));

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
