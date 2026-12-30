"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Honeypot } from "@/components/Honeypot";
import { Calendar, letterTo } from "@/components/tn/call/Calendar";
import { Phone } from "@/components/tn/call/Phone";
import { Held } from "@/components/tn/Held";
import { CALENDAR, CARRIES_ANSWERS, loadCalendar, type Visitor } from "@/lib/calendar";
import type { EnquiryOptions } from "@/lib/enquiry";
import { HONEYPOT } from "@/lib/honeypot";
import { toE164 } from "@/lib/phone";
import { sourceLine, visitSource } from "@/lib/source";
import { EMAIL } from "@/lib/tn";
import { trackEvent } from "@/lib/track/client";
import { cn, scrollBehavior } from "@/lib/utils";

const STEPS = ["About you", "What you need", "Choose a time"];

/** The longest the last step waits on the studio's inbox before it goes on. */
const WAIT_MS = 4000;

type Step = 0 | 1 | 2;
/** What became of the answers: "yes" only once the studio's own system said so. */
type Sent = "no" | "sending" | "yes" | "unconfirmed";

/**
 * Booking a call: who you are, what you need, then a time. The answers go to
 * the studio as the calendar opens, and into the calendar's own question if it
 * has one, so they arrive with the booking whatever happens to the first. The
 * page says the answers have arrived, and that a call is booked, only when the
 * system concerned has said so.
 *
 * All three steps stay in the page, so going back keeps what was typed. If the
 * page's script has not arrived, the form's own address takes the visitor to
 * the same calendar, as Work with us does.
 */
export function CallFlow({ options }: { options: EnquiryOptions }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const heads = useRef<(HTMLHeadingElement | null)[]>([]);
  const [step, setStep] = useState<Step>(0);
  const [wrong, setWrong] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Sent>("no");
  const [who, setWho] = useState<Visitor | null>(null);
  const [booked, setBooked] = useState(false);
  const started = useRef(false);
  const moved = useRef(false);
  const last = useRef("");

  // A new step starts at its own heading, for a screen reader and the eye.
  useEffect(() => {
    if (!moved.current) return;
    const h = heads.current[step];
    h?.focus({ preventScroll: true });
    form.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  }, [step]);

  const go = (to: Step) => {
    moved.current = true;
    setStep(to);
  };

  const read = () => {
    const d = new FormData(form.current!);
    const one = (k: string) => String(d.get(k) ?? "").trim();
    return { name: one("name"), email: one("email"), code: one("code"), phone: one("phone"), profile: one("profile"), help: d.getAll("help").map(String), objective: one("objective"), timing: one("timing"), budget: one("budget"), note: one("note"), trap: one(HONEYPOT) };
  };

  /** Shows what is missing beside each question, and goes to the first. */
  const refuse = (problems: Record<string, string>) => {
    setWrong(problems);
    const first = Object.keys(problems)[0];
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !!first;
  };

  function onInput(e: FormEvent<HTMLFormElement>) {
    if (!started.current) {
      started.current = true;
      trackEvent("call-form-started");
    }
    const field = (e.target as HTMLInputElement).name;
    const name = field === "code" ? "phone" : field;
    if (wrong[name]) setWrong((was) => Object.fromEntries(Object.entries(was).filter(([k]) => k !== name)));
  }

  function next() {
    const a = read();
    const problems: Record<string, string> = {};
    if (!a.name) problems.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a.email)) problems.email = "Please enter an email address we can reply to.";
    if (a.phone && !toE164(a.code, a.phone)) problems.phone = "Please check this number, or leave it empty.";
    if (refuse(problems)) return;
    trackEvent("call-form-about-you");
    go(1);
    // The calendar is one step away: fetch it now, so it opens at once.
    loadCalendar().catch(() => undefined);
  }

  async function send() {
    const a = read();
    const problems: Record<string, string> = {};
    if (!a.help.length) problems.help = "Pick at least one. Not sure yet is fine.";
    if (!a.objective) problems.objective = "Pick the closest one.";
    if (!a.timing) problems.timing = "Pick the closest one.";
    if (refuse(problems)) return;

    const source = sourceLine(visitSource());
    const phone = toE164(a.code, a.phone) ?? "";
    const body = JSON.stringify({ type: "call", name: a.name, email: a.email, phone, profile: a.profile, help: a.help.join(", "), objective: a.objective, timing: a.timing, budget: a.budget, message: a.note, source, trap: a.trap });
    // Back from the calendar with nothing changed: the studio has this one.
    if (sent === "yes" && body === last.current) return go(2);
    last.current = body;
    setSent("sending");
    trackEvent("call-form-finished");
    const told = fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    })
      .then((r) => r.json())
      .then((r: { ok?: boolean }): Sent => {
        if (r?.ok !== true) return "unconfirmed";
        trackEvent("call-form-sent");
        return "yes";
      })
      .catch(() => "unconfirmed" as Sent);
    const waited = new Promise<Sent>((done) => setTimeout(() => done("unconfirmed"), WAIT_MS));
    const first = await Promise.race([told, waited]);
    setSent(first);
    if (first !== "yes") told.then(setSent); // a slow yes still counts

    const lines: [string, string][] = [
      ["Phone", phone],
      ["Profile", a.profile],
      ["Help needed", a.help.join(", ")],
      ["Main objective", a.objective],
      ["Timing", a.timing],
      ["Monthly budget", a.budget],
      ["Note", a.note],
      ["Found us through", source],
    ];
    const answer = lines
      .filter(([, v]) => v)
      .map(([k, v]) => k + ": " + v)
      .join("\n");
    setWho({ name: a.name, email: a.email, phone, answer });
    go(2);
  }

  const onBooked = useCallback(() => {
    setBooked((was) => {
      if (!was) trackEvent("call-booked");
      return true;
    });
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (step === 0) next();
    else if (step === 1 && sent !== "sending") void send();
  }

  const head = (i: number, text: string) => (
    <h2
      ref={(el) => {
        heads.current[i] = el;
      }}
      tabIndex={-1}
      className="display text-[clamp(32px,2.7vw,46px)] outline-none"
    >
      <span className="sr-only">Step {i + 1} of 3: </span>
      {text}
    </h2>
  );
  const err = (name: string) => (wrong[name] ? id + name + "-wrong" : undefined);

  return (
    <form ref={form} method="get" action={CALENDAR} noValidate onSubmit={onSubmit} onInput={onInput} className="scroll-mt-8" data-track-section="call-form" aria-label="Book a strategy call">
      <Progress at={booked ? 3 : step} />

      <div hidden={step !== 0} className="mt-10 md:mt-12">
        {head(0, "First, about you")}
        <div className="mt-8 flex flex-col gap-7">
          <div className="grid gap-x-5 gap-y-7 xl:grid-cols-2">
            <Field id={id + "name"} label="Name" wrong={wrong.name} wrongId={err("name")}>
              <input id={id + "name"} name="name" type="text" autoComplete="name" maxLength={100} required aria-invalid={!!wrong.name || undefined} aria-describedby={err("name")} className="ask-input" />
            </Field>
            <Field id={id + "email"} label="Business email" wrong={wrong.email} wrongId={err("email")}>
              <input id={id + "email"} name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="off" spellCheck={false} maxLength={254} required aria-invalid={!!wrong.email || undefined} aria-describedby={err("email")} className="ask-input" />
            </Field>
          </div>
          <Field id={id + "phone"} label="Phone number" optional hint="If you are happy for us to call or message you about this." wrong={wrong.phone} wrongId={err("phone")}>
            <Phone id={id + "phone"} wrong={!!wrong.phone} describedBy={[id + "phone-hint", err("phone")].filter(Boolean).join(" ")} />
          </Field>
          <Field id={id + "profile"} label="Business or social profile" optional hint="Anything that shows us who you are: Instagram, LinkedIn, a website. No website yet is fine.">
            <input id={id + "profile"} name="profile" type="text" autoCapitalize="off" spellCheck={false} maxLength={300} aria-describedby={id + "profile-hint"} className="ask-input" />
          </Field>
        </div>
        <Honeypot />
        <button type="submit" className="pill pill-solid mt-10 w-full px-8 py-5 text-[14px] sm:w-auto" data-track="call-form-next">
          Continue <span aria-hidden="true">&rarr;</span>
        </button>
      </div>

      <div hidden={step !== 1} className="mt-10 md:mt-12">
        {head(1, "What you need")}
        <div className="mt-8 flex flex-col gap-9">
          <Choices name="help" many label="What would you like help with?" hint="Pick as many as you like." options={options.help} wrong={wrong.help} wrongId={err("help")} />
          <Choices name="objective" label="What is the main objective?" options={options.objectives} wrong={wrong.objective} wrongId={err("objective")} />
          <Choices name="timing" label="When would you like to start?" options={options.timings} wrong={wrong.timing} wrongId={err("timing")} />
          {options.budget ? (
            <Choices name="budget" label="Indicative monthly budget" optional hint="A guide to what you have in mind, so we can suggest the right scope. These are not package prices." options={options.budget}>
              <Held note={options.budgetWaiting} className="mt-4" />
            </Choices>
          ) : (
            <Field id={id + "budget"} label="Indicative monthly budget" optional hint="A rough figure or a range, so we can suggest the right scope.">
              <input id={id + "budget"} name="budget" type="text" maxLength={120} aria-describedby={id + "budget-hint"} className="ask-input" />
            </Field>
          )}
          <Field id={id + "note"} label="Anything else we should know?" optional>
            <textarea id={id + "note"} name="note" rows={3} maxLength={700} className="ask-input" />
          </Field>
        </div>
        <div className="mt-10 flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:gap-8">
          <button type="button" onClick={() => go(0)} className="slate-link self-center text-[13px]" data-track="call-form-back">
            Back
          </button>
          <button type="submit" disabled={sent === "sending"} className="pill pill-solid px-8 py-5 text-[14px] disabled:opacity-70" data-track="call-form-calendar">
            {sent === "sending" ? "Sending your answers" : "Choose a time"} {sent !== "sending" && <span aria-hidden="true">&rarr;</span>}
          </button>
        </div>
      </div>

      <div hidden={step !== 2} className="mt-10 md:mt-12">
        {head(2, booked ? "Your call is booked" : "Choose a time")}
        <p className="mt-5 max-w-[50ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)]" role="status">
          {booked ? (
            <>
              Thank you. We will read your answers before we speak. If anything changes, write to{" "}
              <a href={"mailto:" + EMAIL} className="text-[color:var(--ink)] underline underline-offset-4">
                {EMAIL}
              </a>
              .
            </>
          ) : sent === "yes" ? (
            "We have your answers. Pick a time that suits you, and that is it."
          ) : CARRIES_ANSWERS || !who ? (
            "Your answers are filled in below, and reach us when you book. Pick a time that suits you."
          ) : (
            <>
              Pick a time that suits you. We cannot tell whether your answers reached us, so please{" "}
              <a href={letterTo(who)} className="text-[color:var(--ink)] underline underline-offset-4">
                send them by email
              </a>{" "}
              too.
            </>
          )}
        </p>
        <div className="mt-8">{who && <Calendar who={who} onBooked={onBooked} />}</div>
        {!booked && (
          <button type="button" onClick={() => go(1)} className="slate-link mt-7 text-[13px]" data-track="call-form-change">
            Change your answers
          </button>
        )}
      </div>
    </form>
  );
}

/** The three steps, on a thread that is drawn as far as you have come. */
function Progress({ at }: { at: number }) {
  return (
    <ol className="relative grid grid-cols-3">
      <span aria-hidden="true" className="absolute left-0 right-0 top-[7px] h-px bg-[color:var(--rule-strong)]" />
      <span
        aria-hidden="true"
        className="absolute left-0 top-[6.5px] h-[2px] w-full origin-left bg-[color:var(--ink)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ transform: `scaleX(${Math.min(1, at / 3 + 0.005)})` }}
      />
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className="relative">
          <span
            aria-hidden="true"
            className={cn(
              "block h-[15px] w-[15px] rounded-full transition-[background-color,box-shadow] duration-500",
              i <= at ? "bg-[color:var(--ink)]" : "bg-[color:var(--stage)] shadow-[inset_0_0_0_1px_var(--rule-strong)]"
            )}
          />
          <span className={cn("mono mt-3 block pr-3 text-[11px] leading-[1.35] sm:text-[12px]", i === at && "text-[color:var(--ink)]")}>{s}</span>
        </li>
      ))}
    </ol>
  );
}

function Label({ children, optional }: { children: ReactNode; optional?: boolean }) {
  return (
    <>
      {children}
      {optional && <span className="ml-2 text-[14px] font-normal text-[color:var(--ink-mid)]">optional</span>}
    </>
  );
}

function Wrong({ id, text }: { id?: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-2.5 text-[15px] text-[color:var(--tally-ink)]">
      {text}
    </p>
  );
}

function Field({ id, label, optional, hint, wrong, wrongId, children }: { id: string; label: string; optional?: boolean; hint?: string; wrong?: string; wrongId?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="ask-label">
        <Label optional={optional}>{label}</Label>
      </label>
      {hint && (
        <p id={id + "-hint"} className="ask-hint">
          {hint}
        </p>
      )}
      {children}
      <Wrong id={wrongId} text={wrong} />
    </div>
  );
}

function Choices({
  name,
  label,
  hint,
  optional,
  many,
  options,
  wrong,
  wrongId,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  many?: boolean;
  options: string[];
  wrong?: string;
  wrongId?: string;
  children?: ReactNode;
}) {
  return (
    <fieldset aria-describedby={wrongId}>
      <legend className="ask-label">
        <Label optional={optional}>{label}</Label>
      </legend>
      {hint && <p className="ask-hint">{hint}</p>}
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <label key={o} className="ask-choice">
            <input type={many ? "checkbox" : "radio"} name={name} value={o} />
            <span>{o}</span>
          </label>
        ))}
      </div>
      <Wrong id={wrongId} text={wrong} />
      {children}
    </fieldset>
  );
}
