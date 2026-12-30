import { CUT, FULL, type Shot } from "@/lib/clip";
import { CREW } from "@/lib/examples";

/** The people behind the work, as a team: the line about it, and frames of it at work. */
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
