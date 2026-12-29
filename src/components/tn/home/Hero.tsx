"use client";

import { Fragment, type ReactNode } from "react";
import { useMotionValue, useReducedMotion } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import { HeroDust } from "@/components/room/HeroDust";
import { CallButton } from "@/components/tn/CallButton";
import { ReelDoor } from "@/components/tn/home/ReelDoor";
import { CallReel, ServicesReel, StoryReel, WorkReel, type FeedItem } from "@/components/tn/home/Reels";
import { HERO } from "@/lib/home-copy";
import { DOORS } from "@/lib/tn";

// "A bigger stage.": the last word drops to the serif.
const [LINE_ONE, LINE_TWO] = HERO.title;
const CUT = LINE_TWO.lastIndexOf(" ");
const LEAD = LINE_TWO.slice(0, CUT);
const WORD = LINE_TWO.slice(CUT + 1);
const ONE = LINE_ONE.split(" ");

/**
 * The home page's first screen: who it is for, the line, what the studio
 * does, the one button, and the clients' marks along the foot. Round the
 * line float four reels, each a door to a page and each with its own move,
 * the largest playing stills from the published work. The pointer moves them
 * too, each at its own depth, and the room's dust drifts behind.
 *
 * On a phone the words come first, set in four lines, and the reels follow
 * two by two.
 */
export function Hero({ feed, marks }: { feed: FeedItem[]; marks: ReactNode }) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    px.set((e.clientX / window.innerWidth) * 2 - 1);
    py.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  const [work, services, about, call] = DOORS;
  const small = "md:w-[clamp(104px,min(10.4vw,16svh),200px)]";

  return (
    <section onPointerMove={onMove} data-track-section="home-hero" className="relative w-full overflow-hidden md:flex md:min-h-[max(100svh,660px)] md:flex-col">
      <HeroDust />

      {/* The stage. The doors are placed against it, not against the whole
          screen, so they stay clear of the marks however tall those are. */}
      <div className="md:relative md:flex md:flex-1 md:flex-col">
        <div className="relative z-20 flex flex-1 flex-col px-5 pt-[92px] md:pointer-events-none md:items-center md:justify-center md:px-[18vw] md:pb-8 md:pt-[92px] md:text-center">
          <p className="enter-fade mono max-w-[34ch] text-[11.5px] md:text-[12.5px] lg:max-w-none" style={{ animationDelay: "0.5s" }}>
            {HERO.eyebrow}
          </p>

          <h1 className="hero-line display mt-5 md:mt-[clamp(14px,2.4svh,26px)]">
            <span className="block">
              {ONE.map((w, i) => (
                <Fragment key={w}>
                  <span className="hero-word">
                    <span className="enter-mask inline-block" style={{ animationDelay: 0.05 + i * 0.07 + "s" }}>
                      {w}
                    </span>
                  </span>{" "}
                </Fragment>
              ))}
            </span>
            <span className="block">
              <span className="hero-word">
                <span className="enter-mask inline-block" style={{ animationDelay: "0.2s" }}>
                  {LEAD}
                </span>
              </span>{" "}
              <span className="hero-word hero-word-serif">
                <span className="enter-mask em-serif inline-block" style={{ animationDelay: "0.3s" }}>
                  {WORD}
                </span>
              </span>
            </span>
          </h1>

          <p
            className="enter-fade mt-5 max-w-[36ch] text-[17px] leading-[1.5] text-[color:var(--ink-soft)] [text-wrap:pretty] md:mt-[clamp(16px,2.8svh,30px)] md:max-w-[50ch] md:text-[clamp(17px,1.35vw,21px)] md:leading-[1.52] md:[text-wrap:balance]"
            style={{ animationDelay: "0.7s" }}
          >
            {HERO.body}
          </p>

          <div
            className="enter-fade mt-7 flex flex-wrap items-center gap-x-6 gap-y-4 md:pointer-events-auto md:mt-[clamp(20px,3.6svh,38px)] md:justify-center"
            style={{ animationDelay: "0.85s" }}
          >
            <CallButton from="hero" />
            <CutLink href={HERO.second.href} data-track="hero-see-work" className="slate-link text-[13px]">
              {HERO.second.label}
            </CutLink>
          </div>
      </div>

      {/* the four doors: round the line on a wide screen, two by two under it
          on a phone. Only the doors take a touch, not the space between them:
          it lies over the links above. */}
      <div className="pointer-events-none relative z-30 grid grid-cols-2 gap-x-[8vw] gap-y-12 px-[8vw] pb-4 pt-14 [&>*]:pointer-events-auto max-md:[&>*:nth-child(even)]:mt-14 md:static md:contents">
        <ReelDoor
          href={work.href}
          label={work.label}
          note={work.note}
          track="door-work"
          place="md:absolute md:left-[4.4vw] md:top-[15svh] md:w-[clamp(118px,min(12.4vw,19.5svh),246px)]"
          angle={-7}
          from={[-1, -1]}
          depth={26}
          delay={0.25}
          idle="anim-float"
          px={px}
          py={py}
        >
          <WorkReel items={feed} />
        </ReelDoor>

        <ReelDoor
          href={services.href}
          label={services.label}
          note={services.note}
          track="door-services"
          place={"md:absolute md:right-[5vw] md:top-[13svh] " + small}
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
          href={about.href}
          label={about.label}
          note={about.note}
          track="door-about"
          place={"md:absolute md:left-[4.5vw] lg:left-[10vw] md:bottom-[5.5%] lg:bottom-[7.5%] " + small}
          angle={6}
          from={[-1, 1]}
          depth={-24}
          delay={0.43}
          idle="anim-sway"
          px={px}
          py={py}
        >
          <StoryReel />
        </ReelDoor>

        <ReelDoor
          href={call.href}
          label={call.label}
          note={call.note}
          track="door-call"
          place={"md:absolute md:right-[5vw] lg:right-[8vw] md:bottom-[5.5%] lg:bottom-[7.5%] " + small}
          angle={-7}
          from={[1, 1]}
          depth={20}
          delay={0.52}
          px={px}
          py={py}
        >
          <CallReel />
        </ReelDoor>
      </div>
      </div>

      <div className="enter-fade relative z-20 mx-auto mt-10 w-full max-w-[1600px] px-5 md:mt-0 md:px-10" style={{ animationDelay: "1s" }}>
        {marks}
      </div>
    </section>
  );
}
