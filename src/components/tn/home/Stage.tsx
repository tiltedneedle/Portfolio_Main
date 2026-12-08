"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useMotionValue, useReducedMotion } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import { HeroDust } from "@/components/room/HeroDust";
import { Odometer } from "@/components/room/Odometer";
import { Badge } from "@/components/tn/home/Badge";
import { ReelDoor } from "@/components/tn/home/ReelDoor";
import { ApplyReel, ServicesReel, StoryReel, WorkReel, type FeedItem } from "@/components/tn/home/Reels";
import { HERO } from "@/lib/site-copy";
import { DOORS, EMAIL, PLACES, SOCIALS } from "@/lib/tn";

const BUILD_YEAR = new Date().getFullYear();

// The brief's title, set in three lines with its last word in the serif:
// "A Global" / "Growth" / "Partner." The words are the brief's, unchanged.
const TITLE_CUT = HERO.title.lastIndexOf(" ");
const TITLE_LEAD = HERO.title.slice(0, TITLE_CUT);
const TITLE_WORD = HERO.title.slice(TITLE_CUT + 1);
const LEAD_CUT = TITLE_LEAD.lastIndexOf(" ");
const TITLE_LINES = [TITLE_LEAD.slice(0, LEAD_CUT), TITLE_LEAD.slice(LEAD_CUT + 1)];

/** "$500M+" is "$", 500 and "M+": the number rolls, its marks stand. */
function figureParts(v: string) {
  const m = v.match(/^([^\d]*)([\d,]+)(.*)$/);
  return m ? { pre: m[1], n: Number(m[2].replace(/,/g, "")), post: m[3] } : null;
}

/**
 * The home page. On a wide screen, one screen: the brief's line in the
 * middle with its two buttons and four figures, the four pages floating
 * round it as reels, each with its own move, and the room's dust drifting
 * through the beam behind, swirling away from the pointer. The pointer
 * moves the reels too, each at its own depth.
 *
 * On a phone the reels cannot float round a line that fills the screen, so
 * they come after it, two by two, staggered, and the page scrolls.
 */
export function Stage({ feed }: { feed: FeedItem[] }) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const [year, setYear] = useState(BUILD_YEAR);

  useEffect(() => {
    const now = new Date().getFullYear();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (now !== BUILD_YEAR) setYear(now);
  }, []);

  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    px.set((e.clientX / window.innerWidth) * 2 - 1);
    py.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  const [story, services, work, apply] = DOORS;
  const doorWidth = "md:w-[clamp(110px,min(11.5vw,17svh),214px)]";

  return (
    <section
      onPointerMove={onMove}
      data-track-section="home-stage"
      className="relative w-full overflow-hidden md:h-[100svh] md:min-h-[640px]"
    >
      <HeroDust />

      {/* the line, its buttons and its figures */}
      <div className="relative z-20 flex flex-col items-center px-5 pb-4 pt-[108px] text-center md:pointer-events-none md:absolute md:inset-0 md:justify-center md:px-[22vw] md:pb-[60px] md:pt-[76px] lg:px-[20vw]">
        <div className="relative">
          <h1 className="display text-[clamp(58px,19vw,96px)] md:text-[clamp(80px,min(10.5vw,15.5svh),168px)] [text-wrap:nowrap]">
            {TITLE_LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.04em]">
                <span className="enter-mask block" style={{ animationDelay: 0.05 + i * 0.1 + "s" }}>
                  {line}
                </span>{" "}
              </span>
            ))}
            <span className="-mx-[0.1em] -mb-[0.14em] block overflow-hidden px-[0.1em] pb-[0.18em]">
              <span className="enter-mask em-serif block text-[1.04em] leading-[0.9]" style={{ animationDelay: "0.25s" }}>
                {TITLE_WORD}
              </span>
            </span>
          </h1>
          <Badge className="absolute left-[calc(100%+10px)] top-[-4%] hidden w-[clamp(84px,7.2vw,124px)] lg:block" />
        </div>

        <p
          className="enter-fade mt-6 max-w-[38ch] text-[16.5px] leading-[1.55] text-[color:var(--ink-soft)] md:mt-[clamp(18px,3svh,30px)] md:text-[clamp(16.5px,1.3vw,20px)] [text-wrap:balance]"
          style={{ animationDelay: "0.75s" }}
        >
          {HERO.subtitle}
        </p>

        <div
          className="enter-fade mt-7 flex flex-wrap items-center justify-center gap-3 md:pointer-events-auto md:mt-[clamp(20px,3.4svh,34px)]"
          style={{ animationDelay: "0.95s" }}
        >
          <CutLink href={HERO.primary.href} data-track="hero-work" className="pill pill-solid group px-6 py-[15px]">
            {HERO.primary.label}
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
              &rarr;
            </span>
          </CutLink>
          <CutLink href={HERO.secondary.href} data-track="hero-apply" className="pill pill-outline px-6 py-[15px]">
            {HERO.secondary.label}
          </CutLink>
        </div>

        <ul
          className="enter-fade mt-10 grid w-full max-w-[400px] grid-cols-2 gap-y-6 md:pointer-events-auto md:mt-[clamp(26px,4.6svh,46px)] lg:max-w-[700px] lg:grid-cols-4"
          style={{ animationDelay: "1.1s", ["--at" as string]: "1.2s" } as CSSProperties}
        >
          {HERO.stats.map((s) => {
            const f = figureParts(s.value);
            return (
              <li key={s.label} className="flex flex-col gap-1.5 border-l border-[color:var(--rule-strong)] pl-4 pr-2 text-left">
                <span className="face text-[34px] text-[color:var(--ink)] md:text-[clamp(30px,min(2.7vw,5svh),44px)]">
                  {f ? (
                    <span aria-hidden="true" className="inline-flex items-start">
                      {f.pre}
                      <Odometer value={f.n} now />
                      {f.post}
                    </span>
                  ) : (
                    s.value
                  )}
                  {f && <span className="sr-only">{s.value}</span>}
                </span>
                <span className="mono text-[10.5px] leading-[1.35]">{s.label}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* the doors: floating round the line on a wide screen, two by two under it on a phone */}
      <div className="relative z-30 grid grid-cols-2 gap-x-[9vw] gap-y-12 px-[11vw] pb-6 pt-14 max-md:[&>*:nth-child(even)]:mt-16 md:static md:contents">
        <ReelDoor
          href={story.href}
          label={story.label}
          note={story.note}
          track="door-story"
          place={"md:absolute md:left-[5.5vw] md:top-[13svh] " + doorWidth}
          angle={-9}
          from={[-1, -1]}
          depth={26}
          delay={0.25}
          idle="anim-float"
          px={px}
          py={py}
        >
          <StoryReel />
        </ReelDoor>

        <ReelDoor
          href={services.href}
          label={services.label}
          note={services.note}
          track="door-services"
          place={"md:absolute md:right-[5.5vw] md:top-[12svh] " + doorWidth}
          angle={8}
          from={[1, -1]}
          depth={-18}
          delay={0.34}
          idle="anim-hover"
          px={px}
          py={py}
        >
          <ServicesReel />
        </ReelDoor>

        <ReelDoor
          href={work.href}
          label={work.label}
          note={work.note}
          track="door-work"
          place={"md:absolute md:left-[8vw] md:bottom-[14svh] " + doorWidth}
          angle={7}
          from={[-1, 1]}
          depth={-24}
          delay={0.43}
          idle="anim-sway"
          px={px}
          py={py}
        >
          <WorkReel items={feed} />
        </ReelDoor>

        <ReelDoor
          href={apply.href}
          label={apply.label}
          note={apply.note}
          track="door-apply"
          place={"md:absolute md:right-[8.5vw] md:bottom-[13svh] " + doorWidth}
          angle={-8}
          from={[1, 1]}
          depth={20}
          delay={0.52}
          px={px}
          py={py}
        >
          <ApplyReel />
        </ReelDoor>
      </div>

      {/* the small print */}
      <div
        className="enter-fade relative z-20 flex flex-col items-center gap-4 px-5 pb-8 pt-10 text-center md:absolute md:inset-x-0 md:bottom-0 md:flex-row md:items-end md:justify-between md:gap-6 md:px-8 md:pb-5 md:pt-0 md:text-left"
        style={{ animationDelay: "1.2s" }}
      >
        <div className="flex flex-col items-center gap-1.5 md:items-start">
          <ul className="flex gap-5">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="mono underline-draw text-[11px]" data-track={"home-social-" + s.label.toLowerCase()}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mono text-[11px] max-md:order-last">
            &copy; {year} Tilted Needle &middot; {PLACES}
          </p>
        </div>
        <div className="flex flex-col items-center gap-1.5 md:items-end">
          <a href={"mailto:" + EMAIL} className="mono underline-draw text-[11px] normal-case" data-track="home-email">
            {EMAIL}
          </a>
          <div className="flex gap-5">
            <CutLink href="/careers" className="mono underline-draw text-[11px]" data-track="home-careers">
              Careers
            </CutLink>
            <CutLink href="/privacy" className="mono underline-draw text-[11px]">
              Privacy
            </CutLink>
            <CutLink href="/terms" className="mono underline-draw text-[11px]">
              Terms
            </CutLink>
          </div>
        </div>
      </div>
    </section>
  );
}
