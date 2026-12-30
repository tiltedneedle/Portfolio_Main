"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { StudioClocks } from "@/components/room/Readouts";
import { STUDIO, TIMELINE } from "@/lib/about-copy";
import { LOOKS } from "@/lib/examples";
import { CAPABILITIES } from "@/lib/home-copy";
import { useReduced } from "@/lib/use-reduced";
import { cn } from "@/lib/utils";

/* Every reel is drawn in container units (cqw): the card can be 104px wide
   on a phone or 260px on a wide screen and its insides scale with it. In the
   room, a reel is a lit thing in the dark: warm white on near black, the
   lamp red only for what is live. */

/* ----------------------------------------------------------------- work */

/** One frame of the feed: a published film's still, whose it is, and where it ran. */
export type FeedItem = { thumb: string; client: string; platform: string };

const FEED_MS = 2400;

/**
 * A phone's feed: real stills from the published work, swiped up one after
 * another, each with its name on it, and the progress marks a story shows
 * along the top.
 */
export function WorkReel({ items }: { items: FeedItem[] }) {
  const reduced = useReduced();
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
            <Image src={f.thumb} alt="" fill sizes="(max-width: 640px) 28vw, (max-width: 768px) 30vw, 16vw" className="object-cover" loading={k < 2 ? "eager" : "lazy"} />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(0,0,0,0.82)] to-transparent px-[6cqw] pb-[7cqw] pt-[24cqw]">
              <p className="truncate text-[7.6cqw] font-semibold leading-tight text-[color:var(--ink)]">{f.client}</p>
              <p className="mt-[1.5cqw] font-[family-name:var(--font-mono)] text-[5cqw] uppercase tracking-[0.1em] text-[color:var(--ink-soft)]">{f.platform}</p>
            </div>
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

      <style>{`@keyframes feed-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
    </div>
  );
}

/* ------------------------------------------------------------- services */

const TURN_MS = 2600;

/**
 * A box on a turntable, the reference site's turning can as what the
 * studio does: a quarter turn every few seconds, one of the three things it
 * does on each side. A box has four sides, so the side that is round the
 * back, out of sight, takes the next one before it comes round: only one
 * side is ever square to the eye, as small as the card it sits in. Each side
 * is a frame from a shoot, with what it shows named at its foot.
 */
export function ServicesReel() {
  const reduced = useReduced();
  const [step, setStep] = useState(0);
  const all = CAPABILITIES;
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
            return (
              <div
                key={side}
                className="absolute inset-0 overflow-hidden rounded-[var(--r-reel)] bg-[#17171a] text-[#f2efe9] [backface-visibility:hidden]"
                style={{
                  transform: `rotateY(${90 * side}deg) translateZ(50cqw)`,
                }}
              >
                {/* all three on every side, so the next is loaded before it is wanted */}
                {all.map((c, j) => (
                  <Image key={c.key} src={LOOKS[c.key].src} alt="" fill sizes="(max-width: 768px) 34vw, 200px" style={{ objectPosition: LOOKS[c.key].keep }} className={cn("object-cover", j !== k && "invisible")} />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.9)] via-[rgba(0,0,0,0.12)_58%] to-transparent" />
                <div className="absolute inset-x-[8cqw] bottom-[max(12cqw,24px)]">
                  <p className="face text-[17cqw] leading-[0.88]">{f.title}</p>
                  <p className="mt-[4cqw] text-[7.4cqw] leading-[1.26] opacity-85">{f.line}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- about */

const STORY_MS = 2600;

/**
 * The story on a card: London in 2023, Dubai in 2024, the world today, a
 * lit dot walking down the line from one to the next, and the two studios'
 * clocks at the foot, running.
 */
export function StoryReel() {
  const reduced = useReduced();
  const [at, setAt] = useState(0);
  const n = TIMELINE.length;

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setAt((v) => (v + 1) % n), STORY_MS);
    return () => clearInterval(t);
  }, [reduced, n]);

  return (
    <div className="reel h-full w-full [container-type:inline-size]">
      <div className="flex h-full flex-col p-[8cqw] pb-[max(9cqw,21px)]">
        <p className="font-[family-name:var(--font-mono)] text-[4.8cqw] uppercase tracking-[0.14em] text-[color:var(--ink-mid)]">{STUDIO.story.label}</p>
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
                    on ? "text-[color:var(--ink)]" : "text-[color:var(--ink-mid)]",
                  )}
                >
                  {s.year}
                </p>
                <p
                  className={cn(
                    "mt-[1.5cqw] font-[family-name:var(--font-mono)] text-[4.8cqw] uppercase tracking-[0.12em] transition-colors duration-500",
                    on ? "text-[color:var(--ink-soft)]" : "text-[color:var(--ink-mid)]",
                  )}
                >
                  {s.place}
                </p>
              </li>
            );
          })}
        </ol>
        <div className="mt-[8cqw] border-t border-[rgba(242,239,233,0.14)] pt-[5cqw]">
          <StudioClocks className="block text-[4.6cqw] [&>span]:mr-[4cqw]" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- results */

/**
 * One account's page, empty and then full: the light climbs the card, and
 * what it uncovers is the same page with something on it.
 */
export function ResultsReel() {
  return (
    <div className="reel h-full w-full">
      <AccountPage className="absolute inset-0 h-full w-full text-[color:var(--ink-mid)]" />
      <div className="anim-lights absolute inset-0 bg-[#f2efe9] text-[#0b0b0c]">
        <AccountPage full className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}

function AccountPage({ full, className }: { full?: boolean; className?: string }) {
  const drawn = full ? { fill: "currentColor" } : { fill: "none", stroke: "currentColor", strokeWidth: 0.7, strokeDasharray: "2.4 1.9" };
  return (
    <svg viewBox="0 0 90 160" className={className} aria-hidden="true">
      <text x="8" y={full ? 151 : 15} fontSize="5" fontWeight="600" letterSpacing="0.7" fill="currentColor" className="font-[family-name:var(--font-mono)]">
        {full ? "AFTER" : "BEFORE"}
      </text>
      <circle cx="45" cy="43" r="14" {...drawn} />
      <rect x="27" y="63" width="36" height="6" rx="1.6" {...drawn} />
      <rect x="33" y="73" width="24" height="3.4" rx="1.2" {...drawn} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <rect key={k} x={8 + (k % 3) * 25.5} y={85 + Math.floor(k / 3) * 28} width="23" height="25" rx="1.6" opacity={full ? [1, 0.72, 0.86, 0.6, 1, 0.78][k] : 1} {...drawn} />
      ))}
    </svg>
  );
}

/* --------------------------------------------------------- book a call */

/**
 * A clapperboard for the film that has not been shot yet. The sticks snap
 * every few seconds and the board takes the knock; the timecode runs and
 * the lamp says Rec.
 */
export function CallReel() {
  const reduced = useReduced();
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

        <div className="flex items-center justify-between px-[7cqw] pb-[max(8cqw,19px)] pt-[4cqw] font-[family-name:var(--font-mono)] text-[5cqw] uppercase tracking-[0.1em]">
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
