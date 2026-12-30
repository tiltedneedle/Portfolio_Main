import { ClipCard } from "@/components/tn/ClipCard";
import { FilmRows } from "@/components/tn/FilmRows";
import { ASKED, ONE_FILM } from "@/lib/examples";
import { credited, storyOf } from "@/lib/stories";

/** Strategy shown rather than described: questions that became films (lib/examples). */
export function Asked() {
  return (
    <div className="does-pad">
      <p className="mono text-[11px]">{ASKED.label}</p>
      <FilmRows clips={credited(ASKED.home)} track="example-strategy" />
    </div>
  );
}

/** Distribution: one film on the left, and a thread from it to each place it was published. */
export function OneFilm() {
  const { clip, places, label, client } = ONE_FILM;
  return (
    <div className="does-pad">
      <p className="mono text-[11px]">{label}</p>
      <div className="one-film">
        <ClipCard clip={{ ...clip, of: { client, story: storyOf(client) } }} small sizes="(max-width: 767px) 28vw, 10vw" track="example-distribution" caption={false} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="h-full w-full text-[color:var(--rule-strong)]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path vectorEffect="non-scaling-stroke" d="M0 50 C 55 50 45 16.6 100 16.6" />
          <path vectorEffect="non-scaling-stroke" d="M0 50 L 100 50" />
          <path vectorEffect="non-scaling-stroke" d="M0 50 C 55 50 45 83.4 100 83.4" />
        </svg>
        <ul className="grid grid-rows-3">
          {places.map((p) => (
            <li key={p.platform} className="flex items-center">
              <a href={p.url} target="_blank" rel="noopener noreferrer" data-track="example-distribution-place" className="group flex w-full items-center gap-2.5 py-3" aria-label={`${clip.title}, on ${p.platform} (opens in a new tab)`}>
                <span aria-hidden="true" className="-ml-1 h-2 w-2 shrink-0 rounded-full bg-[color:var(--ink)]" />
                <span className="text-[17px] font-medium text-[color:var(--ink)]">{p.platform}</span>
                <span aria-hidden="true" className="text-[15px] text-[color:var(--ink-mid)] transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[color:var(--ink)]">
                  &#8599;
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
