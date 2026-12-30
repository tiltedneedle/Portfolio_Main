import { PLATFORM_LABEL, published, type Published } from "@/lib/published";
import type { Clip } from "@/lib/clip";
import { stories, storyOf, type Story } from "@/lib/stories";
import type { FeedItem } from "@/components/tn/home/Reels";

/**
 * The pages' data, built on the server from the site's own files, so each
 * page's script carries only the fields it draws.
 */

/** One published film from each client, as a phone's feed. */
export function feedItems(): FeedItem[] {
  return stories.flatMap((s) => {
    const clip = s.clips.find((c) => c.shape !== "wide");
    return clip ? [{ thumb: clip.still, client: s.client, platform: clip.platform }] : [];
  });
}

// Frames with another company's name, a caption or an operation filling them:
// fine in the library, too loud on a wall. The first eight characters of the
// post's id.
const NOT_ON_THE_WALL = new Set(["32b64728", "ea1da1de", "06360d09", "129621fd", "68081e43", "507e35a4", "a799227f", "d13f806b", "a2ab50e5", "4684038a", "50898542", "ad9abb0c", "fe1e6453"]);

/**
 * Stills for the wall on /services: each film once, however many places it was
 * posted, and each client in turn. Only the studio's own cached stills, which
 * never expire.
 */
export function wallStills(n: number): string[] {
  const seen = new Set<string>();
  const byClient = new Map<string, string[]>();
  for (const p of published) {
    if (!p.vertical || !p.thumb.includes(".supabase.co/")) continue;
    const film = p.id.slice(0, 8);
    // the same film's title often differs after its first words
    const name = p.title.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 20);
    const had = seen.has(film) || seen.has(name);
    seen.add(film).add(name);
    // one kept off takes its copies on other platforms with it
    if (had || NOT_ON_THE_WALL.has(film)) continue;
    byClient.set(p.client, [...(byClient.get(p.client) ?? []), p.thumb]);
  }
  const out: string[] = [];
  for (let turn = 0; out.length < n; turn++) {
    const round = [...byClient.values()].flatMap((stills) => stills[turn] ?? []);
    if (!round.length) break;
    out.push(...round);
  }
  return out.slice(0, n);
}

/* ---------------------------------------------------------- the library */

export type LibraryFilm = {
  id: string;
  client: string;
  title: string;
  thumb: string;
  wide: boolean;
  /** Its id on YouTube, when it can play on the page. */
  videoId?: string;
  /** Where it was published: a film with no `videoId` opens there. */
  url: string;
  platform: string;
  posted: string;
  /** Its client's case study, by its slug. */
  story?: string;
};

/** Whose films the library holds, in the order they take turns, and the name each goes by here. The studio's own channels are not in it. */
const LIBRARY_CLIENTS: Record<string, string> = {
  "The Jet Business": "The Jet Business",
  Entree: "Entree",
  EuroEyes: "EuroEyes",
  "Ameerh Naran": "Ameerh Naran",
  "Delfino Mayfair": "Delfino Mayfair",
  "Alex Evagora": "Alex Evagora",
  "Frankie Mardell": "Trilogy Jewellers",
  "Ohana Developments": "Ohana Development",
  "Ahmed Amwell": "Ahmed Amwell",
};

// A client with accounts in two languages leads with the English ones.
const ENGLISH_FIRST = new Set(["EuroEyesUK", "euroeyesuk", "laser.eye.clinic"]);
const filmOf = (p: Published) => p.id.slice(0, 8);
const inEnglish = (p: Published) => p.client !== "EuroEyes" || ENGLISH_FIRST.has(p.handle);

// Of one film's copies, the one that can play here, then the one that is easiest to open.
const BEST: Published["platform"][] = ["youtube_shorts", "youtube", "instagram", "tiktok"];

// Chosen by eye to lead: these go first, in this order, in their client's turn.
// The first eight characters of a post's id are the film's, on every platform.
const LEADS = [
  ...["b608519b", "1319c1a1", "15c68f14"], // The Jet Business
  ...["e62e6206", "1cec28aa", "27d85a0b"], // Entree
  ...["e0ce81e0", "3e01ac70", "dc1d7828"], // EuroEyes, upright
  ...["da67a10a", "6e8921ac", "49ae7f75"], // and wide
  ...["9e276e90", "bedc816d", "ae33c53b"], // Ameerh Naran, upright
  ...["5627518c", "bd24594d", "11418021"], // and wide
  ...["803ec785", "e5d84762", "fdce713e"], // Delfino Mayfair
  ...["6cffa623", "873477e7", "3ccc1880"], // Alex Evagora
  ...["68081e43", "507e35a4", "129621fd"], // Trilogy Jewellers
  ...["a799227f", "4d899172"], // Ohana Development
];
// And these last: a frame its words fill, or one that is mostly dark or blurred.
const LAST = new Set(["50898542", "ad9abb0c", "06360d09", "2d6dec69", "9089ec61", "47616bdf", "56e6e85c"]);
// Not here at all: one piece of news posted three times is in once, a still with nothing on it is no picture,
// and one is led by a picture of somebody the studio does not work for.
const LEFT_OUT = new Set(["ce65f597", "1f0ccd02", "3505ca31", "06360d09"]);

// Accounts named inside a sentence, by the names they go by. Any other is dropped.
const ACCOUNTS: Record<string, string> = { thejetbusiness: "The Jet Business", flexjet: "Flexjet", stevevarsano: "Steve Varsano", areteyachts: "Arete & Co", european: "European" };

/** A title as it was published, without the hashtags and the emoji in it, and with accounts as names. */
function plainTitle(title: string) {
  const plain = title
    .replace(/@([\p{L}\p{N}_]+)/gu, (_, name: string) => ACCOUNTS[name.toLowerCase()] ?? "")
    .replace(/#\p{L}[\p{L}\p{N}_]*/gu, "")
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u{1F1E6}-\u{1F1FF}\u{E0020}-\u{E007F}\u200D\u20E3\uFE0F\uFFFD]/gu, "")
    .replace(/\s+/g, " ")
    .replace(/ ([,.!?]+)(?=(\S)?)/g, (_, stop: string, next?: string) => stop + (next ? " " : ""))
    .trim();
  return plain.length > 96 ? plain.slice(0, 96).replace(/\s+\S*$/, "") + "…" : plain;
}

/**
 * The films made for clients, each once however many places it went out:
 * upright ones, then wide ones, and in each the clients in turn, so no one of
 * them fills the board. A client's go the ones chosen to lead, then the newest
 * first; the ones with no words to go by, and those kept for last, after them.
 */
export function libraryFilms(): LibraryFilm[] {
  return [...inTurn(true), ...inTurn(false)];
}

/**
 * Films to stand under a client's story: the ones written into it, made up to
 * `n` with upright ones out of the library, the ones that play here first.
 * None that is among the story's frames already, as a film or as a picture.
 */
export function storyFilms(story: Story, n: number): Clip[] {
  const shown = new Set([...(story.shots ?? []).map((s) => s.film?.id), ...story.clips.map((c) => c.id)]);
  const own = story.clips.filter((c) => !(story.shots ?? []).some((s) => s.src === c.still || (c.id && s.film?.id === c.id)));
  const urls = new Set(story.clips.map((c) => c.url));
  const more = inTurn(true)
    .filter((f) => f.story === story.slug && f.title && !urls.has(f.url) && !(f.videoId && shown.has(f.videoId)))
    .sort((a, b) => Number(!a.videoId) - Number(!b.videoId))
    .map((f): Clip => ({ id: f.videoId, url: f.url, platform: f.platform, title: f.title, posted: f.posted, still: f.thumb, of: { client: story.client, story: story.slug } }));
  return [...own, ...more].slice(0, Math.max(n, own.length));
}

/** Whether a client has films in the library to go on to. */
export const inLibrary = (story: Story) => Object.values(LIBRARY_CLIENTS).includes(story.client);

function inTurn(vertical: boolean): LibraryFilm[] {
  const byClient = new Map<string, Published[][]>(Object.keys(LIBRARY_CLIENTS).map((c) => [c, []]));
  const seen = new Map<string, Published[]>();
  for (const p of [...published].sort((a, b) => (a.posted < b.posted ? 1 : a.posted > b.posted ? -1 : 0))) {
    const films = byClient.get(p.client);
    if (!films || p.vertical !== vertical || LEFT_OUT.has(filmOf(p))) continue;
    // the same film's title often differs after its first words
    const key = [p.client, p.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "").slice(0, 20)].join("|");
    const film = seen.get(key);
    if (film) film.push(p);
    else {
      const copies = [p];
      seen.set(key, copies);
      films.push(copies);
    }
  }
  const rank = (copies: Published[]) => {
    const lead = LEADS.findIndex((id) => copies.some((p) => filmOf(p) === id));
    if (lead >= 0) return lead - LEADS.length;
    if (copies.some((p) => LAST.has(filmOf(p)))) return 4;
    return (inEnglish(copies[0]) ? 0 : 1) + (plainTitle(copies[0].title) ? 0 : 2);
  };
  const turns = [...byClient.values()].map((films) => [...films].sort((a, b) => rank(a) - rank(b)));
  const out: LibraryFilm[] = [];
  for (let turn = 0; turns.some((films) => films[turn]); turn++)
    for (const films of turns) {
      const copies = films[turn];
      if (!copies) continue;
      const best = [...copies].sort((a, b) => BEST.indexOf(a.platform) - BEST.indexOf(b.platform))[0];
      out.push({
        id: best.id,
        client: LIBRARY_CLIENTS[best.client],
        title: plainTitle(best.title),
        thumb: best.thumb,
        wide: !best.vertical,
        videoId: best.videoId ?? undefined,
        url: best.url,
        platform: PLATFORM_LABEL[best.platform],
        posted: best.posted,
        story: storyOf(LIBRARY_CLIENTS[best.client]),
      });
    }
  return out;
}
