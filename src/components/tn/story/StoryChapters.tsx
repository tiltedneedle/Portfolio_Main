"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { m, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import { Odometer } from "@/components/room/Odometer";
import { StudioClocks } from "@/components/room/Readouts";
import { Reveal, type RevealKind } from "@/components/tn/Reveal";
import { HERO, RESULTS_BUTTON, RESULTS_STATS, STORY, TIMELINE, type StorySection } from "@/lib/site-copy";
import { cn } from "@/lib/utils";

/**
 * The story, the brief's six parts (1.1 to 1.6) word for word, each with a
 * move of its own: the goals turning over on a slate, the line from London
 * to the world drawn as it is read, the five thousand videos counted in,
 * a message's reach going out in rings, the results rolling in beside the
 * marks of the people behind them, and the vision growing to fill the
 * screen. On a wide screen an index stays beside it, the part being read
 * lit, so any part is one click away.
 */

const IDS = STORY.map((c) => c.id);
const KINDS: RevealKind[] = ["mask", "left", "mask", "zoom", "wipe", "rise"];

// 1.1's goals, quoted from its own body; the slate repeats what the text says.
const GOALS = [
  "increasing revenue",
  "increasing the valuation of their business",
  "building a globally recognised brand",
  "attracting the best talent in the world",
  "becoming one of the most influential and recognised figures in their industry",
];

/** "We Are a Growth Partner." with its last word in the serif. */
function SerifLast({ text }: { text: string }) {
  const cut = text.lastIndexOf(" ");
  return (
    <>
      {text.slice(0, cut)} <span className="em-serif">{text.slice(cut + 1)}</span>
    </>
  );
}

/** "$500 Million+" is "$", 500 and " Million+": the number rolls, its marks stand. */
function figureParts(v: string) {
  const mt = v.match(/^([^\d]*)([\d,]+)(.*)$/);
  return mt ? { pre: mt[1], n: Number(mt[2].replace(/,/g, "")), post: mt[3] } : null;
}

function Figure({ value, className }: { value: string; className?: string }) {
  const f = figureParts(value);
  return (
    <span className={className}>
      {f ? (
        <>
          <span aria-hidden="true" className="inline-flex items-start whitespace-pre">
            {f.pre}
            <Odometer value={f.n} />
            {f.post}
          </span>
          <span className="sr-only">{value}</span>
        </>
      ) : (
        value
      )}
    </span>
  );
}

/** Which part is being read: the one crossing a band a third of the way down the screen. */
function useReading() {
  const [id, setId] = useState(IDS[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const on = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (on[0]) setId(on[0].target.id);
      },
      { rootMargin: "-32% 0px -60% 0px" }
    );
    for (const k of IDS) {
      const el = document.getElementById(k);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return id;
}

function Chapter({ c, index, visual, after, titleClass }: { c: StorySection; index: number; visual?: ReactNode; after?: ReactNode; titleClass?: string }) {
  return (
    <section id={c.id} data-track-section={"story-" + c.id} aria-labelledby={c.id + "-title"} className="scroll-mt-24 border-t border-[color:var(--rule)] py-20 md:py-28">
      <Reveal kind="rise" as="p" className="mono flex items-center gap-3">
        <span className="tc">{c.number}</span>
        <span aria-hidden="true" className="h-px w-8 bg-[color:var(--rule-strong)]" />
        {c.label}
      </Reveal>
      <Reveal kind={KINDS[index]} as="h2" id={c.id + "-title"} className={cn("display mt-6 pb-[0.06em]", titleClass ?? "text-[clamp(48px,8vw,136px)]")}>
        <SerifLast text={c.title} />
      </Reveal>
      <div className={cn("mt-10 grid items-start gap-14 md:mt-14", visual && "xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] xl:gap-16")}>
        <div className="flex max-w-[60ch] flex-col gap-5">
          {c.body.map((line, k) => (
            <Reveal
              key={k}
              as="p"
              delay={0.07 * k}
              className={
                k === 0
                  ? "text-[clamp(21px,1.8vw,28px)] leading-[1.4] text-[color:var(--ink)] [text-wrap:pretty]"
                  : "text-[17px] leading-[1.7] text-[color:var(--ink-soft)] md:text-[18px] [text-wrap:pretty]"
              }
            >
              {line}
            </Reveal>
          ))}
        </div>
        {visual}
      </div>
      {after}
    </section>
  );
}

/* --------------------------------------------------------------- 1.1 */

const GOAL_MS = 2800;

/** The goals, one after another on a slate, as the text names them. */
function GoalSlate() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setI((v) => (v + 1) % GOALS.length), GOAL_MS);
    return () => clearInterval(t);
  }, [reduced]);
  return (
    <Reveal kind="zoom" className="panel relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[var(--r-reel)] p-7 md:min-h-[340px] md:p-9" aria-hidden="true">
      <div className="flex items-center justify-between">
        <span className="mono flex items-center gap-2.5 text-[color:var(--ink)]">
          <span className="lamp" />
          Goal
        </span>
        <span className="mono tabular">
          0{i + 1}/0{GOALS.length}
        </span>
      </div>
      <div className="overflow-hidden">
        <p key={i} className="anim-goal face text-[clamp(30px,2.8vw,46px)] leading-[0.95] text-[color:var(--ink)] [text-wrap:balance]">
          {GOALS[i]}
        </p>
      </div>
      <div className="flex gap-1.5">
        {GOALS.map((_, k) => (
          <span key={k} className="h-[2px] flex-1 overflow-hidden rounded-full bg-[color:var(--rule-strong)]">
            <span
              key={k === i ? "on-" + i : "off"}
              className="block h-full origin-left bg-[color:var(--ink)]"
              style={
                k < i
                  ? { transform: "scaleX(1)" }
                  : k === i && !reduced
                    ? { animation: `feed-progress ${GOAL_MS}ms linear both` }
                    : { transform: k === i ? "scaleX(1)" : "scaleX(0)" }
              }
            />
          </span>
        ))}
      </div>
      <style>{`@keyframes feed-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
    </Reveal>
  );
}

/* --------------------------------------------------------------- 1.2 */

function Stop({ k, n, year, place, progress }: { k: number; n: number; year: string; place: string; progress: MotionValue<number> }) {
  const reach = k / (n - 1);
  const lit = useTransform(progress, [reach - 0.04, reach], [0, 1]);
  const dot = useTransform(lit, [0, 1], [0.4, 1]);
  const word = useTransform(lit, [0, 1], [0.32, 1]);
  const last = k === n - 1;
  return (
    <li className="relative flex flex-col pl-10 md:pl-0 md:pt-12">
      <m.span
        aria-hidden="true"
        className={cn(
          "absolute left-[3px] top-[0.55em] h-[15px] w-[15px] rounded-full md:left-0 md:top-[-7px]",
          last ? "bg-[color:var(--tally)] shadow-[0_0_14px_var(--tally-glow)]" : "bg-[color:var(--ink)]"
        )}
        style={{ opacity: lit, scale: dot }}
      />
      <span aria-hidden="true" className="absolute left-[3px] top-[0.55em] h-[15px] w-[15px] rounded-full ring-1 ring-[color:var(--rule-strong)] md:left-0 md:top-[-7px]" />
      <m.span className="face text-[clamp(56px,6.4vw,112px)] text-[color:var(--ink)]" style={{ opacity: word }}>
        {year}
      </m.span>
      <span className="mono mt-2">{place}</span>
    </li>
  );
}

/** London, Dubai, the world: the line drawn as the part is read. */
function Timeline() {
  const box = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 85%", "end 55%"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const progress = useTransform(smooth, (v) => (reduced ? 1 : v));
  return (
    <div ref={box} className="mt-16 md:mt-20">
      <div className="relative">
        {/* the line: down the side on a phone, across on a wide screen */}
        <span aria-hidden="true" className="absolute bottom-6 left-[10px] top-3 w-px bg-[color:var(--rule-strong)] md:bottom-auto md:left-0 md:right-0 md:top-0 md:h-px md:w-auto" />
        <m.span aria-hidden="true" className="absolute bottom-6 left-[10px] top-3 w-px origin-top bg-[color:var(--ink)] md:hidden" style={{ scaleY: progress }} />
        <m.span aria-hidden="true" className="absolute left-0 right-0 top-0 hidden h-px origin-left bg-[color:var(--ink)] md:block" style={{ scaleX: progress }} />
        <ol className="grid gap-12 md:grid-cols-3 md:gap-8">
          {TIMELINE.map((s, k) => (
            <Stop key={s.year} k={k} n={TIMELINE.length} year={s.year} place={s.place} progress={progress} />
          ))}
        </ol>
      </div>
      <p className="mono mt-12 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="lamp-on" aria-hidden="true" />
        The studios now
        <StudioClocks className="text-[12px] [&>span:first-child]:ml-0" />
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- 1.3 */

/** The five thousand videos, counted in. */
function VideoCount() {
  const stat = RESULTS_STATS[2];
  return (
    <Reveal kind="rise" className="mt-14 flex flex-col items-start border-t border-[color:var(--rule)] pt-10 md:mt-20">
      <Figure value={stat.value} className="face block text-[clamp(96px,28vw,112px)] md:text-[clamp(112px,17vw,280px)] leading-[0.85] text-[color:var(--ink)]" />
      <span className="mono mt-5 block text-[12px]">{stat.label}</span>
    </Reveal>
  );
}

/* --------------------------------------------------------------- 1.4 */

/** A message going out in rings while the point it comes from holds still. */
function Reach() {
  return (
    <Reveal kind="zoom" className="relative mx-auto aspect-square w-[min(440px,82vw)]" aria-hidden="true">
      {[0, 1, 2, 3].map((k) => (
        <span
          key={k}
          className="anim-ripple absolute inset-0 rounded-full border border-[color:var(--ink)]"
          style={{ animationDelay: k * 1.2 + "s" }}
        />
      ))}
      <span className="absolute inset-[30%] rounded-full border border-[color:var(--rule-strong)]" />
      <span className="absolute inset-[47%] rounded-full bg-[color:var(--ink)] shadow-[0_0_40px_rgba(242,239,233,0.45)]" />
    </Reveal>
  );
}

/* --------------------------------------------------------------- 1.5 */

function Results() {
  return (
    <ul className="mt-14 grid gap-x-8 gap-y-10 md:mt-16 md:grid-cols-2">
      {RESULTS_STATS.map((s, k) => (
        <Reveal key={s.label} as="li" delay={0.08 * k} className="flex flex-col gap-2 border-l border-[color:var(--rule-strong)] pl-5">
          <Figure value={s.value} className="face block text-[clamp(44px,5vw,76px)] text-[color:var(--ink)]" />
          <span className="mono text-[11px] leading-[1.4]">{s.label}</span>
        </Reveal>
      ))}
    </ul>
  );
}

/* --------------------------------------------------------------- 1.6 */

function Vision() {
  const c = STORY[5];
  const box = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "start 25%"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0.82, 1]);
  return (
    <section ref={box} id={c.id} data-track-section={"story-" + c.id} aria-labelledby={c.id + "-title"} className="scroll-mt-24 border-t border-[color:var(--rule)] py-20 md:py-32">
      <Reveal kind="rise" as="p" className="mono flex items-center gap-3">
        <span className="tc">{c.number}</span>
        <span aria-hidden="true" className="h-px w-8 bg-[color:var(--rule-strong)]" />
        {c.label}
      </Reveal>
      <m.h2 id={c.id + "-title"} className="display mt-6 origin-left pb-[0.06em] text-[clamp(56px,10vw,184px)]" style={{ scale }}>
        <SerifLast text={c.title} />
      </m.h2>
      <div className="mt-10 flex max-w-[62ch] flex-col gap-5 md:mt-14">
        {c.body.map((line, k) => (
          <Reveal
            key={k}
            as="p"
            delay={0.07 * k}
            className={k === 0 ? "text-[clamp(21px,1.8vw,28px)] leading-[1.4] text-[color:var(--ink)]" : "text-[17px] leading-[1.7] text-[color:var(--ink-soft)] md:text-[18px]"}
          >
            {line}
          </Reveal>
        ))}
      </div>
      <Reveal kind="rise" delay={0.2} className="mt-12 flex flex-wrap items-center gap-3">
        <CutLink href={HERO.primary.href} data-track="story-work" className="pill pill-solid group px-6 py-[15px]">
          {HERO.primary.label}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
            &rarr;
          </span>
        </CutLink>
        <CutLink href={HERO.secondary.href} data-track="story-apply" className="pill pill-outline px-6 py-[15px]">
          {HERO.secondary.label}
        </CutLink>
      </Reveal>
    </section>
  );
}

/* --------------------------------------------------------------- the page */

export function StoryChapters({ logos }: { logos?: ReactNode }) {
  const reading = useReading();
  const [who, story, philosophy, different, results] = STORY;

  return (
    <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-12 px-5 pb-10 md:px-10 lg:grid-cols-12">
      <nav aria-label="The story, part by part" className="hidden lg:col-span-3 lg:block">
        <ol className="sticky top-[118px] mt-20 border-l border-[color:var(--rule)] md:mt-28">
          {STORY.map((c) => {
            const on = c.id === reading;
            return (
              <li key={c.id}>
                <a
                  href={"#" + c.id}
                  aria-current={on ? "location" : undefined}
                  data-track={"story-rail-" + c.id}
                  className={cn(
                    "-ml-px flex items-center gap-4 border-l py-3 pl-5 pr-2 transition-[color,border-color] duration-300",
                    on ? "border-[color:var(--ink)] text-[color:var(--ink)]" : "border-transparent text-[color:var(--ink-mid)] hover:text-[color:var(--ink)]"
                  )}
                >
                  <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.1em] tabular-nums">{c.number}</span>
                  <span className="text-[15px]">{c.label}</span>
                  <span aria-hidden="true" className={cn("lamp-on ml-auto transition-opacity duration-300", on ? "opacity-100" : "opacity-0")} />
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="lg:col-span-9">
        <Chapter c={who} index={0} visual={<GoalSlate />} />
        <Chapter c={story} index={1} after={<Timeline />} />
        <Chapter c={philosophy} index={2} after={<VideoCount />} />
        <Chapter c={different} index={3} visual={<Reach />} />
        <Chapter
          c={results}
          index={4}
          after={
            <>
              <Results />
              <Reveal kind="rise" className="mt-12">
                <CutLink href={RESULTS_BUTTON.href} data-track="story-results" className="pill pill-solid group px-6 py-[15px]">
                  {RESULTS_BUTTON.label}
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
                    &rarr;
                  </span>
                </CutLink>
              </Reveal>
              {logos && (
                <Reveal kind="wipe" className="mt-16 md:mt-20">
                  {logos}
                </Reveal>
              )}
            </>
          }
        />
        <Vision />
      </div>
    </div>
  );
}
