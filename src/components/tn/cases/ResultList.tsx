"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import type { FilmCardData } from "@/lib/tn-data";

/**
 * All eight results as one list, figure first. Pointing at a row fills it
 * with light from the left, and on a mouse the film's still follows the pointer.
 */
export function ResultList({ films }: { films: FilmCardData[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [fine, setFine] = useState(false);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.5 });

  useEffect(() => {
    const q = window.matchMedia("(hover: hover) and (pointer: fine)");
    const set = () => setFine(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  const follow = fine && !reduced;
  const shown = hover !== null ? films[hover] : null;

  return (
    <section data-track-section="results-list" className="border-t border-[color:var(--rule)]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
        <h2 className="mono">All eight results</h2>
        <div
          className="relative mt-10"
          onPointerMove={(e) => {
            if (!follow) return;
            const r = e.currentTarget.getBoundingClientRect();
            x.set(e.clientX - r.left);
            y.set(e.clientY - r.top);
          }}
          onPointerLeave={() => setHover(null)}
        >
          <ul className="border-b border-[color:var(--rule)]">
            {films.map((f, k) => (
              <li key={f.slug} onPointerEnter={() => setHover(k)} className="border-t border-[color:var(--rule)]">
                <CutLink
                  href={"/film/" + f.slug}
                  label={f.client}
                  data-track={"result-" + f.slug}
                  className="group relative flex flex-col gap-1 overflow-hidden px-1 py-6 md:grid md:grid-cols-[minmax(180px,22%)_1fr_minmax(150px,20%)_40px] md:items-baseline md:gap-8 md:px-4 md:py-8"
                >
                  <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-[color:var(--ink)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                  <span className="face tabular relative text-[clamp(40px,4.6vw,80px)] text-[color:var(--ink)] transition-colors duration-300 group-hover:text-[color:var(--stage)] group-focus-visible:text-[color:var(--stage)]">
                    {f.figure}
                  </span>
                  <span className="relative text-[18px] font-medium leading-snug text-[color:var(--ink)] transition-colors duration-300 group-hover:text-[color:var(--stage)] group-focus-visible:text-[color:var(--stage)] md:text-[22px]">
                    {f.rest}
                  </span>
                  <span className="mono relative text-[color:var(--ink-mid)] transition-colors duration-300 group-hover:text-[color:var(--stage)] group-focus-visible:text-[color:var(--stage)]">
                    {f.client} &middot; {f.year}
                  </span>
                  <span aria-hidden="true" className="relative hidden text-[22px] text-[color:var(--ink-mid)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[color:var(--stage)] group-focus-visible:text-[color:var(--stage)] md:block">
                    &#8599;
                  </span>
                </CutLink>
              </li>
            ))}
          </ul>

          {follow && (
            <m.div aria-hidden="true" style={{ x: sx, y: sy }} className="pointer-events-none absolute left-0 top-0 z-20">
              <AnimatePresence>
                {shown?.poster && (
                  <m.div
                    key={shown.slug}
                    initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                    animate={{ opacity: 1, scale: 1, rotate: -5 }}
                    exit={{ opacity: 0, scale: 0.9, rotate: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="reel absolute left-8 top-0 w-[170px] -translate-y-1/2"
                  >
                    <Image src={shown.poster} alt="" fill sizes="170px" className="object-cover" />
                  </m.div>
                )}
              </AnimatePresence>
            </m.div>
          )}
        </div>
      </div>
    </section>
  );
}
