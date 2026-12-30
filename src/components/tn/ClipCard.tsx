"use client";

import Image from "next/image";
import { Held } from "@/components/tn/Held";
import { PlayMark } from "@/components/tn/PlayMark";
import { usePlay } from "@/components/tn/Screening";
import { filmOfClip, longDate, type Clip } from "@/lib/clip";
import { cn } from "@/lib/utils";

/**
 * A published film: its still, the words it went out under, and a player that
 * opens over the page with its own controls and captions. One with nothing to
 * play here opens where it was published.
 */
export function ClipCard({
  clip,
  sizes,
  track,
  caption = true,
  dated,
  small,
  className,
}: {
  clip: Clip;
  sizes: string;
  track: string;
  /** Its title under it. */
  caption?: boolean;
  /** And where it went out, and when. */
  dated?: boolean;
  /** A small one: its play mark to match. */
  small?: boolean;
  className?: string;
}) {
  const play = usePlay();
  const film = filmOfClip(clip);
  const wide = clip.shape === "wide";

  const face = (
    <>
      <Image
        src={clip.still}
        alt=""
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
      />
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.55)] via-transparent to-transparent" />
      <PlayMark away={!clip.id} className={cn("absolute shadow-[0_10px_24px_-10px_rgba(0,0,0,0.9)]", small ? "bottom-3 left-3 h-10 w-10" : "bottom-4 left-4")} />
    </>
  );
  const box = cn("reel group block w-full text-left", wide && "!aspect-video");

  return (
    <figure className={className}>
      {film ? (
        <button
          type="button"
          aria-label={"Play: " + clip.title}
          data-track={track}
          onClick={() => play(film)}
          className={box}
        >
          {face}
        </button>
      ) : (
        <a href={clip.url} target="_blank" rel="noopener noreferrer" aria-label={`${clip.title}, on ${clip.platform} (opens in a new tab)`} data-track={track} className={box}>
          {face}
        </a>
      )}
      {(caption || clip.waiting) && (
        <figcaption className={small ? "mt-4" : "mt-5"}>
          {caption && <span className={cn("block max-w-[30ch] text-[16px] font-medium leading-snug text-[color:var(--ink)] [text-wrap:pretty]", !small && "md:text-[17px]")}>{clip.title}</span>}
          {caption && clip.client && <span className="mono mt-2 block text-[11px]">{clip.client}</span>}
          {dated && (
            <span className="mono mt-2 block text-[11px]">
              {clip.platform}, <span className="whitespace-nowrap">{longDate(clip.posted)}</span>
            </span>
          )}
          <Held note={clip.waiting} className="mt-3" />
        </figcaption>
      )}
    </figure>
  );
}
