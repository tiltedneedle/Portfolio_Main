"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { m, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import { Held } from "@/components/tn/Held";
import { Needle } from "@/components/tn/Needle";
import { ratioOf } from "@/lib/clip";
import imageLoader from "@/lib/image-loader.mjs";
import type { ReelFrame } from "@/lib/stories";
import { useReduced } from "@/lib/use-reduced";

/** Screens of scrolling to each frame. */
const TRAVEL = 0.18;
/** The least time between two cuts, in ms: however fast the page is thrown, the screen does not flash. */
const HOLD = 200;
const MOVES = ["in", "left", "out", "right"] as const;

const between = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)));

/**
 * The bigger stage the headline promises. A frame the size of a monitor comes
 * up after it and grows until it fills the screen; then the films are cut, one
 * client to the next, by the reader's own scrolling. A needle runs along a
 * strip of the frames, and the one under it is the one on the screen. Point at
 * a frame, or tab to it, and the needle goes there; press it for the story.
 *
 * Nothing here moves by itself. With less motion asked for, without a script
 * and in print it is one screen with the strip under it (globals.css, "the
 * showreel").
 */
export function Showreel({ frames }: { frames: ReelFrame[] }) {
  const section = useRef<HTMLElement>(null);
  const reduced = useReduced();
  const sum = frames.reduce((t, f) => t + ratioOf(f), 0);

  // where each frame runs along the strip, from 0 to 1
  const runs = useMemo(
    () =>
      frames.reduce<{ from: number; to: number }[]>((all, f) => {
        const from = all.at(-1)?.to ?? 0;
        return [...all, { from, to: from + ratioOf(f) / sum }];
      }, []),
    [frames, sum]
  );
  const under = (x: number) => {
    const k = runs.findIndex((r) => x < r.to);
    return k < 0 ? runs.length - 1 : k;
  };

  // how far in: the screen has filled the window by `full`, and from there the
  // needle runs. (Its lean would take it off the edge, so it stops short.)
  const { scrollYProgress: seen } = useScroll({ target: section, offset: ["start end", "end end"] });
  const full = 1 / (1 + TRAVEL * frames.length);
  const size = useTransform(seen, [full * 0.12, full], [0.44, 1]);
  const run = useTransform(seen, [full, 0.975], [0.015, 0.93]);
  // Worked out here, not given as a range: framer hands a range on opacity to
  // the browser as a scroll animation, and past its end that one goes to 0.
  const words = useTransform(seen, (v) => between(v, full * 0.86, full * 0.99));
  const rise = useTransform(words, [0, 1], [28, 0]);

  const aim = useMotionValue(0.015);
  const x = useSpring(aim, { stiffness: 260, damping: 42, mass: 0.6 });
  const needle = useTransform(x, (v) => v * 100 + "%");

  // the cut: straight to whatever is under the needle, and never sooner than HOLD after the last
  const [at, setAt] = useState(0);
  const cut = useMotionValue(0);
  const last = useRef(0);
  const timer = useRef(0);
  useMotionValueEvent(x, "change", () => {
    if (timer.current || under(x.get()) === cut.get()) return;
    timer.current = window.setTimeout(
      () => {
        const k = under(x.get());
        timer.current = 0;
        if (k === cut.get()) return;
        last.current = performance.now();
        cut.set(k);
        setAt(k);
      },
      Math.max(0, HOLD - (performance.now() - last.current))
    );
  });
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // how far the needle is through the frame on the screen: its slow camera move
  const along = useTransform([x, cut], ([v, k]: number[]) => between(v, runs[k].from, runs[k].to));

  // the needle follows the page, unless somebody has hold of the strip
  const held = useRef<"" | "mouse" | "key">("");
  const take = (k: number, by: "mouse" | "key") => {
    held.current = by;
    const middle = (runs[k].from + runs[k].to) / 2;
    if (reduced) x.jump(middle);
    else aim.set(middle);
  };
  const letGo = () => {
    held.current = "";
    if (!reduced) aim.set(run.get());
  };
  useMotionValueEvent(run, "change", (v) => {
    if (reduced || held.current === "key") return;
    held.current = "";
    aim.set(v);
  });

  const on = frames[at];

  return (
    <section
      ref={section}
      data-track-section="showreel"
      aria-label="Frames from the films"
      className="showreel"
      style={{ ["--screens" as string]: 1 + TRAVEL * frames.length, ["--sum" as string]: sum }}
    >
      <div className="showreel-stage">
        <m.div className="showreel-screen" style={{ scale: size, ["--along" as string]: along }}>
          {frames.map((f, k) =>
            // the next two are fetched before they are wanted
            k > at + 2 ? null : (
              <span
                key={f.slug}
                className="showreel-frame"
                data-on={k === at || undefined}
                data-move={MOVES[k % MOVES.length]}
                style={{ backgroundImage: `url(${imageLoader({ src: f.src, width: 384 })})`, backgroundPosition: f.keep }}
              >
                <Image src={f.src} alt="" fill sizes="(max-aspect-ratio: 6/5) 48vw, 100vw" style={{ objectPosition: f.keep }} className="object-cover" />
              </span>
            )
          )}
          <CutLink href={"/film/" + on.slug} label={on.client} tabIndex={-1} aria-hidden="true" data-track="showreel-screen" className="absolute inset-0 z-10" />
        </m.div>

        <m.div className="showreel-words" style={{ opacity: words, y: rise }} aria-hidden="true">
          <div>
            <p className="display showreel-name">{on.client}</p>
            <p className="mono mt-3 text-[color:var(--ink-soft)] md:mt-4">{on.where}</p>
            <Held note={on.waiting} className="mt-4 bg-[rgba(11,11,12,0.84)]" />
          </div>
          <CutLink href={"/film/" + on.slug} label={on.client} tabIndex={-1} data-track="showreel-story" className="pill pill-solid pointer-events-auto shrink-0 px-6 py-4">
            Read the story
            <span>&rarr;</span>
          </CutLink>
        </m.div>

        <m.div className="showreel-strip" style={{ opacity: words, y: rise }}>
          <ul onPointerLeave={letGo}>
            {frames.map((f, k) => (
              <li key={f.slug} data-on={k === at || undefined} style={{ ["--ratio" as string]: ratioOf(f) }}>
                <CutLink
                  href={"/film/" + f.slug}
                  label={f.client}
                  data-track="showreel-frame"
                  onPointerMove={(e) => e.pointerType === "mouse" && take(k, "mouse")}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && take(k, "key")}
                  onBlur={letGo}
                >
                  <Image src={f.src} alt="" fill sizes="(max-aspect-ratio: 6/5) 8vw, 16vw" style={{ objectPosition: f.keep }} className="object-cover" />
                  <span className="sr-only">{f.client}: read the story</span>
                </CutLink>
              </li>
            ))}
          </ul>
          <m.span aria-hidden="true" className="showreel-needle" style={{ x: needle }}>
            <Needle long className="showreel-point" />
          </m.span>
        </m.div>
      </div>
    </section>
  );
}
