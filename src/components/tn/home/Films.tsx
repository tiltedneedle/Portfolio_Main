import { ClipCard } from "@/components/tn/ClipCard";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { Together } from "@/components/tn/Screening";
import { bill, filmOfClip } from "@/lib/clip";
import { FILMS } from "@/lib/home-copy";
import { onPhone, onScreen } from "@/lib/sizes";
import type { RowFilm } from "@/lib/stories";

/**
 * The first thing after the headline: five upright films in a row, each from
 * another client, to play where they stand. On a phone the row is swiped
 * (globals.css, "the film row").
 */
export function Films({ films }: { films: RowFilm[] }) {
  return (
    <section data-track-section="films" className="page-col grid grid-cols-1 gap-x-[clamp(28px,3vw,56px)] gap-y-9 pb-[calc(var(--band)*0.45)] pt-[var(--band)] lg:grid-cols-[minmax(0,2fr)_minmax(0,9fr)]">
      <Reveal kind="rise">
        <Kicker>{FILMS.label}</Kicker>
        <h2 className="display mt-5 text-[length:var(--t-name)]">
          <LastWord text={FILMS.title} />
        </h2>
        <p className="mt-4 max-w-[30ch] text-[16px] leading-[1.5] text-[color:var(--ink-soft)] [text-wrap:pretty]">{FILMS.body}</p>
      </Reveal>
      <Together films={bill(films.map((f) => filmOfClip(f.clip)))}>
        <ul className="film-row">
          {films.map((f, i) => (
            <Reveal key={f.clip.url} as="li" kind="rise" delay={i * 0.06}>
              <ClipCard clip={f.clip} caption={false} small sizes={onPhone(41) + ", (max-width: 1023px) 18vw, " + onScreen(13)} track="film-row" />
              <p className="mt-4 text-[16px] font-medium leading-[1.25] text-[color:var(--ink)]">{f.client}</p>
              <p className="mono mt-1.5 text-[11px]">{f.field}</p>
            </Reveal>
          ))}
        </ul>
      </Together>
    </section>
  );
}
