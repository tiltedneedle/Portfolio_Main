"use client";

import { useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import { ApplyLink } from "@/components/ApplyLink";
import { Honeypot } from "@/components/Honeypot";
import { HONEYPOT } from "@/lib/honeypot";
import { submitForm } from "@/lib/submit-form";
import { EASE_OUT_EXPO, SETTLED, lifted } from "@/lib/design-tokens";
import { ENQUIRY, REFERRAL } from "@/lib/apply-data";
import { DIAL_CODES } from "@/lib/phone";
import { trackEvent } from "@/lib/track/client";

/**
 * The apply funnel's two forms, one component: the enquiry from someone
 * whose budget fits (name, email, phone, Instagram, brand, goals) and the
 * referral request from someone whose does not (name, email, phone). The
 * words are the old apply site's (lib/apply-data); the fields are the
 * booking form's (.ask-input). The phone is a dialling code and a number,
 * because the studio replies on WhatsApp. "Back" is a cut to the question.
 */

export function ApplyForm({ kind }: { kind: "enquiry" | "referral" }) {
  const copy = kind === "enquiry" ? ENQUIRY : REFERRAL;
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  // The mailto fallback is a hand-off, not a send. Say so rather than claiming delivery.
  const [handedOff, setHandedOff] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) || "").trim();
    const result = await submitForm({
      type: kind,
      name: [field("first"), field("last")].filter(Boolean).join(" "),
      email: field("email"),
      code: field("code"),
      phone: field("phone"),
      handle: field("handle"),
      company: field("company"),
      message: field("message"),
      trap: String(data.get(HONEYPOT) || ""),
    });
    setSubmitting(false);
    if (result.ok) {
      setHandedOff(result.handedOff);
      setSent(true);
      // The site's own analytics: the funnel's last step. A mailto hand-off
      // is counted apart, since nothing has been sent yet.
      trackEvent(kind + (result.handedOff ? "-handed-off" : "-sent"));
    } else setError(result.error);
  };

  return (
    <AnimatePresence mode="wait">
      {sent ? (
        <m.div
          key="success"
          role="status"
          initial={lifted(16, reduced)}
          animate={SETTLED}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="py-6"
        >
          <h2 className="display text-[clamp(48px,6vw,88px)]">
            {handedOff ? (
              <span>
                Almost <span className="em-serif">there.</span>
              </span>
            ) : kind === "enquiry" ? (
              <span>
                Enquiry <span className="em-serif">sent.</span>
              </span>
            ) : (
              <span>
                Request <span className="em-serif">sent.</span>
              </span>
            )}
          </h2>
          <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-[color:var(--ink-mid)]">
            {handedOff
              ? "Your email app has opened with the message ready. Send it and a member of the team will be in touch within one working day."
              : "A member of the team will be in touch within one working day."}
          </p>
          {/* CutLink sends "/" to www from the subdomain (lib/apply-host) */}
          <CutLink href="/" className="slate-link mt-10 inline-block text-[13px] text-[color:var(--ink)]" data-cursor="Cut">
            &larr; Back to the site
          </CutLink>
        </m.div>
      ) : (
        <m.form
          key="form"
          onSubmit={onSubmit}
          initial={lifted(16, reduced)}
          animate={SETTLED}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2"
        >
          <Honeypot />
          <div>
            <label htmlFor="ap-first" className="ask-label">
              Name
            </label>
            <input id="ap-first" name="first" type="text" required autoComplete="given-name" placeholder="Alex" className="ask-input" />
          </div>
          <div>
            <label htmlFor="ap-last" className="ask-label">
              Last name
            </label>
            <input id="ap-last" name="last" type="text" required autoComplete="family-name" placeholder="Whitfield" className="ask-input" />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="ap-email" className="ask-label">
              Email
            </label>
            <input id="ap-email" name="email" type="email" required autoComplete="email" placeholder="alex@brand.com" className="ask-input" />
          </div>
          <div className="grid grid-cols-[minmax(0,7.5rem)_1fr] gap-x-3 md:col-span-2 md:grid-cols-[minmax(0,11rem)_1fr] md:gap-x-10">
            <div>
              <label htmlFor="ap-code" className="ask-label">
                Code
              </label>
              {/* The closed box shows flag and code, as the old form did;
                  the country is in the open list (the box is too narrow
                  for "United Kingdom", and the flag may draw as "GB"). */}
              <select id="ap-code" name="code" required defaultValue="+44" autoComplete="tel-country-code" aria-label="Country code" className="ask-input">
                {DIAL_CODES.map((c) => (
                  <option key={c.country} value={c.code} label={`${c.flag} ${c.code}`}>
                    {c.flag} {c.code} {c.country}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ap-phone" className="ask-label">
                Phone number
              </label>
              <input id="ap-phone" name="phone" type="tel" required autoComplete="tel-national" inputMode="tel" placeholder="7700 900123" className="ask-input" />
            </div>
          </div>
          {kind === "enquiry" && (
            <>
              <div>
                <label htmlFor="ap-handle" className="ask-label">
                  Instagram handle
                </label>
                <input id="ap-handle" name="handle" type="text" autoComplete="off" placeholder="@yourbrand" className="ask-input" />
              </div>
              <div>
                <label htmlFor="ap-company" className="ask-label">
                  Company or brand
                </label>
                <input id="ap-company" name="company" type="text" autoComplete="organization" placeholder="Brand name" className="ask-input" />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="ap-message" className="ask-label">
                  What are you looking to achieve?
                </label>
                <textarea id="ap-message" name="message" rows={4} placeholder="A few lines on your goals" className="ask-input" />
              </div>
            </>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-2 md:col-span-2">
            <button type="submit" disabled={submitting} className="pill pill-solid px-8 py-3.5 text-[15px] disabled:opacity-60">
              {submitting ? "Sending" : copy.button}
            </button>
            <span className={submitting ? "lamp" : "hidden"} aria-hidden="true" />
            <ApplyLink step="" className="slate-link text-[13px]">
              &larr; Back
            </ApplyLink>
            <p aria-live="polite" className="text-[13px] text-[color:var(--tally-ink)]">
              {error}
            </p>
          </div>
          {kind === "enquiry" && <p className="mono text-[color:var(--ink-mid)] md:col-span-2">{ENQUIRY.note}</p>}
        </m.form>
      )}
    </AnimatePresence>
  );
}
