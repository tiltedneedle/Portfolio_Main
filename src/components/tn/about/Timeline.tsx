"use client";

import { useRef } from "react";
import Image from "next/image";
import { m, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { Reveal } from "@/components/tn/Reveal";
import { TIMELINE } from "@/lib/about-copy";
import { onPhone, onScreen } from "@/lib/sizes";
import { useReduced } from "@/lib/use-reduced";
import { cn } from "@/lib/utils";

/**
 * London, Dubai, the world: a frame from a film made in each, side by side,
 * and under them a line that is drawn as the page is read, each year
 * lit as it is reached.
 */
export function Timeline() {
  const box = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 85%", "end 80%"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const progress = useTransform(smooth, (v) => (reduced ? 1 : v));
  return (
    <div ref={box} className="places">
      <ol>
        {TIMELINE.map((s, k) => (
          <li key={s.year}>
            <Reveal as="span" kind="wipe" delay={k * 0.16} className="places-face">
              <Image src={s.shot.src} alt={s.shot.alt} fill sizes={onPhone(51) + ", " + onScreen(28)} loading="lazy" style={{ objectPosition: s.shot.keep }} className="object-cover" />
            </Reveal>
            <Stop k={k} n={TIMELINE.length} year={s.year} place={s.place} progress={progress} />
          </li>
        ))}
      </ol>
      <span aria-hidden="true" className="places-line">
        <m.span style={{ scaleX: progress }} />
      </span>
    </div>
  );
}

function Stop({ k, n, year, place, progress }: { k: number; n: number; year: string; place: string; progress: MotionValue<number> }) {
  // each stop is where its picture starts; the last is lit just before the line runs out
  const reach = Math.min(k / n, 0.94);
  const lit = useTransform(progress, [reach, reach + 0.06], [0, 1]);
  const dot = useTransform(lit, [0, 1], [0.4, 1]);
  const word = useTransform(lit, [0, 1], [0.38, 1]);
  const last = k === n - 1;
  return (
    <span className="places-stop">
      <span aria-hidden="true" className="places-dot ring-1 ring-[color:var(--rule-strong)]" />
      <m.span
        aria-hidden="true"
        className={cn("places-dot", last ? "bg-[color:var(--tally)] shadow-[0_0_14px_var(--tally-glow)]" : "bg-[color:var(--ink)]")}
        style={{ opacity: lit, scale: dot }}
      />
      <m.span className="face block text-[clamp(30px,3.5vw,60px)] leading-[0.9] text-[color:var(--ink)]" style={{ opacity: word }}>
        {year}
      </m.span>
      <span className="mono mt-2.5 block max-md:text-[10.5px]">{place}</span>
    </span>
  );
}
