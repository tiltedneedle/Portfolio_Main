"use client";

import Image from "next/image";
import { Held } from "@/components/tn/Held";
import { PlayMark } from "@/components/tn/PlayMark";
import { usePlay } from "@/components/tn/Screening";
import { bill, filmOfClip, type Clip } from "@/lib/clip";

const ROW = "group grid w-full grid-cols-[44px_1fr_auto] items-center gap-3.5 py-2.5 text-left";

/**
 * Published films as a short list to read: each one's still, its title and
 * whose it is, and a player over the page. One with nothing to play here
 * opens where it was published.
 */
export function FilmRows({ clips, track }: { clips: Clip[]; track: string }) {
  const play = usePlay();
  const films = clips.map(filmOfClip);
  return (
    <ul className="mt-2.5">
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
      <span className="relative block aspect-[4/5] overflow-hidden rounded-[6px] bg-[color:var(--stage-2)]">
        <Image src={clip.still} alt="" fill sizes="44px" className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110" />
      </span>
      <span>
        <span className="block text-[15.5px] font-medium leading-[1.28] text-[color:var(--ink)] [text-wrap:pretty]">{clip.title}</span>
        {clip.client && <span className="mt-0.5 block text-[13.5px] text-[color:var(--ink-mid)]">{clip.client}</span>}
      </span>
      <PlayMark
        away={!clip.id}
        className="h-9 w-9 bg-transparent text-[color:var(--ink)] shadow-[inset_0_0_0_1px_var(--rule-strong)] transition-[background-color,color,transform] group-hover:bg-[color:var(--ink)] group-hover:text-[color:var(--stage)] [&>svg]:h-3.5 [&>svg]:w-3.5"
      />
    </>
  );
}
