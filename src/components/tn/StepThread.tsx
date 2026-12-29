"use client";

import { useRef } from "react";
import { m, useScroll, useSpring, useTransform } from "framer-motion";
import { Needle } from "@/components/tn/Needle";
import { useReduced } from "@/lib/use-reduced";

export type WorkingStep = { title: string; we: string; you: string };

/**
 * The six steps of working together, in order, sewn down the page: a thread
 * is drawn beside them as the reader goes, with the needle at the end of it.
 * Each step says what the studio does and what the client does.
 */
export function StepThread({ steps }: { steps: readonly WorkingStep[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 58%", "end 58%"] });
  const p = useSpring(scrollYProgress, { stiffness: 130, damping: 30, mass: 0.4 });
  const y = useTransform(p, (v) => v * 100 + "%");

  return (
    <ol ref={ref} className="relative">
      <span aria-hidden="true" className="absolute inset-y-0 left-[9px] w-px bg-[color:var(--rule)] md:left-[15px]" />
      <m.span aria-hidden="true" style={{ scaleY: reduced ? 1 : p }} className="absolute inset-y-0 left-[8.5px] w-[2px] origin-top bg-[color:var(--ink)] md:left-[14.5px]" />
      {!reduced && (
        <m.span aria-hidden="true" style={{ y }} className="pointer-events-none absolute inset-y-0 left-[9px] z-10 md:left-[15px]">
          <Needle className="absolute left-0 top-0 h-[62px] text-[color:var(--ink)] md:h-[84px]" style={{ transformOrigin: "50% 7%", translate: "-50% -7%" }} />
        </m.span>
      )}
      {steps.map((s, i) => (
        <li key={s.title} className="relative grid grid-cols-1 gap-x-8 gap-y-5 pb-12 pl-12 last:pb-4 md:pb-[68px] md:pl-[88px] xl:grid-cols-12">
          <h3 className="display text-[clamp(36px,3.7vw,62px)] xl:col-span-5">
            <span className="sr-only">Step {i + 1}: </span>
            {s.title}
          </h3>
          <dl className="grid max-w-[54ch] grid-cols-[3.4rem_1fr] gap-y-3 text-[17px] leading-[1.55] md:text-[18px] xl:col-span-7 xl:pt-1">
            <dt className="mono pt-[0.32em]">We</dt>
            <dd className="text-[color:var(--ink-soft)]">{s.we}</dd>
            <dt className="mono pt-[0.32em] text-[color:var(--ink)]">You</dt>
            <dd className="text-[color:var(--ink)]">{s.you}</dd>
          </dl>
        </li>
      ))}
    </ol>
  );
}
