"use client";

import { useRef } from "react";
import { m, useInView, useScroll, useSpring } from "framer-motion";
import type { ServiceStep } from "@/lib/services-data";
import { useReduced } from "@/lib/use-reduced";
import { cn } from "@/lib/utils";

const pad2 = (n: number) => (n < 10 ? "0" + n : String(n));

/**
 * A process, in order. A line runs down the steps as the page scrolls past
 * them, like a playhead down a timeline, and each step's number fills as the
 * line reaches it. The order is the point, so the numbers are real.
 */
export function Steps({ steps }: { steps: ServiceStep[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  return (
    <ol ref={ref} className="relative">
      <span aria-hidden="true" className="absolute bottom-8 left-[21px] top-2 w-px bg-[color:var(--rule-strong)]" />
      <m.span
        aria-hidden="true"
        style={reduced ? { scaleY: 1 } : { scaleY }}
        className="absolute bottom-8 left-5 top-2 w-[3px] origin-top rounded-full bg-[color:var(--ink)]"
      />
      {steps.map((s) => (
        <Step key={s.step} step={s} />
      ))}
    </ol>
  );
}

function Step({ step }: { step: ServiceStep }) {
  const ref = useRef<HTMLLIElement>(null);
  const reached = useInView(ref, { once: true, margin: "0px 0px -45% 0px" });
  return (
    <li ref={ref} className="relative grid grid-cols-[43px_1fr] gap-5 pb-8 last:pb-0 md:gap-7">
      <span
        aria-hidden="true"
        className={cn(
          "relative z-10 grid h-[43px] w-[43px] place-items-center rounded-full border-2 font-[family-name:var(--font-mono)] text-[13px] font-semibold transition-colors duration-500",
          reached
            ? "border-[color:var(--ink)] bg-[color:var(--ink)] text-[color:var(--stage)]"
            : "border-[color:var(--rule-strong)] bg-[color:var(--stage-2)] text-[color:var(--ink-mid)]"
        )}
      >
        {pad2(step.step)}
      </span>
      <div className="pt-2.5">
        <h3 className="face text-[clamp(22px,1.6vw,27px)] leading-[1] text-[color:var(--ink)]">
          <span className="sr-only">Step {step.step}: </span>
          {step.title}
        </h3>
        <p className="mt-2 max-w-[56ch] text-[16px] leading-[1.55] text-[color:var(--ink-soft)]">{step.description}</p>
      </div>
    </li>
  );
}
