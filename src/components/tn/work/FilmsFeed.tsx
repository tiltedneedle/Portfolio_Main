"use client";

import { useRef } from "react";
import Image from "next/image";
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import type { FilmCardData } from "@/lib/tn-data";
import { cn } from "@/lib/utils";

const TILTS = [-2.5, 1.8, -1.2, 2.6, 1.4, -2.2, 2.4, -1.6];

/**
 * The eight films as a feed laid out on the table: tilted reels in four
 * columns that slide past each other as the page scrolls, the way a feed
 * moves under a thumb. Each straightens and lifts when pointed at.
 */
export function FilmsFeed({ films }: { films: FilmCardData[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = [
    useTransform(scrollYProgress, [0, 1], [40, -40]),
    useTransform(scrollYProgress, [0, 1], [110, -90]),
    useTransform(scrollYProgress, [0, 1], [10, -10]),
    useTransform(scrollYProgress, [0, 1], [140, -120]),
  ];

  return (
    <section ref={ref} data-track-section="films" className="mx-auto max-w-[1600px] px-5 pb-24 md:px-10 md:pb-40">
      <div className="grid grid-cols-2 gap-x-5 gap-y-14 md:gap-x-8 lg:grid-cols-4 lg:gap-y-24">
        {films.map((f, i) => (
          <FilmCard key={f.slug} film={f} tilt={TILTS[i % TILTS.length]} y={reduced ? undefined : drift[i % 4]} stagger={i % 2 === 1} />
        ))}
      </div>
    </section>
  );
}

function FilmCard({ film, tilt, y, stagger }: { film: FilmCardData; tilt: number; y?: MotionValue<number>; stagger: boolean }) {
  return (
    <m.div style={{ y }} className={cn(stagger && "max-lg:mt-16")}>
      <CutLink href={"/film/" + film.slug} label={film.client} data-track={"film-" + film.slug} className="group block">
        <div
          className="reel transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [transform:rotate(var(--t))] group-hover:[transform:rotate(0deg)_translateY(-10px)_scale(1.02)] group-focus-visible:[transform:rotate(0deg)]"
          style={{ ["--t" as string]: tilt + "deg" }}
        >
          {film.poster ? (
            <Image src={film.poster} alt="" fill sizes="(max-width: 1024px) 46vw, 24vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
          ) : (
            <div className="absolute inset-0 bg-[color:var(--stage-3)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.84)] via-[rgba(0,0,0,0.12)] to-transparent" />
          <span className="tag absolute left-3 top-3">{film.year}</span>
          <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
            <p className="face text-[clamp(30px,3.2vw,54px)] text-[color:var(--ink)]">{film.figure}</p>
            <p className="mt-2 text-[14px] leading-snug text-[color:var(--ink-soft)] md:text-[15px]">{film.rest}</p>
          </div>
          <span className="absolute right-3 top-3 grid h-11 w-11 scale-75 place-items-center rounded-full bg-[color:var(--ink)] text-[color:var(--stage)] opacity-0 shadow-[0_0_24px_-6px_rgba(242,239,233,0.35)] transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
            <span aria-hidden="true">&rarr;</span>
          </span>
        </div>
        <div className="mt-5 px-1">
          <p className="face text-[clamp(20px,1.8vw,28px)] leading-[0.95] text-[color:var(--ink)]">{film.client}</p>
          <p className="mono mt-2 text-[color:var(--ink-mid)]">{film.title}</p>
        </div>
      </CutLink>
    </m.div>
  );
}
