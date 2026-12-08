"use client";

import { useEffect, useState } from "react";
import { Odometer } from "@/components/room/Odometer";

const expectations = [
  "A deep dive into your brand goals and challenges",
  "Custom strategy recommendations for your business",
  "Platform and channel analysis for your audience",
  "A clear pricing and timeline overview",
  "No obligation, just honest, expert advice",
];

const details = [
  { label: "Duration", value: "30 minutes" },
  { label: "Format", value: "Video call" },
  { label: "Cost", value: "Free" },
  { label: "Location", value: "Google Meet" },
];

// Calendly takes its colours from the URL, so the embed sits in the room
// instead of opening a white window in it.
const CALENDLY_BASE = "https://calendly.com/editor-novasma/30min";
const CALENDLY_URL =
  CALENDLY_BASE +
  "?hide_event_type_details=1&hide_gdpr_banner=1&background_color=141416&text_color=f2efe9&primary_color=e2422b";

/** Book a demo: the call sheet. */
export function BookDemoPage() {
  const [schedulerLoaded, setSchedulerLoaded] = useState(false);
  const [schedulerFailed, setSchedulerFailed] = useState(false);

  // Calendly posts a message once its widget paints; use it to drop the
  // skeleton. If nothing arrives, surface the direct link instead of waiting.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data?.event === "calendly.profile_page_viewed" || event.data?.event === "calendly.event_type_viewed") {
        setSchedulerLoaded(true);
      }
    };
    window.addEventListener("message", onMessage);
    const bail = setTimeout(() => setSchedulerFailed(true), 12000);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(bail);
    };
  }, []);

  return (
    <div className="bg-[color:var(--stage)]">
      {/* First-screen entrances in CSS (globals.css, .enter-rise): they start
          with the first paint instead of waiting for hydration. */}
      <section className="pb-12 pt-32 md:pb-16 md:pt-40">
        <div className="mx-auto max-w-[1600px] px-6 md:px-14">
          <p className="enter-rise mono mb-8">
            Book a demo <span className="text-[color:var(--ink-faint)]">/</span> Free 30-minute strategy session
          </p>
          <h1 className="enter-rise display max-w-[12ch] text-[clamp(68px,11.4vw,180px)]" style={{ animationDelay: "0.08s" }}>
            Let&apos;s plan your <span className="em-serif">next cut.</span>
          </h1>
          <p className="enter-rise mt-10 max-w-[48ch] text-[19px] leading-relaxed text-[color:var(--ink-soft)] md:text-[21px]" style={{ animationDelay: "0.16s" }}>
            Book a call with the team. We map out a plan to scale your brand. No strings
            attached.
          </p>

          {/* Each label sits under its figure at every width, as on the home
              page's title card. Side by side, the middle label ran off
              the edge of a 320px phone. The columns are as wide as their
              figures, not thirds of a 900px row: five billion at 64px is
              350px wide, and in a 300px column it ran into the figure
              beside it on every desktop. */}
          <div className="enter-rise mt-12 grid grid-cols-1 border-t border-[color:var(--rule)] sm:grid-cols-[auto_auto_auto] sm:gap-x-10 md:gap-x-14" style={{ animationDelay: "0.24s" }}>
            <div className="border-b border-[color:var(--rule)] py-6 last:border-b-0 sm:border-b-0">
              <span className="display tabular flex items-start text-[clamp(32px,4.5vw,64px)] leading-none">
                <Odometer value={5000000000} />
                <span className="odo-sep text-[color:var(--ink-mid)]">+</span>
              </span>
              <span className="mono mt-3 block">Organic views</span>
            </div>
            <div className="border-b border-[color:var(--rule)] py-6 last:border-b-0 sm:border-b-0">
              <span className="display tabular flex items-start text-[clamp(32px,4.5vw,64px)] leading-none">
                <span className="odo-sep text-[color:var(--ink-mid)]">$</span>
                <Odometer value={500000000} />
                <span className="odo-sep text-[color:var(--ink-mid)]">+</span>
              </span>
              <span className="mono mt-3 block">Client sales supported</span>
            </div>
            <div className="border-b border-[color:var(--rule)] py-6 last:border-b-0 sm:border-b-0">
              <span className="display tabular flex items-start text-[clamp(32px,4.5vw,64px)] leading-none">
                <Odometer value={11} />
                <span className="odo-sep text-[color:var(--ink-mid)]">+</span>
              </span>
              <span className="mono mt-3 block">Flagship clients</span>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-24 md:pb-36">
        <div className="mx-auto max-w-[1600px] px-6 md:px-14">
          <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-[1fr_380px] lg:gap-20">
            <div className="relative order-2 lg:order-1" style={{ minHeight: "700px" }}>
              {!schedulerLoaded && (
                <div className="absolute inset-0 z-10 flex items-center justify-center rounded-[2px] border border-[color:var(--rule)] bg-[color:var(--stage-2)]">
                  {schedulerFailed ? (
                    <p className="px-8 text-center text-[15px] text-[color:var(--ink-mid)]">
                      The scheduler did not load.{" "}
                      <a href={CALENDLY_BASE} target="_blank" rel="noopener noreferrer" className="underline-draw text-[color:var(--ink)]">
                        Open it in a new tab <span aria-hidden="true">&#8599;</span>
                      </a>
                    </p>
                  ) : (
                    <div className="flex flex-col items-center gap-4">
                      <div className="skeleton h-2 w-40 rounded-full" />
                      <p className="mono">Loading scheduler</p>
                    </div>
                  )}
                </div>
              )}
              {/* Calendly's own snippet sets min-width 320px; inside this padded
                  column that pushed the scheduler 24px past a 320px screen,
                  where the edge cut it off. Never wider than the column. */}
              <div className="calendly-inline-widget" data-url={CALENDLY_URL} style={{ minWidth: "min(320px, 100%)", height: "700px" }} />
            </div>

            <div className="order-1 lg:order-2">
              <p className="mono">What to expect</p>
              <div className="mt-6">
                {expectations.map((item) => (
                  <p key={item} className="border-t border-[color:var(--rule)] py-4 text-[15px] leading-relaxed text-[color:var(--ink-soft)]">
                    {item}
                  </p>
                ))}
                <div className="border-t border-[color:var(--rule)]" />
              </div>

              <div className="mt-14">
                <p className="mono">Call sheet</p>
                <div className="mt-6">
                  {details.map((d) => (
                    <div key={d.label} className="flex items-baseline justify-between border-t border-[color:var(--rule)] py-4">
                      <span className="mono">{d.label}</span>
                      <span className="text-[15px] text-[color:var(--ink)]">{d.value}</span>
                    </div>
                  ))}
                  <div className="border-t border-[color:var(--rule)]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
