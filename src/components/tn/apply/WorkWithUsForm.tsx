"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Honeypot } from "@/components/Honeypot";
import { HONEYPOT } from "@/lib/honeypot";
import { submitForm, type Letter } from "@/lib/submit-form";
import { trackEvent } from "@/lib/track/client";
import { EMAIL, LANDING } from "@/lib/work-with-us";

const F = LANDING.form;
const SENT = LANDING.sent;
const DRAFT = LANDING.draft;

type Enquiry = { name: string; email: string; company: string; message: string };

/** What the panel shows: the form, the thanks, or the email ready to send. */
type Shown = { kind: "form" } | { kind: "sent"; email: string } | { kind: "draft"; href: string; body: string };

/** The email the visitor's app opens with, worded as the landing page wrote it. */
function letterFor(e: Enquiry): Letter {
  const W = LANDING.letter;
  const lines = [W.greeting, "", e.message || W.noMessage, "", e.name];
  if (e.company) lines.push(e.company);
  lines.push(e.email);
  return { subject: W.subject + (e.company ? " | " + e.company : ""), body: lines.join("\r\n") };
}

/**
 * The Work with us panel (styled by .wwu-* in globals.css): four fields, sent
 * to /api/contact. Where the site has no mail service, the visitor's email
 * app opens with the enquiry written out, and the panel keeps a copy to send
 * by hand. Without JavaScript the form itself is a mailto.
 *
 * The form stays mounted under the thanks, so "Edit details" brings back
 * what was typed. The tracker hears when someone starts, sends, is handed to
 * email, or is refused; never what they typed.
 */
export function WorkWithUsForm() {
  const id = useId();
  const [shown, setShown] = useState<Shown>({ kind: "form" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copyLabel, setCopyLabel] = useState<string>(DRAFT.copy);
  const started = useRef(false);
  const back = useRef(false);
  const panel = useRef<HTMLElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const copyField = useRef<HTMLTextAreaElement>(null);

  // The thanks takes focus, so it is read out; if it opened above the screen
  // (a long form on a phone, sent from its foot), the panel comes into view.
  useEffect(() => {
    if (shown.kind === "form") {
      if (back.current) nameField.current?.focus();
      back.current = false;
      return;
    }
    const el = confirmation.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 80) panel.current?.scrollIntoView({ block: "start" });
  }, [shown]);

  function onInput() {
    if (error) setError(null);
    if (!started.current) {
      started.current = true;
      trackEvent("work-with-us-started");
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (busy || !form.reportValidity()) return;
    const data = new FormData(form);
    const field = (k: string) => String(data.get(k) ?? "").trim();
    const enquiry: Enquiry = { name: field("name"), email: field("email"), company: field("company"), message: field("message") };

    setError(null);
    setBusy(true);
    const result = await submitForm(
      { type: "work", ...enquiry, trap: String(data.get(HONEYPOT) ?? "") },
      { letter: letterFor(enquiry), errors: LANDING.errors, timeoutMs: 15000 }
    );
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      trackEvent("work-with-us-error");
      return;
    }
    if (result.handedOff) {
      trackEvent("work-with-us-handed-off");
      setCopyLabel(DRAFT.copy);
      setShown({ kind: "draft", ...result.draft });
    } else {
      trackEvent("work-with-us-sent");
      form.reset();
      started.current = false;
      setShown({ kind: "sent", email: enquiry.email });
    }
  }

  async function copy() {
    const box = copyField.current;
    if (!box) return;
    try {
      await navigator.clipboard.writeText(box.value);
      setCopyLabel(DRAFT.copied);
    } catch {
      box.focus();
      box.select();
      setCopyLabel(document.execCommand("copy") ? DRAFT.copied : DRAFT.selectCopy);
    }
  }

  function showForm() {
    back.current = true;
    setShown({ kind: "form" });
  }

  return (
    <section ref={panel} id="contact" className="wwu-panel" aria-labelledby={id + "title"}>
      <div className="wwu-titleline">
        <h2 id={id + "title"}>{F.title}</h2>
        <span className="wwu-rec" aria-hidden="true">
          <i />
        </span>
      </div>

      <form
        className="wwu-form"
        method="post"
        action={"mailto:" + EMAIL}
        encType="text/plain"
        hidden={shown.kind !== "form"}
        aria-busy={busy || undefined}
        onInput={onInput}
        onSubmit={onSubmit}
      >
        <div className="wwu-field">
          <label htmlFor={id + "name"}>{F.name.label}</label>
          <input
            ref={nameField}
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
          <label htmlFor={id + "company"}>
            {F.company.label} <span>{F.optional}</span>
          </label>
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
          <textarea id={id + "message"} name="message" placeholder={F.message.placeholder} rows={3} maxLength={1000} readOnly={busy} />
        </div>
        <Honeypot />
        <p className="wwu-error" role="alert" hidden={!error}>
          {error}
        </p>
        <button className="wwu-primary" type="submit" disabled={busy} data-track="apply-send">
          {busy ? F.sending : F.send}
        </button>
      </form>

      {shown.kind !== "form" && (
        <div ref={confirmation} className="wwu-confirmation" role="status" tabIndex={-1}>
          <h3>{shown.kind === "sent" ? SENT.title : DRAFT.title}</h3>
          <p>{shown.kind === "sent" ? SENT.detail(shown.email) : DRAFT.detail}</p>
          {shown.kind === "draft" && (
            <div>
              <label htmlFor={id + "copy"} className="sr-only">
                {DRAFT.label}
              </label>
              <textarea ref={copyField} id={id + "copy"} className="wwu-copytext" readOnly rows={5} value={shown.body} />
              <a className="wwu-primary" href={shown.href} data-track="apply-open-email">
                {DRAFT.open}
              </a>
              <button type="button" className="wwu-quiet" onClick={copy} data-track="apply-copy">
                {copyLabel}
              </button>
            </div>
          )}
          <button type="button" className="wwu-quiet" onClick={showForm} data-track={shown.kind === "sent" ? "apply-again" : "apply-edit"}>
            {shown.kind === "sent" ? SENT.again : DRAFT.edit}
          </button>
        </div>
      )}

      <p className="wwu-direct">
        {F.direct}{" "}
        <a href={"mailto:" + EMAIL} data-track="apply-email">
          {EMAIL}
        </a>
      </p>
      <noscript>
        <p className="wwu-direct">{F.noscript}</p>
      </noscript>
    </section>
  );
}
