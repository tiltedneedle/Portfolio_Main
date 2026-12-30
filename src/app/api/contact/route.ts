import { after, NextResponse } from "next/server";
import { handOver, partsMissed, type Lead } from "@/lib/ghl";
import { toE164 } from "@/lib/phone";

/** Seconds. Long enough to finish telling the CRM after the visitor has had their answer. */
export const maxDuration = 60;

const CONTACT_TO = process.env.CONTACT_TO || "info@tiltedneedle.com";
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const CONTACT_FROM = process.env.CONTACT_FROM;

const SUBJECTS: Record<string, string> = {
  contact: "New enquiry — Tilted Needle",
  application: "New application — Tilted Needle",
  // The apply funnel (/apply): the enquiry from someone whose budget fits,
  // and the referral request from someone whose budget does not.
  enquiry: "New enquiry (apply) — Tilted Needle",
  referral: "Referral request — Tilted Needle",
  // The Work with us landing page: name, email, and an optional company and
  // message. Its button goes on to Calendly, so this one may or may not be
  // followed by a booking.
  work: "New enquiry (Work with us) — Tilted Needle",
  // The strategy call (/book-a-call): sent as the visitor goes on to choose
  // a time, so it too may or may not be followed by a booking.
  call: "New enquiry (strategy call) — Tilted Needle",
};

// The forms a sales lead comes from: what the CRM hears about, and the name
// each goes by there.
const LEADS: Record<string, string> = { call: "strategy call", work: "Work with us", enquiry: "apply page" };

// Longest value we'll accept per field, and the overall body cap.
const MAX_FIELD = { name: 200, email: 320, company: 200, role: 200, experience: 200, link: 2000, message: 5000, phone: 40, code: 8, handle: 100, profile: 300, help: 400, objective: 200, timing: 200, budget: 200, source: 800 };
const MAX_BODY_BYTES = 16 * 1024;

// Per-IP sliding window. In-memory, so it's per server instance — a real
// deployment behind multiple instances should use a shared store.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);

  // Opportunistic cleanup so the map can't grow without bound.
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

// A browser always sends Origin with a POST from a page. One from another
// site's page is refused: this endpoint only serves the site's own forms.
// Requests with no Origin at all (scripts, curl) still meet the limits below.
function fromAnotherSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

// On Vercel the platform overwrites X-Forwarded-For with the real client
// address, so its first entry cannot be forged from outside.
function clientIp(request: Request) {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Digits with the spaces, dashes and brackets people type, at least six of them.
const PHONE_RE = /^\+?[\d\s().-]{6,40}$/;

type Payload = {
  type?: string;
  name?: string;
  email?: string;
  message?: string;
  company?: string;
  role?: string;
  experience?: string;
  link?: string;
  /** A phone number, and the dialling code beside it unless it carries its own. */
  code?: string;
  phone?: string;
  /** The apply enquiry's Instagram handle. */
  handle?: string;
  /** The strategy call's answers, and where the visit came from (lib/source). */
  profile?: string;
  help?: string;
  objective?: string;
  timing?: string;
  budget?: string;
  source?: string;
  /** The hidden field (lib/honeypot). Only bots fill it in. */
  trap?: string;
};

/** The number in the form a phone can dial from anywhere, or as it was typed if it cannot be read. */
function phoneOf(payload: Payload) {
  const [code = "", typed = ""] = [payload.code?.trim(), payload.phone?.trim()];
  return typed && (toE164(code, typed) ?? `${code} ${typed}`.trim());
}

/** What someone sent, a line each: the studio's email and the note in the CRM say the same. */
function linesOf(payload: Payload) {
  const lines: Lead["lines"] = [];
  const add = (label: string, value?: string) => {
    if (value && value.trim()) lines.push([label, value.trim()]);
  };

  if (payload.type === "application") {
    add("Name", payload.name);
    add("Email", payload.email);
    add("Role", payload.role);
    add("Experience", payload.experience);
    add("Portfolio / CV", payload.link);
  } else if (payload.type === "enquiry" || payload.type === "referral") {
    add("Name", payload.name);
    add("Email", payload.email);
    add("Phone", phoneOf(payload));
    add("Instagram", payload.handle);
    add("Company or brand", payload.company);
  } else if (payload.type === "call") {
    add("Name", payload.name);
    add("Email", payload.email);
    add("Phone", phoneOf(payload));
    add("Profile", payload.profile);
    add("Help needed", payload.help);
    add("Main objective", payload.objective);
    add("Timing", payload.timing);
    add("Indicative monthly budget", payload.budget);
    add("Found us through", payload.source);
  } else {
    add("Name", payload.name);
    add("Email", payload.email);
    add("Company", payload.company);
  }
  add("Message", payload.message);

  return lines;
}

function leadOf(payload: Payload, type: string): Lead {
  const said = (field: keyof typeof MAX_FIELD) => payload[field]?.trim() || undefined;
  return {
    form: LEADS[type],
    name: said("name") ?? "",
    email: (said("email") ?? "").toLowerCase(),
    phone: toE164(said("code") ?? "", said("phone") ?? "") ?? undefined,
    company: said("company"),
    answers: { help: said("help"), objective: said("objective"), timing: said("timing"), budget: said("budget"), profile: said("profile") ?? said("handle"), source: said("source") },
    lines: linesOf(payload),
  };
}

/** Sends an email to the studio's inbox. True only once the mail service has taken it. */
async function sendMail(subject: string, text: string, replyTo?: string): Promise<boolean> {
  if (!RESEND_API_KEY || !CONTACT_FROM) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      // A provider that hangs must not hang the visitor: past this the client
      // gets the mailto fallback, which is the same outcome as a 5xx.
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        reply_to: replyTo,
        subject,
        text,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** True at the first yes; false once everyone has said no. */
const anyYes = (asked: Array<Promise<boolean>>) =>
  new Promise<boolean>((done) => {
    for (const one of asked) one.then((yes) => yes && done(true));
    Promise.all(asked).then(() => done(false));
  });

export async function POST(request: Request) {
  if (fromAnotherSite(request)) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 403 });
  }

  if (rateLimited(clientIp(request))) {
    return NextResponse.json(
      { ok: false, error: "Too many messages. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Message too large." }, { status: 413 });
  }

  let payload: Payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  if (typeof payload !== "object" || payload === null) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // A bot filled the hidden field. Answer as if it went, so it learns
  // nothing, and send nothing.
  if (typeof payload.trap === "string" && payload.trap.trim()) {
    return NextResponse.json({ ok: true });
  }

  // Coerce to strings and enforce per-field caps.
  for (const [field, limit] of Object.entries(MAX_FIELD) as Array<
    [keyof typeof MAX_FIELD, number]
  >) {
    const value = payload[field];
    if (value === undefined || value === null) continue;
    if (typeof value !== "string") {
      return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }
    if (value.length > limit) {
      return NextResponse.json(
        { ok: false, error: `That ${field} is too long.` },
        { status: 400 }
      );
    }
  }

  // Own keys only: `in` also accepted inherited names such as "toString",
  // which made the subject a function and the send fail.
  const type = typeof payload.type === "string" && Object.hasOwn(SUBJECTS, payload.type) ? payload.type : "contact";
  const subject = SUBJECTS[type];

  // Applications carry their detail in role/experience/link, and the careers
  // form presents Message as optional; the apply funnel's two forms ask for
  // a phone number instead. So only the contact form requires a message.
  const needsMessage = type === "contact";
  if (
    !payload.name?.trim() ||
    !payload.email?.trim() ||
    (needsMessage && !payload.message?.trim())
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: needsMessage
          ? "Please fill in your name, email, and message."
          : "Please fill in your name and email.",
      },
      { status: 400 }
    );
  }

  if (!EMAIL_RE.test(payload.email.trim())) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  // The apply funnel replies on WhatsApp, so it needs a number it can call.
  if ((type === "enquiry" || type === "referral") && !PHONE_RE.test(payload.phone?.trim() ?? "")) {
    return NextResponse.json({ ok: false, error: "Please enter a phone number we can reach you on." }, { status: 400 });
  }

  // Told to both at once. The visitor goes on at the first yes, since the
  // studio then has their words, and the rest finishes behind them.
  const letter = linesOf(payload)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
  const mail = sendMail(subject, letter, payload.email.trim());
  const crm = LEADS[type] ? handOver(leadOf(payload, type)) : null;
  after(async () => {
    const [missed] = await Promise.all([crm?.missed ?? [], mail]);
    // The team works from the CRM, so a lead that is not there is told to
    // the inbox. Otherwise a key that has run out would go unnoticed.
    if (missed.length)
      await sendMail(
        "Add to GoHighLevel by hand — Tilted Needle",
        `The website could not put all of this enquiry into GoHighLevel. Missing:\n${partsMissed(missed)}\n\n${letter}\n\nIf this keeps happening, the website's key may have run out or been switched off. In GoHighLevel, look under Settings, Private Integrations.`
      );
  });

  // With neither, the client falls back to a mailto: link, so the enquiry
  // still reaches us rather than silently failing.
  if (await anyYes([mail, crm?.saved ?? Promise.resolve(false)])) return NextResponse.json({ ok: true });
  return NextResponse.json({ ok: false, fallback: true, to: CONTACT_TO, subject });
}
