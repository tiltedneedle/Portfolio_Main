import "server-only";

/**
 * Hands an enquiry to GoHighLevel, the studio's CRM: the person, their answers
 * in fields of their own, a note with everything they wrote, a place at the
 * start of the sales pipeline, and last of all a tag. The team's alert starts
 * on the tag, so it goes on once there is something to read.
 *
 * Two variables on the Vercel project switch it on (README, GoHighLevel):
 * GHL_TOKEN is the key, GHL_SETUP says which pipeline, stage and fields.
 * Without the key nothing is sent, and the enquiry goes by email alone.
 *
 * What someone wrote never goes into a log: only the step that failed and how.
 */

const API = "https://services.leadconnectorhq.com";
const TAG = "website-enquiry";
/** The longest one call may take, and all of them together: the route has a minute, and may have to write to the studio afterwards. */
const PATIENCE_MS = 8000;
const IN_ALL_MS = 35_000;

/** The six questions that have a field on the contact, and the key GoHighLevel gives a field of that name. */
const FIELDS = {
  help: "website_help_needed",
  objective: "website_objective",
  timing: "website_timing",
  budget: "website_budget",
  profile: "website_profile",
  source: "website_source",
};

export type Lead = {
  /** Which form, for the note's title. */
  form: string;
  name: string;
  email: string;
  /** In the international form (lib/phone). Left out when there is none, or none that can be read. */
  phone?: string;
  company?: string;
  answers: Partial<Record<keyof typeof FIELDS, string>>;
  /** Everything they sent, a line each, for the note. */
  lines: Array<[label: string, value: string]>;
};

/** What did not reach GoHighLevel, in the words the studio's own email uses. */
const PARTS = {
  contact: "the person, or anything they wrote",
  answers: "their answers in the website fields (the note has them)",
  note: "the note with everything they wrote",
  pipeline: "their place in the pipeline",
  tag: "the tag that alerts the team",
};
export type Part = keyof typeof PARTS;
export const partsMissed = (missed: Part[]) => missed.map((p) => "- " + PARTS[p]).join("\n");

type Json = Record<string, unknown>;
type Contact = { id: string; email?: string | null; phone?: string | null; firstName?: string | null; lastName?: string | null };

/** An answer from GoHighLevel that was not a yes. Holds its status and code, never its words: they can repeat what a visitor typed. */
class Refused extends Error {
  /** It already has one of these. */
  readonly twin: boolean;
  constructor(
    readonly status: number,
    told: string
  ) {
    super([status, /"code"\s*:\s*"([A-Z][A-Z0-9_]{2,60})"/.exec(told)?.[1]].filter(Boolean).join(" "));
    this.twin = /duplicate/i.test(told);
  }
  /** Refused for what was in it, not for who asked or when. */
  get contents() {
    return this.status === 400 || this.status === 422;
  }
}

/** "pipeline=abc stage=def help=ghi …", in any order. A JSON object reads the same. */
function readSetup(): Record<string, string | undefined> {
  return Object.fromEntries([...(process.env.GHL_SETUP ?? "").matchAll(/([a-z]+)"?\s*[=:]\s*"?([\w-]+)/g)].map((m) => [m[1], m[2]]));
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Once more, if it was busy, broken or did not answer. Every step looks before it adds, so a second go adds nothing twice. */
async function twice<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (e) {
    const busy = e instanceof Refused && e.status === 429;
    if (e instanceof Refused && !busy && e.status < 500) throw e;
    await pause(busy ? 10_000 : 1500); // its limit is counted over ten seconds
    return work();
  }
}

/**
 * Starts at once and never throws. `saved` turns true as soon as the person
 * and what they wrote are in; `missed` lists what did not get there, once it
 * has all been tried. Null when GoHighLevel is not set up.
 */
export function handOver(lead: Lead): { saved: Promise<boolean>; missed: Promise<Part[]> } | null {
  const key = process.env.GHL_TOKEN?.trim();
  if (!key) return null;
  const setup = readSetup();
  const until = Date.now() + IN_ALL_MS;
  const missed: Part[] = [];

  /** One call. With two addresses, the second is tried where the first does not exist: some of theirs need the slash at the end, whatever the guide says. */
  async function ask(method: string, paths: string | string[], body?: Json): Promise<Json> {
    let no: Refused | undefined;
    for (const path of [paths].flat()) {
      const res = await fetch(API + path, {
        method,
        headers: { Authorization: `Bearer ${key}`, Version: "v4", Accept: "application/json", ...(body && { "Content-Type": "application/json" }) },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(Math.max(1, Math.min(PATIENCE_MS, until - Date.now()))),
        cache: "no-store",
        redirect: "error",
      });
      const told = await res.text();
      if (res.ok) return told ? (JSON.parse(told) as Json) : {};
      no = new Refused(res.status, told);
      if (res.status !== 404) break;
    }
    throw no;
  }

  /**
   * Writes a contact, or as much of it as will be taken: `extras` are left out
   * one by one, then together, if GoHighLevel will not have them. A phone
   * number it cannot read must not cost the studio the lead.
   */
  async function write(method: string, path: string, sure: Json, extras: Json): Promise<Json> {
    const names = Object.keys(extras);
    const without = [[], ...names.map((n) => [n]), ...(names.length > 1 ? [names] : [])];
    let no: unknown;
    for (const out of without) {
      const body = { ...sure, ...Object.fromEntries(Object.entries(extras).filter(([n]) => !out.includes(n))) };
      try {
        const answer = Object.keys(body).length ? await ask(method, path, body) : {};
        if (out.length) console.error("contact: GoHighLevel would not take the " + out.join(" or the "));
        if (out.includes("customFields")) missed.push("answers");
        return answer;
      } catch (e) {
        if (!(e instanceof Refused && e.contents)) throw e;
        no = e;
      }
    }
    throw no;
  }

  /** Someone it already knows, by email first and then by phone. */
  async function known(): Promise<Contact | null> {
    const look = async (by: string, value: string) => (await ask("GET", `/contacts/search/duplicate?${by}=${encodeURIComponent(value)}`)).contact as Contact | null;
    const [byEmail, byPhone] = await Promise.all([look("email", lead.email), lead.phone ? look("number", lead.phone).catch(() => null) : null]);
    return byEmail ?? byPhone;
  }

  /** The person: new, or the one it knows with these answers put on. Nothing else about someone it knows is touched. */
  async function person(): Promise<{ id: string; old: boolean }> {
    const [firstName, ...rest] = lead.name.split(/\s+/);
    const lastName = rest.join(" ") || undefined;
    const customFields = (Object.keys(FIELDS) as Array<keyof typeof FIELDS>)
      .filter((q) => lead.answers[q])
      .map((q) => ({ ...(setup[q] ? { id: setup[q] } : { key: FIELDS[q] }), fieldValue: lead.answers[q] }));
    const answers = customFields.length ? { customFields } : {};

    const old = await known();
    if (old?.id) {
      // A gap is filled in only where the answer can be trusted to show one.
      const whole = "email" in old || "phone" in old;
      const nameless = whole && !old.firstName && !old.lastName;
      await write("PATCH", "/contacts/" + old.id, nameless ? { firstName, lastName } : {}, { ...(lead.phone && whole && !old.phone && { phone: lead.phone }), ...answers });
      return { id: old.id, old: true };
    }
    const made = await write("POST", "/contacts", { firstName, lastName, email: lead.email, companyName: lead.company, source: "Website" }, { ...(lead.phone && { phone: lead.phone }), ...answers });
    return { id: (made.contact as Contact).id, old: false };
  }

  /** What they wrote, whole. A note is a small page of HTML, so what was typed is made safe for one. */
  async function note(contact: string) {
    const safe = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
    await ask("POST", ["/notes/", "/notes"], {
      title: "Website enquiry: " + lead.form,
      body: lead.lines.map(([label, value]) => `<p><strong>${safe(label)}:</strong> ${safe(value)}</p>`).join(""),
      relations: [{ objectKey: "contact", recordId: contact }],
    });
  }

  /** A place at the start of the pipeline, unless they have an open one there. Who looks after it is GoHighLevel's to decide. */
  async function place(contact: string) {
    if (!setup.pipeline) return;
    const query = new URLSearchParams({ contactId: contact, pipelineId: setup.pipeline, status: "open" });
    const there = (await ask("GET", "/opportunities/search?" + query)).opportunities as Array<{ contactId?: string; contact?: { id?: string } }> | undefined;
    if (there?.some((o) => (o.contactId ?? o.contact?.id) === contact)) return;
    const add = (stage?: string) =>
      ask("POST", ["/opportunities/", "/opportunities"], { pipelineId: setup.pipeline, pipelineStageId: stage, contactId: contact, name: lead.name, status: "open", source: "Website" });
    try {
      await add(setup.stage);
    } catch (e) {
      if (!(e instanceof Refused && e.contents)) throw e;
      if (e.twin) return; // one a contact, and theirs is already there: the team moves it, not the website
      await add(); // the stage has gone or been swapped: the pipeline's first one, then
    }
  }

  /** The tag, last. On someone who has it from before it comes off first, or the alert would not start again. */
  async function tag(contact: string, old: boolean) {
    const tags = { tags: [TAG] };
    if (old) await ask("POST", `/contacts/${contact}/tags/remove`, tags).catch(() => undefined);
    await ask("POST", `/contacts/${contact}/tags`, tags);
  }

  const step = async <T>(part: Part, work: () => Promise<T>): Promise<T | null> => {
    try {
      return await twice(work);
    } catch (e) {
      missed.push(part);
      console.error(`contact: GoHighLevel, ${part}: ${e instanceof Refused ? e.message : "no answer"}`);
      return null;
    }
  };

  const written = (async () => {
    const contact = await step("contact", person);
    if (contact) await step("note", () => note(contact.id));
    return contact;
  })();
  return {
    saved: written.then((contact) => !!contact && !missed.includes("note")),
    missed: written.then(async (contact) => {
      if (contact) {
        await step("pipeline", () => place(contact.id));
        await step("tag", () => tag(contact.id, contact.old));
      }
      return missed;
    }),
  };
}
