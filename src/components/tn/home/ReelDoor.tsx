"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { m, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import { cn } from "@/lib/utils";

type Props = {
  href: string;
  label: string;
  note: string;
  track: string;
  /** Where it rests on the stage (absolute position classes). */
  place: string;
  /** Its resting angle, degrees. */
  angle: number;
  /** Where it flies in from, as a fraction of the screen: [-1..1, -1..1]. */
  from: [number, number];
  /** How far it drifts with the pointer, px. */
  depth: number;
  delay: number;
  /** The reel's own idle move (globals.css .anim-*). */
  idle?: string;
  /** Pointer position over the stage, -1..1. */
  px: MotionValue<number>;
  py: MotionValue<number>;
  /** The box the reel sits in; a 9:16 reel unless the reel says otherwise. */
  box?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * One of the four doors on the home stage. Five layers, each with one job:
 * the entrance (flies in from its corner, in CSS so it starts with the
 * first paint, not with hydration), the drift (follows the pointer at
 * its own depth), the link, the lean (its resting angle, which straightens
 * on hover or focus), the tilt (leans toward the pointer while it is over
 * it), and inside all that the reel's own idle move. The sticker under it
 * names the page.
 */
export function ReelDoor({ href, label, note, track, place, angle, from, depth, delay, idle, px, py, box, style, children }: Props) {
  const reduced = useReducedMotion();
  const card = useRef<HTMLAnchorElement>(null);

  const dx = useSpring(
    useTransform(px, (v) => (reduced ? 0 : v * depth)),
    { stiffness: 50, damping: 18, mass: 0.6 }
  );
  const dy = useSpring(
    useTransform(py, (v) => (reduced ? 0 : v * depth * 0.7)),
    { stiffness: 50, damping: 18, mass: 0.6 }
  );

  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotateX = useSpring(tx, { stiffness: 140, damping: 16 });
  const rotateY = useSpring(ty, { stiffness: 140, damping: 16 });

  const lean = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse" || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    ty.set(nx * 16);
    tx.set(-ny * 12);
  };
  const settle = () => {
    tx.set(0);
    ty.set(0);
  };

  return (
    <div
      className={cn("door-in relative z-30 hover:z-40 focus-within:z-40", place)}
      style={{
        ...style,
        ["--fx" as string]: from[0] * 46 + "vw",
        ["--fy" as string]: from[1] * 52 + "vh",
        ["--fr" as string]: from[0] * from[1] * 34 + "deg",
        animationDelay: delay + "s",
      }}
    >
      <m.div style={{ x: dx, y: dy }}>
        <CutLink
          ref={card}
          href={href}
          aria-label={label + ": " + note}
          data-track={track}
          data-track-hover={track}
          onPointerMove={lean}
          onPointerLeave={settle}
          onBlur={settle}
          className="group block rounded-[18px] focus-visible:outline-none"
        >
          <div
            className="relative transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [transform:rotate(var(--lean))] group-hover:[transform:rotate(0deg)_scale(1.07)] group-focus-visible:[transform:rotate(0deg)_scale(1.07)]"
            style={{ ["--lean" as string]: angle + "deg" }}
          >
            <m.div style={{ rotateX, rotateY, transformPerspective: 900 }}>
              <div className={cn(idle)}>
                <div className={cn("relative", box ?? "aspect-[9/16]")} aria-hidden="true">
                  {children}
                </div>
              </div>
            </m.div>
            <span className="tag absolute -bottom-3.5 left-1/2 -translate-x-1/2 shadow-[inset_0_0_0_1px_var(--rule-strong),0_10px_20px_-10px_rgba(0,0,0,0.95)] group-hover:bg-[color:var(--ink)] group-hover:text-[color:var(--stage)] group-hover:shadow-[0_0_24px_-6px_rgba(242,239,233,0.35)] group-focus-visible:bg-[color:var(--ink)] group-focus-visible:text-[color:var(--stage)] group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-[color:var(--ink)]">
              {label}
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
                &rarr;
              </span>
            </span>
          </div>
        </CutLink>
      </m.div>
    </div>
  );
}
