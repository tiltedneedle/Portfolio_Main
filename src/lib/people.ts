import { CUT, FULL, type Shot } from "@/lib/clip";
import { DRAFT, type Pending } from "@/lib/draft";
import { CREW } from "@/lib/examples";

/**
 * The people behind the work.
 *
 * To put someone on the site: add their photograph under public/people, run
 * scripts/display-copies.mjs, name it here and delete the `waiting` note. They
 * go on the live site together: until everyone has a photograph, only the
 * draft shows them.
 */
export type Person = Pending & {
  name: string;
  title?: string;
  bio?: string;
  photo?: { src: string; width: number; height: number };
};

const PEOPLE: Person[] = [
  {
    name: "Zain",
    title: "Strategy",
    bio: "Zain works on what a client should be known for, who needs to hear it, and which ideas are worth their time.",
    waiting: "Photograph to come",
  },
  {
    name: "Yusuf",
    title: "Creative",
    bio: "Yusuf is on set with our clients, from London to Dubai, turning what they know into films people want to watch.",
    photo: { src: "/people/yusuf.jpg", width: 800, height: 800 },
  },
];

export const people: Person[] = DRAFT || PEOPLE.every((p) => !p.waiting) ? PEOPLE : [];

export const TEAM = {
  label: "Who you work with",
  title: "The people behind the work.",
  body: "One in-house team in London and Dubai takes your content from the first idea to the published film: strategists, scriptwriters, videographers and editors.",
} as const;

const LOBBY: Shot = {
  src: "/work/set-lobby.jpg",
  ratio: FULL,
  alt: "On set: a camera operator films a person across the lobby of a building",
  film: { id: "ltzwxUFDov8", title: "Day in the life of a content agency", wide: true },
};
const HANDSHAKE: Shot = {
  src: "/work/studio-handshake.jpg",
  ratio: CUT,
  alt: "Two people smile at the camera beside a row of aircraft windows",
  film: { id: "YDtP0phrDkA", title: "What each client has taught me" },
};

const OFFICE: Shot = {
  src: "/work/studio-office.jpg",
  ratio: FULL,
  alt: "Two people talk at the glass door of an office, one of them holding a camera",
  film: { id: "3cwJauH3GM0", title: "How I make content for billionaires", wide: true },
};

const KITCHEN: Shot = {
  src: "/work/set-kitchen.jpg",
  ratio: CUT,
  alt: "On set: a crew member in a hairnet films people at work in a food kitchen",
  film: { id: "RM_rZ11eO3k", title: "A day in my life making content for billionaires" },
};

/** The team at work, in a row: on the home page and on the studio's own. */
export const AT_WORK = {
  home: [LOBBY, HANDSHAKE, OFFICE],
  about: [CREW, KITCHEN],
} satisfies Record<string, Shot[]>;

/** The studio on its own channel: a frame from each film, and the film behind it. */
export const STUDIO_SHOTS: Shot[] = [
  OFFICE,
  HANDSHAKE,
  {
    src: "/work/studio-jet.jpg",
    ratio: CUT,
    alt: "A person climbs the steps of a dark red jet",
    film: { id: "w01i_-g_jYs", title: "a week in the life at Tilted Needle" },
  },
  LOBBY,
  KITCHEN,
  { src: "/work/studio-table.jpg", ratio: CUT, alt: "Two people lean in over the same table in a restaurant" },
];
