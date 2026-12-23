export type FormPayload = {
  /** "work": the Work with us landing page's enquiry (name, email, company, message). */
  type: "contact" | "application" | "enquiry" | "referral" | "work";
  name: string;
  email: string;
  message: string;
  company?: string;
  role?: string;
  experience?: string;
  link?: string;
  /** The apply funnel's phone: the dialling code and the number. */
  code?: string;
  phone?: string;
  /** The apply enquiry's Instagram handle. */
  handle?: string;
  /** The hidden field's value (lib/honeypot). Empty for every real visitor. */
  trap?: string;
};

/**
 * `handedOff` distinguishes "the server accepted and mailed it" from "there is
 * no mail transport, so we opened the visitor's email client". The second is
 * not a send — the visitor still has to press send, and may not — so the UI
 * must not claim the message was delivered.
 */
type Result =
  | { ok: true; handedOff: false }
  /** `draft`: the email as it was handed over, for a form that shows it again. */
  | { ok: true; handedOff: true; draft: { href: string; body: string } }
  | { ok: false; error: string };

type Options = {
  /** The hand-off email's own subject and body (see Letter). */
  letter?: Letter;
  /** The form's own words for a refusal that gives no reason, and for no answer at all. */
  errors?: { failed: string; network: string };
  /** Give up waiting after this long, as no answer at all. */
  timeoutMs?: number;
};

/**
 * How the hand-off email reads when a form writes its own: a subject and a
 * body in the visitor's voice. Without one, the body is the labelled fields.
 */
export type Letter = { subject: string; body: string };

function labelledLines(payload: FormPayload) {
  const lines: string[] = [];
  const add = (label: string, value?: string) => {
    if (value && value.trim()) lines.push(`${label}: ${value.trim()}`);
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
    add("Phone", [payload.code, payload.phone].filter((s) => s && s.trim()).join(" "));
    add("Instagram", payload.handle);
    add("Company or brand", payload.company);
  } else {
    add("Name", payload.name);
    add("Email", payload.email);
    add("Company", payload.company);
  }
  add("Message", payload.message);

  return lines.join("\n");
}

export async function submitForm(payload: FormPayload, { letter, errors, timeoutMs }: Options = {}): Promise<Result> {
  // An older Safari has no AbortSignal.timeout; there the wait is unbounded, as before.
  const signal = timeoutMs && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(timeoutMs) : undefined;
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
    const data = await res.json();

    if (data.ok) return { ok: true, handedOff: false };

    // Server has no mail transport configured — hand off to the user's client.
    if (data.fallback && data.to) {
      const mail = letter ?? { subject: data.subject || "Tilted Needle", body: labelledLines(payload) };
      const href = `mailto:${data.to}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`;
      window.location.href = href;
      return { ok: true, handedOff: true, draft: { href, body: mail.body } };
    }

    return {
      ok: false,
      error:
        data.error ||
        errors?.failed ||
        "Something went wrong. Please email us directly at info@tiltedneedle.com.",
    };
  } catch {
    return {
      ok: false,
      error: errors?.network || "Network error. Please try again or email info@tiltedneedle.com directly.",
    };
  }
}
