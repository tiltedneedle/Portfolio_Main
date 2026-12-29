"use client";

import Image from "next/image";
import { Held } from "@/components/tn/Held";
import { PlayMark } from "@/components/tn/PlayMark";
import { usePlay } from "@/components/tn/Screening";
import { filmOfShot, ratioOf, type Shot } from "@/lib/clip";
import { cn } from "@/lib/utils";

/**
 * A frame from a film, in its own shape: a wide one square-cornered, as a
 * still is, an upright one with a phone's corner. One with its film behind it
 * plays: the film's own title sits at its foot beside the play mark (where
 * there is room for it), and the player opens over the page. One without is a
 * picture.
 */
export function ShotCard({ shot, sizes, track, eager }: { shot: Shot; sizes: string; track: string; eager?: boolean }) {
  const play = usePlay();
  const film = filmOfShot(shot);
  const box = cn(shot.ratio ? "still" : "reel", "group @container block w-full text-left");
  const shape = shot.ratio ? { aspectRatio: ratioOf(shot) } : undefined;
  const picture = (
    <Image
      src={shot.src}
      alt={film ? "" : shot.alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      style={shot.keep ? { objectPosition: shot.keep } : undefined}
      className={cn("object-cover", film && "transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]")}
    />
  );

  return (
    <figure className="@container relative">
      {film ? (
        <button
          type="button"
          aria-label={"Play: " + film.title}
          data-track={track}
          onClick={() => play(film)}
          className={box}
          style={shape}
        >
          {picture}
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.78)] via-[rgba(0,0,0,0)_42%] to-transparent" />
          <span aria-hidden="true" className="absolute inset-x-4 bottom-4 flex items-end gap-3.5">
            <PlayMark className="h-11 w-11" />
            <span className="line-clamp-3 max-w-[34ch] pb-0.5 text-[14px] font-medium leading-[1.28] text-[#f2efe9] [text-wrap:balance] @max-[440px]:hidden md:text-[15px] @min-[640px]:text-[17px]">{film.title}</span>
          </span>
        </button>
      ) : (
        <span className={box} style={shape}>
          {picture}
        </span>
      )}
      {shot.waiting && (
        <figcaption className="pointer-events-none absolute left-3 right-3 top-3 z-10">
          <Held note={shot.waiting} className="bg-[rgba(11,11,12,0.84)] text-[#cfcac1] @max-[190px]:[&>.held-note]:sr-only" />
        </figcaption>
      )}
    </figure>
  );
}
