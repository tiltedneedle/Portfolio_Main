"use client";

import { useRef, useState } from "react";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { submitForm } from "@/lib/submit-form";
import { EASE_OUT_EXPO, SETTLED, lifted } from "@/lib/design-tokens";
import { HONEYPOT } from "@/lib/honeypot";
import { Honeypot } from "@/components/Honeypot";
import { Reveal } from "@/components/tn/Reveal";

const perks = [
  {
    title: "Work with icons",
    description:
      "Shoot alongside founders, athletes and brands whose content reaches hundreds of millions.",
  },
  {
    title: "Global shoots",
    description: "London and Dubai are home base; the work travels wherever the story is.",
  },
  {
    title: "Best-in-class craft",
    description:
      "Thousands of published videos have refined a formula, and a bar, you will be held to.",
  },
  {
    title: "Move fast",
    description: "Small team, no committees. What you cut this week is live this week.",
  },
];

type Role = {
  title: string;
  location: string;
  type: string;
  description: string;
  requirements: string[];
};

const roles: Role[] = [
  {
    title: "Experienced Videographer",
    location: "London",
    type: "Full Time",
    description:
      "Be able to film on various cameras, iPhone, and equipment to capture the highest quality cinematic content. Be able to take initiative.",
    requirements: ["10+ years experience", "Able to travel globally"],
  },
  {
    title: "Experienced Video Editor",
    location: "London",
    type: "Full Time",
    description:
      "Able to produce the highest quality video edits for long and short form content starting with raw footage provided. Able to adhere to deadlines and perform well under pressure.",
    requirements: ["10+ years experience"],
  },
  {
    title: "Experienced CRM Manager",
    location: "London",
    type: "Full Time",
    description:
      "Able to manage workflows, teams, and the A-Z pipeline efficiently so targets and deliverables are exceeded. Proficient in client communication. Able to organise and book logistics for global shoots.",
    requirements: ["10+ years experience"],
  },
];

const roleOptions = [...roles.map((r) => r.title), "Open application"];

function ApplicationForm({ role, onRoleChange }: { role: string; onRoleChange: (value: string) => void }) {
  const reduced = useReducedMotion();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  // A mailto hand-off has not been delivered yet; say so.
  const [handedOff, setHandedOff] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    const data = new FormData(event.currentTarget);
    const result = await submitForm({
      type: "application",
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      role: String(data.get("role") || role),
      experience: String(data.get("experience") || ""),
      link: String(data.get("link") || ""),
      message: String(data.get("message") || ""),
      trap: String(data.get(HONEYPOT) || ""),
    });
    setSubmitting(false);
    if (result.ok) {
      setHandedOff(result.handedOff);
      setSent(true);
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
          className="border-t border-[color:var(--rule)] py-14"
        >
          <h3 className="display text-[clamp(36px,4.5vw,64px)]">
            {handedOff ? (
              <span>
                Almost <span className="em-serif">there.</span>
              </span>
            ) : (
              <span>
                Application <span className="em-serif">received.</span>
              </span>
            )}
          </h3>
          <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-[color:var(--ink-mid)]">
            {handedOff
              ? "Your email app has opened with your application ready. Send it and we read every word."
              : "Thanks for applying to Tilted Needle. We read every application and will be in touch if there is a fit."}
          </p>
        </m.div>
      ) : (
        <m.form
          key="form"
          onSubmit={onSubmit}
          initial={false}
          className="grid grid-cols-1 gap-x-10 gap-y-7 border-t border-[color:var(--rule)] pt-12 md:grid-cols-2"
        >
          <Honeypot />
          <div>
            <label htmlFor="app-name" className="ask-label">
              Name
            </label>
            <input id="app-name" name="name" type="text" required autoComplete="name" className="ask-input" />
          </div>
          <div>
            <label htmlFor="app-email" className="ask-label">
              Email
            </label>
            <input id="app-email" name="email" type="email" required autoComplete="email" className="ask-input" />
          </div>
          <div>
            <label htmlFor="app-role" className="ask-label">
              Role
            </label>
            <select id="app-role" name="role" value={role} onChange={(e) => onRoleChange(e.target.value)} className="ask-input">
              {roleOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="app-exp" className="ask-label">
              Years of experience
            </label>
            <input id="app-exp" name="experience" type="text" inputMode="numeric" className="ask-input" />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="app-link" className="ask-label">
              Portfolio / CV link
            </label>
            <input id="app-link" name="link" type="url" placeholder="https://" className="ask-input" />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="app-message" className="ask-label">
              Anything else <span className="ml-1 text-[14px] font-normal text-[color:var(--ink-mid)]">optional</span>
            </label>
            <textarea id="app-message" name="message" rows={5} className="ask-input" />
          </div>

          <div className="flex flex-wrap items-center gap-6 md:col-span-2">
            <button type="submit" disabled={submitting} className="pill pill-solid px-8 py-3.5 text-[15px] disabled:opacity-60">
              {submitting ? "Sending" : "Send application"}
            </button>
            <span className={submitting ? "lamp" : "hidden"} aria-hidden="true" />
            <p aria-live="polite" className="text-[13px] text-[color:var(--tally-ink)]">
              {error}
            </p>
          </div>
        </m.form>
      )}
    </AnimatePresence>
  );
}

function RoleRow({ role, index, onApply }: { role: Role; index: number; onApply: (title: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-t border-[color:var(--rule)]">
      <h3>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={"role-panel-" + index}
          id={"role-trigger-" + index}
          className="group grid w-full grid-cols-[auto_1fr_auto] items-baseline gap-x-6 py-7 text-left md:gap-x-12 md:py-9"
        >
          <span className="mono pl-1">{String(index + 1).padStart(2, "0")}</span>
          <span>
            <span className="display block text-[clamp(28px,3.5vw,56px)]">{role.title}</span>
            <span className="mono mt-2 block">
              {role.location} <span aria-hidden="true" className="text-[color:var(--ink-faint)]">/</span> {role.type}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="pr-1 text-[21px] text-[color:var(--ink-mid)] transition-[transform,color] duration-300 group-hover:text-[color:var(--ink)]"
            style={{ transform: open ? "rotate(45deg)" : "none" }}
          >
            +
          </span>
        </button>
      </h3>
      {/* A labelled section is a region by itself. Inert while closed: the
          collapsed panel is only squeezed to nothing, and its "Apply for
          this role" button still took keyboard focus, invisibly, and screen
          readers still read the closed text. */}
      <m.section
        id={"role-panel-" + index}
        aria-labelledby={"role-trigger-" + index}
        inert={!open}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
        className="overflow-hidden"
      >
        <div className="pb-9 md:grid md:grid-cols-[auto_1fr] md:gap-x-12">
          <span aria-hidden="true" className="mono hidden pl-1 md:block">
            &nbsp;&nbsp;
          </span>
          <div>
            <p className="max-w-[62ch] text-[15px] leading-relaxed text-[color:var(--ink-mid)]">{role.description}</p>
            <p className="mono mt-4">{role.requirements.join(" / ")}</p>
            <button type="button" onClick={() => onApply(role.title)} className="slate-link mt-6 text-[13px] text-[color:var(--ink)]">
              Apply for this role &darr;
            </button>
          </div>
        </div>
      </m.section>
    </div>
  );
}

/** Careers: the crew call. */
export function CareersPage() {
  const reduced = useReducedMotion();
  const [selectedRole, setSelectedRole] = useState(roleOptions[0]);
  const applyRef = useRef<HTMLDivElement>(null);

  const applyFor = (title: string) => {
    setSelectedRole(title);
    applyRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div>
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <h2 className="mono">Life here</h2>
          <div className="mt-8 grid grid-cols-1 gap-x-16 md:mt-10 md:grid-cols-2">
            {perks.map((perk, i) => (
              <Reveal key={perk.title} kind="rise" delay={0.04 * i} className="border-t border-[color:var(--rule)] py-8 md:py-10">
                <h3 className="face text-[clamp(28px,2.4vw,40px)] leading-[0.98] text-[color:var(--ink)]">{perk.title}</h3>
                <p className="mt-4 max-w-[48ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)] md:text-[18px]">{perk.description}</p>
              </Reveal>
            ))}
          </div>
          <div className="border-t border-[color:var(--rule)]" />
        </div>
      </section>

      <section id="roles" className="py-16 md:py-24">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <h2 className="mono">Open roles</h2>
          <div className="mt-8 md:mt-10">
            {roles.map((role, i) => (
              <RoleRow key={role.title} role={role} index={i} onApply={applyFor} />
            ))}
            <div className="border-t border-[color:var(--rule)]" />
          </div>
          <p className="mt-8 text-[17px] text-[color:var(--ink-soft)]">Nothing that fits? Send an open application below anyway.</p>
        </div>
      </section>

      <section id="apply" ref={applyRef} className="py-16 md:py-24">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <p className="mono">Apply</p>
          <h2 className="display mb-12 mt-6 max-w-[14ch] text-[clamp(54px,8.6vw,134px)]">
            Send us your <span className="em-serif">reel.</span>
          </h2>
          <Reveal kind="rise" className="max-w-[900px]">
            <ApplicationForm role={selectedRole} onRoleChange={setSelectedRole} />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
