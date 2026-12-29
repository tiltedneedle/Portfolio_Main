"use client";

import Image from "next/image";
import { Held } from "@/components/tn/Held";
import { PlayMark } from "@/components/tn/PlayMark";
import { usePlay } from "@/components/tn/Screening";
import { filmOfShot, type Shot } from "@/lib/clip";

/** One film with the width of the page to itself: press anywhere on it (globals.css, "the feature"). */
export function Feature({ shot }: { shot: Shot }) {
  const play = usePlay();
  const film = filmOfShot(shot);
  if (!film) return null;
  return (
    <div data-track-section="story-feature" className="relative">
      <button type="button" aria-label={"Play: " + film.title} data-track="story-feature" onClick={() => play(film)} className="feature group">
        <span className="feature-face">
          <span className="drift">
            <Image src={shot.src} alt="" fill sizes="(max-width: 767px) 48vw, 100vw" style={{ objectPosition: shot.keep }} className="object-cover" />
          </span>
        </span>
        <span aria-hidden="true" className="feature-words">
          <PlayMark className="h-14 w-14 md:h-[88px] md:w-[88px] md:[&_svg]:h-[30px] md:[&_svg]:w-[30px]" />
          <span className="max-w-[22ch] text-[clamp(23px,3.5vw,60px)] font-medium leading-[1.1] text-[color:var(--ink)] [text-wrap:balance]">{film.title}</span>
        </span>
      </button>
      <Held note={shot.waiting} className="pointer-events-none absolute left-5 top-5 bg-[rgba(11,11,12,0.84)] md:left-10" />
    </div>
  );
}
