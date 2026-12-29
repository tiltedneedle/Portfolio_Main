import type { Metadata } from "next";
import { preconnect } from "react-dom";
import { CutLink } from "@/components/room/CutLink";
import { HeroDust } from "@/components/room/HeroDust";
import { CallFlow } from "@/components/tn/call/CallFlow";
import { Kicker } from "@/components/tn/Needle";
import { CALENDLY } from "@/lib/calendly";
import { enquiryOptions } from "@/lib/enquiry";
import { pageMeta } from "@/lib/page-meta";
import { EMAIL } from "@/lib/tn";

export const metadata: Metadata = pageMeta({
  title: "Book a strategy call | Tilted Needle",
  path: "/book-a-call",
  description: "Tell us about your brand, then choose a time. The call covers your goals, your current content, whether we are a fit and the next steps.",
});

/** What the call is for, in the order it goes. */
const COVERS = [
  { title: "Your goals", body: "What you want your content to do for you or the business." },
  { title: "Your current content", body: "What you publish now, and how it is doing." },
  { title: "Whether we are a fit", body: "What you need, and whether we are the right team for it." },
  { title: "Next steps", body: "What happens after the call, if we both want to go on." },
];

export default function BookACall() {
  // The calendar's two hosts, connected while the form is being filled in.
  preconnect("https://assets.calendly.com");
  preconnect("https://calendly.com");
  return (
    <section data-track-section="hero" className="relative">
      <HeroDust />
      <div className="relative mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-14 px-5 pb-28 pt-28 md:px-10 md:pb-44 md:pt-40 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[128px]">
            <Kicker className="enter-rise">Book a call</Kicker>
            <h1 className="display mt-7 text-[clamp(72px,8.2vw,146px)]">
              <span className="-mb-[0.26em] block overflow-hidden">
                <span className="enter-mask block pb-[0.26em]" style={{ animationDelay: "0.06s" }}>
                  Book a strategy <span className="em-serif">call.</span>
                </span>
              </span>
            </h1>
            <p className="enter-rise lede mt-6 max-w-[38ch]" style={{ animationDelay: "0.18s" }}>
              A few questions first, so the call is about you and not the basics. Then choose a time.
            </p>
            <div className="enter-rise mt-12 max-w-[460px] max-lg:hidden" style={{ animationDelay: "0.26s" }}>
              <Covers />
            </div>
          </div>
        </div>
        <div className="enter-rise lg:col-span-6 lg:col-start-7" style={{ animationDelay: "0.22s" }}>
          <CallFlow options={enquiryOptions()} />
          <noscript>
            <p className="mt-10 text-[17px] leading-[1.6] text-[color:var(--ink)]">
              This form needs JavaScript. You can go straight to <a href={CALENDLY}>our calendar</a>, or write to <a href={"mailto:" + EMAIL}>{EMAIL}</a>.
            </p>
          </noscript>
          <p className="mt-12 border-t border-[color:var(--rule)] pt-6 text-[15px] leading-[1.55] text-[color:var(--ink-mid)]">
            We use your answers to prepare for the call. See our{" "}
            <CutLink href="/privacy" className="text-[color:var(--ink-soft)] underline decoration-[color:var(--rule-strong)] underline-offset-4 hover:text-[color:var(--ink)]">
              privacy notice
            </CutLink>
            . Prefer to write? <a href={"mailto:" + EMAIL} data-track="call-email" className="text-[color:var(--ink-soft)] underline decoration-[color:var(--rule-strong)] underline-offset-4 hover:text-[color:var(--ink)]">{EMAIL}</a>
          </p>
        </div>
        <div className="lg:hidden">
          <Covers />
        </div>
      </div>
    </section>
  );
}

function Covers() {
  return (
    <>
      <h2 className="mono">What the call covers</h2>
      <dl className="mt-5 border-b border-[color:var(--rule)]">
        {COVERS.map((c) => (
          <div key={c.title} className="border-t border-[color:var(--rule)] py-4">
            <dt className="text-[17px] font-medium text-[color:var(--ink)]">{c.title}</dt>
            <dd className="mt-0.5 text-[16px] leading-[1.5] text-[color:var(--ink-soft)]">{c.body}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
