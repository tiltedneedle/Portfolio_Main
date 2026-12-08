"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { m, useReducedMotion } from "framer-motion";
import { Mail, MonitorPlay, Scissors, Target, Users, Video, type LucideIcon } from "lucide-react";
import { StudioClocks } from "@/components/room/Readouts";
import { BRIEF_SERVICES, TIMELINE } from "@/lib/site-copy";
import type { ServiceIconName } from "@/lib/services-data";
import { cn } from "@/lib/utils";

/* Every reel is drawn in container units (cqw): the card can be 104px wide
   on a phone or 260px on a wide screen and its insides scale with it. In the
   room, a reel is a lit thing in the dark: warm white on near black, the
   lamp red only for what is live. */

/* ------------------------------------------------------------- our work */

export type FeedItem = { thumb: string; handle: string; platform: string };

const FEED_MS = 2400;

/**
 * A phone's feed: real stills from the published work, swiped up one after
 * another, with the progress marks a story shows along the top.
 */
export function WorkReel({ items }: { items: FeedItem[] }) {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [snap, setSnap] = useState(false);
  const n = items.length;

  useEffect(() => {
    if (reduced || n < 2) return;
    const t = setInterval(() => setI((v) => v + 1), FEED_MS);
    return () => clearInterval(t);
  }, [reduced, n]);

  // The last frame is a copy of the first; landing on it, jump home unseen.
  useEffect(() => {
    if (i !== n) return;
    const t = setTimeout(() => {
      setSnap(true);
      setI(0);
      requestAnimationFrame(() => requestAnimationFrame(() => setSnap(false)));
    }, 950);
    return () => clearTimeout(t);
  }, [i, n]);

  if (!n) return <div className="reel h-full w-full" />;
  const shown = i % n;
  const frames = [...items, items[0]];

  return (
    <div className="reel h-full w-full [container-type:inline-size]">
      <div
        className={cn("absolute inset-0 flex flex-col", !snap && "transition-transform duration-[900ms] ease-[cubic-bezier(0.65,0,0.2,1.15)]")}
        style={{ transform: `translateY(${-i * 100}%)` }}
      >
        {frames.map((f, k) => (
          <div key={k} className="relative h-full w-full shrink-0">
            <Image src={f.thumb} alt="" fill sizes="(max-width: 768px) 30vw, 16vw" className="object-cover" loading={k < 2 ? "eager" : "lazy"} />
          </div>
        ))}
      </div>

      <div className="absolute inset-x-[5cqw] top-[5cqw] flex gap-[2cqw]">
        {items.map((_, k) => (
          <span key={k} className="h-[1.6cqw] min-h-[2px] flex-1 overflow-hidden rounded-full bg-[rgba(242,239,233,0.3)]">
            <span
              key={k === shown ? "on-" + i : "off"}
              className="block h-full origin-left rounded-full bg-[color:var(--ink)]"
              style={
                k < shown
                  ? { transform: "scaleX(1)" }
                  : k === shown && !reduced
                    ? { animation: `feed-progress ${FEED_MS}ms linear both` }
                    : { transform: "scaleX(0)" }
              }
            />
          </span>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(0,0,0,0.82)] to-transparent px-[6cqw] pb-[7cqw] pt-[24cqw]">
        <p className="flex items-center gap-[2.5cqw] font-[family-name:var(--font-mono)] text-[4.6cqw] uppercase tracking-[0.12em] text-[color:var(--ink)]">
          <span className="lamp !h-[2.6cqw] !w-[2.6cqw]" />
          Live
        </p>
        <p className="mt-[2cqw] truncate text-[7.2cqw] font-semibold leading-tight text-[color:var(--ink)]">@{items[shown]?.handle}</p>
        <p className="mt-[1.5cqw] font-[family-name:var(--font-mono)] text-[5cqw] uppercase tracking-[0.1em] text-[color:var(--ink-soft)]">
          {items[shown]?.platform}
        </p>
      </div>
      <style>{`@keyframes feed-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
    </div>
  );
}

/* --------------------------------------------------------- our services */

export type ServiceFace = {
  slug: string;
  title: string;
  tagline: string;
  icon: ServiceIconName;
};

const BRIEF_ICONS: Record<string, LucideIcon> = {
  "short-form": Video,
  "long-form": MonitorPlay,
  paid: Target,
  influencer: Users,
  clipping: Scissors,
  "email-sms": Mail,
};

const TURN_MS = 2600;

/**
 * A box on a turntable, the reference site's turning can as what the
 * studio does: a quarter turn every few seconds, a service on each side.
 * The brief has six services and a box has four sides, so the side that is
 * round the back, out of sight, takes the next service before it comes
 * round: all six go by, and only one side is ever square to the eye, as
 * small as the card it sits in. Faces alternate the room's dark and its
 * warm white.
 */
export function ServicesReel() {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const all = BRIEF_SERVICES;
  const n = all.length;

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setStep((s) => s + 1), TURN_MS);
    return () => clearInterval(t);
  }, [reduced]);

  return (
    <div className="h-full w-full [container-type:inline-size]">
      <div className="h-full w-full [perspective:440cqw]">
        <div
          className="relative h-full w-full transition-transform duration-[1100ms] ease-[cubic-bezier(0.7,-0.2,0.25,1.2)] [transform-style:preserve-3d]"
          style={{ transform: `translateZ(-50cqw) rotateY(${-90 * step}deg)` }}
        >
          {[0, 1, 2, 3].map((side) => {
            // 0 in front, 1 next round, 2 out of sight behind, 3 just gone by
            const ahead = (((side - step) % 4) + 4) % 4;
            const k = (((step + (ahead === 3 ? -1 : ahead)) % n) + n) % n;
            const f = all[k];
            const Icon = BRIEF_ICONS[f.key] ?? Video;
            const light = k % 2 === 1;
            return (
              <div
                key={side}
                className={cn(
                  "absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[var(--r-reel)] p-[8cqw] [backface-visibility:hidden]",
                  light
                    ? "bg-[color:var(--ink)] text-[color:var(--stage)]"
                    : "bg-[#17171a] text-[color:var(--ink)] shadow-[inset_0_0_0_1px_rgba(242,239,233,0.14)]",
                )}
                style={{
                  transform: `rotateY(${90 * side}deg) translateZ(50cqw)`,
                }}
              >
                <div className="flex items-start justify-between">
                  <Icon aria-hidden="true" strokeWidth={1.5} className="h-[19cqw] w-[19cqw]" />
                  <span className="font-[family-name:var(--font-mono)] text-[5cqw] tracking-[0.1em] opacity-70">
                    0{k + 1}/0{n}
                  </span>
                </div>
                <p className="face text-[17cqw] leading-[0.88] [text-wrap:balance]">{f.title}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- the story */

const STORY_MS = 2600;
// The brief's own label for the section the timeline is from (1.2).
const STORY_LABEL = "Our Story";

/**
 * The story on a card: London in 2023, Dubai in 2024, the world today, a
 * lit dot walking down the line from one to the next, and the two studios'
 * clocks at the foot, running.
 */
export function StoryReel() {
  const reduced = useReducedMotion();
  const [at, setAt] = useState(0);
  const n = TIMELINE.length;

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setAt((v) => (v + 1) % n), STORY_MS);
    return () => clearInterval(t);
  }, [reduced, n]);

  return (
    <div className="reel h-full w-full [container-type:inline-size]">
      <div className="flex h-full flex-col p-[8cqw]">
        <p className="font-[family-name:var(--font-mono)] text-[4.8cqw] uppercase tracking-[0.14em] text-[color:var(--ink-mid)]">{STORY_LABEL}</p>
        <ol className="relative mt-[8cqw] flex flex-1 flex-col justify-between pl-[9cqw]">
          {/* the line, and how far down it the story has come */}
          <span className="absolute bottom-[3cqw] left-[1.6cqw] top-[3cqw] w-[0.8cqw] rounded-full bg-[rgba(242,239,233,0.14)]" />
          <span
            className="absolute left-[1.6cqw] top-[3cqw] w-[0.8cqw] origin-top rounded-full bg-[color:var(--ink)] transition-[height] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ height: `calc((100% - 6cqw) * ${at / (n - 1)})` }}
          />
          {TIMELINE.map((s, k) => {
            const on = k === at;
            const past = k < at;
            return (
              <li key={s.year} className="relative">
                <span
                  className={cn(
                    "absolute left-[-9cqw] top-[1.6cqw] h-[4cqw] w-[4cqw] rounded-full transition-[background-color,box-shadow] duration-500",
                    on ? "bg-[color:var(--tally)] shadow-[0_0_3cqw_var(--tally-glow)]" : past ? "bg-[color:var(--ink)]" : "bg-[#2a2a2e]",
                  )}
                />
                <p
                  className={cn(
                    "face text-[19cqw] leading-[0.86] transition-colors duration-500",
                    on ? "text-[color:var(--ink)]" : "text-[color:var(--ink-faint)]",
                  )}
                >
                  {s.year}
                </p>
                <p
                  className={cn(
                    "mt-[1.5cqw] font-[family-name:var(--font-mono)] text-[4.8cqw] uppercase tracking-[0.12em] transition-colors duration-500",
                    on ? "text-[color:var(--ink-soft)]" : "text-[color:var(--ink-faint)]",
                  )}
                >
                  {s.place}
                </p>
              </li>
            );
          })}
        </ol>
        <div className="mt-[8cqw] border-t border-[rgba(242,239,233,0.14)] pt-[5cqw]">
          <StudioClocks className="block text-[4.6cqw] [&>span]:ml-0 [&>span]:mr-[4cqw]" />
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- case studies */

export type CaseCard = {
  slug: string;
  client: string;
  figure: string;
  rest: string;
};

const DEAL_MS = 2900;

// Where each card sits by its place in the deck: top, second, third.
const SEATS = [
  { x: "0%", y: "0%", rotate: -2, scale: 1, opacity: 1 },
  { x: "7%", y: "3.5%", rotate: 5, scale: 0.96, opacity: 1 },
  { x: "-6%", y: "6.5%", rotate: -6, scale: 0.92, opacity: 1 },
];
const HIDDEN = { x: "-6%", y: "6.5%", rotate: -6, scale: 0.9, opacity: 0 };

/**
 * A deck of results, dealt: every few seconds the top card is flicked off
 * to the left and goes to the bottom, and the next figure is on top.
 */
export function CasesReel({ cards }: { cards: CaseCard[] }) {
  const reduced = useReducedMotion();
  const [top, setTop] = useState(0);
  const n = cards.length;

  useEffect(() => {
    if (reduced || n < 2) return;
    const t = setInterval(() => setTop((v) => (v + 1) % n), DEAL_MS);
    return () => clearInterval(t);
  }, [reduced, n]);

  return (
    <div className="relative h-full w-full [container-type:inline-size]">
      {cards.map((c, k) => {
        const rank = (k - top + n) % n;
        const leaving = rank === n - 1;
        const seat = rank < SEATS.length ? SEATS[rank] : HIDDEN;
        const light = k % 2 === 1;
        return (
          <m.div
            key={c.slug}
            className={cn(
              "absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[var(--r-reel)] p-[8cqw]",
              "shadow-[0_0_0_1px_rgba(242,239,233,0.14),0_18px_30px_-18px_rgba(0,0,0,0.9)]",
              light ? "bg-[color:var(--ink)] text-[color:var(--stage)]" : "bg-[#17171a] text-[color:var(--ink)]",
            )}
            style={{ zIndex: n - rank }}
            initial={false}
            animate={
              leaving && !reduced
                ? {
                    x: ["0%", "-118%", "-6%"],
                    y: ["0%", "10%", "6.5%"],
                    rotate: [-2, -24, -6],
                    scale: [1, 1, 0.9],
                    opacity: [1, 1, 0],
                  }
                : seat
            }
            transition={
              leaving && !reduced
                ? {
                    duration: 1.1,
                    times: [0, 0.45, 1],
                    ease: [0.2, 0.7, 0.2, 1],
                  }
                : { duration: 0.75, ease: [0.16, 1, 0.3, 1] }
            }
          >
            <p className="font-[family-name:var(--font-mono)] text-[5.2cqw] uppercase tracking-[0.12em] opacity-70">Case study</p>
            <div>
              <p className="face text-[24cqw] leading-[0.84]">{c.figure}</p>
              <p className="mt-[4cqw] text-[7cqw] font-medium leading-snug">{c.rest}</p>
            </div>
            <p className="font-[family-name:var(--font-mono)] text-[5.2cqw] uppercase tracking-[0.1em] opacity-70">{c.client}</p>
          </m.div>
        );
      })}
    </div>
  );
}

/* --------------------------------------------------------- work with us */

/**
 * A clapperboard for the film that has not been shot yet. The sticks snap
 * every few seconds and the board takes the knock; the timecode runs and
 * the lamp says Rec.
 */
export function ApplyReel() {
  const reduced = useReducedMotion();
  const tc = useRef<HTMLSpanElement>(null);
  const [date, setDate] = useState("");

  useEffect(() => {
    const d = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDate([d.getDate(), d.getMonth() + 1, d.getFullYear() % 100].map((v) => String(v).padStart(2, "0")).join("."));
  }, []);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const start = performance.now();
    let last = -1;
    const pad = (v: number) => String(v).padStart(2, "0");
    const tick = (now: number) => {
      const frames = Math.floor(((now - start) / 1000) * 25);
      if (frames !== last && tc.current) {
        last = frames;
        const s = Math.floor(frames / 25);
        tc.current.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}:${pad(frames % 25)}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const stripes = "repeating-linear-gradient(-58deg, var(--ink) 0 9cqw, #0b0b0c 9cqw 18cqw)";
  const stripesBase = "repeating-linear-gradient(58deg, var(--ink) 0 9cqw, #0b0b0c 9cqw 18cqw)";

  return (
    <div className="anim-clap-knock relative h-full w-full [container-type:inline-size]">
      {/* the top stick, above the board, hinged at its bottom-left corner */}
      <div
        className="anim-clap-stick absolute inset-x-[1cqw] bottom-[calc(100%+0.8cqw)] h-[12cqw] rounded-[2cqw] shadow-[0_0_0_0.7cqw_#0b0b0c,0_0_0_1cqw_rgba(242,239,233,0.2)]"
        style={{ background: stripes }}
      />
      <div className="reel flex h-full w-full flex-col text-[color:var(--ink)]">
        {/* the bottom stick is the board's top edge */}
        <div className="h-[12cqw] shrink-0 border-b-[0.7cqw] border-[#0b0b0c]" style={{ background: stripesBase }} />

        <div className="mx-[5cqw] mt-[5cqw] flex flex-1 flex-col rounded-[2cqw] border-[0.6cqw] border-[rgba(242,239,233,0.32)] p-[5cqw]">
          <p className="font-[family-name:var(--font-mono)] text-[4.6cqw] uppercase tracking-[0.12em] text-[color:var(--ink-mid)]">Prod.</p>
          <p className="face mt-[1.5cqw] text-[17cqw] leading-[0.88]">
            Your film <span className="em-serif lowercase">next.</span>
          </p>
          <div className="mt-auto grid grid-cols-2 gap-x-[4cqw] gap-y-[3cqw] border-t-[0.6cqw] border-[rgba(242,239,233,0.32)] pt-[4cqw] font-[family-name:var(--font-mono)] uppercase">
            {[
              ["Scene", "01"],
              ["Take", "01"],
              ["Roll", "A"],
              ["Date", date || "--.--.--"],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-[4.2cqw] tracking-[0.12em] text-[color:var(--ink-mid)]">{k}</p>
                <p className="mt-[0.5cqw] text-[7cqw] font-semibold leading-none tabular-nums">{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-[7cqw] pb-[6cqw] pt-[4cqw] font-[family-name:var(--font-mono)] text-[5cqw] uppercase tracking-[0.1em]">
          <span className="flex items-center gap-[2cqw]">
            <span className="lamp !h-[3.2cqw] !w-[3.2cqw]" />
            Rec
          </span>
          <span ref={tc} className="tabular-nums">
            00:00:00:00
          </span>
        </div>
      </div>
      {/* the hinge */}
      <span className="absolute left-[2.5cqw] top-[-4.5cqw] h-[5.5cqw] w-[5.5cqw] rounded-full bg-[color:var(--ink)] shadow-[0_0_0_0.9cqw_#0b0b0c]" />
      <div className="anim-clap-flash pointer-events-none absolute inset-0 rounded-[var(--r-reel)] bg-[rgba(242,239,233,0.14)] opacity-0" />
    </div>
  );
}
