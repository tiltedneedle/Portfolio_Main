"use client";

import Image from "next/image";
import { Held } from "@/components/tn/Held";
import { PlayMark } from "@/components/tn/PlayMark";
import { usePlay } from "@/components/tn/Screening";
import { bill, filmOfClip, longDate, type Clip } from "@/lib/clip";

const ROW = "group grid w-full grid-cols-[56px_1fr_auto] items-center gap-4 py-4 text-left md:grid-cols-[72px_1fr_auto] md:gap-7 md:py-5";

/**
 * Published films as a list to read: each one's still, its title, and whose it
 * is, or where it went out and when; and a player over the page. One with
 * nothing to play here opens where it was published.
 */
export function FilmRows({ clips, track }: { clips: Clip[]; track: string }) {
  const play = usePlay();
  const films = clips.map(filmOfClip);
  return (
    <ul className="border-b border-[color:var(--rule)]">
      {clips.map((c, i) => {
        const film = films[i];
        return (
          <li key={c.url} className="border-t border-[color:var(--rule)]">
            {film ? (
              <button type="button" aria-label={"Play: " + c.title} data-track={track} onClick={() => play(film, bill(films))} className={ROW}>
                <Row clip={c} />
              </button>
            ) : (
              <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`${c.title}, on ${c.platform} (opens in a new tab)`} data-track={track} className={ROW}>
                <Row clip={c} />
              </a>
            )}
            <Held note={c.waiting} className="mb-4" />
          </li>
        );
      })}
    </ul>
  );
}

function Row({ clip }: { clip: Clip }) {
  return (
    <>
      <span className="relative block aspect-[4/5] overflow-hidden rounded-[8px] bg-[color:var(--stage-2)]">
        <Image src={clip.still} alt="" fill sizes="72px" className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110" />
      </span>
      <span>
        <span className="block text-[18px] font-medium leading-[1.25] text-[color:var(--ink)] [text-wrap:balance] md:text-[clamp(20px,1.75vw,27px)]">{clip.title}</span>
        {/* on one line, or on a phone one under the other */}
        <span className="mono mt-2 block text-[11px]">
          {clip.client ?? (
            <>
              {clip.platform}
              <span className="max-[480px]:hidden"> &middot; </span>
              <span className="whitespace-nowrap max-[480px]:block">{longDate(clip.posted)}</span>
            </>
          )}
        </span>
      </span>
      <PlayMark
        away={!clip.id}
        className="h-11 w-11 bg-transparent text-[color:var(--ink)] shadow-[inset_0_0_0_1px_var(--rule-strong)] transition-[background-color,color,transform] group-hover:bg-[color:var(--ink)] group-hover:text-[color:var(--stage)]"
      />
    </>
  );
}
