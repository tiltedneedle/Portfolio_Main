"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Honeypot } from "@/components/Honeypot";
import { bookingUrl, CALENDLY } from "@/lib/calendly";
import { HONEYPOT } from "@/lib/honeypot";
import { trackEvent } from "@/lib/track/client";
import { EMAIL, LANDING } from "@/lib/work-with-us";

const F = LANDING.form;

/** The longest the button waits on /api/contact before it opens the calendar. */
const WAIT_MS = 2000;

/**
 * The Work with us panel (styled by .wwu-* in globals.css). Its button opens
 * the studio's Calendly with what was typed already filled in, so nobody
 * types it twice and the company and message arrive with the booking. In the
 * same tab: people come here from Instagram and TikTok bios, whose browsers
 * block or lose a new one.
 *
 * On the way the details go to /api/contact too, so where the site has a
 * mail service the studio also hears from someone who never picks a time.
 * Whatever it answers, the visitor goes on, and `keepalive` lets it finish
 * after the page has gone.
 *
 * Until the scripts load, or without them, the form itself goes to the same
 * calendar: `name`, `email` and `a1` are Calendly's names (lib/calendly).
 */
export function WorkWithUsForm() {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const started = useRef(false);

  // Coming back from the calendar, a browser can show this page exactly as it
  // was left, with the button still waiting.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setBusy(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  function onInput() {
    if (started.current) return;
    started.current = true;
    trackEvent("work-with-us-started");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const field = (k: string) => String(data.get(k) ?? "").trim();
    const name = field("name");
    const email = field("email");
    const company = field("company");
    const message = field("a1");

    setBusy(true);
    trackEvent("work-with-us-booking");
    const told = fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "work", name, email, company, message, trap: field(HONEYPOT) }),
      keepalive: true,
    }).catch(() => undefined);
    await Promise.race([told, new Promise((done) => setTimeout(done, WAIT_MS))]);

    const answer = [company && "Company: " + company, message].filter(Boolean).join("\n");
    window.location.assign(bookingUrl({ name, email, answer }));
  }

  return (
    <section id="contact" className="wwu-panel" aria-labelledby={id + "title"}>
      <div className="wwu-titleline">
        <h2 id={id + "title"}>{F.title}</h2>
        <span className="wwu-rec" aria-hidden="true">
          <i />
        </span>
      </div>

      <form className="wwu-form" method="get" action={CALENDLY} aria-busy={busy || undefined} onInput={onInput} onSubmit={onSubmit}>
        <div className="wwu-field">
          <label htmlFor={id + "name"}>{F.name.label}</label>
          <input
            id={id + "name"}
            name="name"
            type="text"
            autoComplete="name"
            placeholder={F.name.placeholder}
            maxLength={100}
            required
            pattern={String.raw`.*\S.*`}
            readOnly={busy}
          />
        </div>
        <div className="wwu-field">
          <label htmlFor={id + "email"}>{F.email.label}</label>
          <input
            id={id + "email"}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={F.email.placeholder}
            autoCapitalize="off"
            spellCheck={false}
            maxLength={254}
            required
            pattern={String.raw`[^\s@]+@[^\s@.]+(\.[^\s@.]+)+`}
            readOnly={busy}
          />
        </div>
        <div className="wwu-field">
          <label htmlFor={id + "company"}>{F.company.label}</label>
          <input
            id={id + "company"}
            name="company"
            type="text"
            autoComplete="organization"
            placeholder={F.company.placeholder}
            maxLength={150}
            readOnly={busy}
          />
        </div>
        <div className="wwu-field">
          <label htmlFor={id + "message"}>
            {F.message.label} <span>{F.optional}</span>
          </label>
          <textarea id={id + "message"} name="a1" placeholder={F.message.placeholder} rows={3} maxLength={1000} readOnly={busy} />
        </div>
        <Honeypot />
        <button className="wwu-primary" type="submit" disabled={busy} data-track="apply-book">
          {busy ? F.opening : F.book}
        </button>
      </form>

      <p className="wwu-direct">
        {F.direct}{" "}
        <a href={"mailto:" + EMAIL} data-track="apply-email">
          {EMAIL}
        </a>
      </p>
    </section>
  );
}
