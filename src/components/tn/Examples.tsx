import { ClipCard } from "@/components/tn/ClipCard";
import { FilmRows } from "@/components/tn/FilmRows";
import { ASKED, ONE_FILM } from "@/lib/examples";
import { credited, storyOf } from "@/lib/stories";

/** Strategy shown rather than described: the questions that became films (lib/examples). */
export function Asked() {
  return (
    <div>
      <p className="mono mb-5">{ASKED.label}</p>
      <FilmRows clips={credited(ASKED.home)} track="example-strategy" />
    </div>
  );
}

/** Distribution: one film on the left, and a thread from it to each place it was published. */
export function OneFilm() {
  const { clip, places, label, client } = ONE_FILM;
  return (
    <div>
      <p className="mono mb-6">{label}</p>
      <div className="grid grid-cols-[minmax(0,38fr)_minmax(28px,14fr)_minmax(0,48fr)] items-stretch md:grid-cols-[minmax(0,36fr)_minmax(40px,18fr)_minmax(0,46fr)]">
        <ClipCard clip={{ ...clip, of: { client, story: storyOf(client) } }} sizes="(max-width: 1024px) 36vw, 18vw" track="example-distribution" caption={false} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="h-full w-full text-[color:var(--rule-strong)]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path vectorEffect="non-scaling-stroke" d="M0 50 C 55 50 45 16.6 100 16.6" />
          <path vectorEffect="non-scaling-stroke" d="M0 50 L 100 50" />
          <path vectorEffect="non-scaling-stroke" d="M0 50 C 55 50 45 83.4 100 83.4" />
        </svg>
        <ul className="grid grid-rows-3">
          {places.map((p) => (
            <li key={p.platform} className="flex items-center">
              <a href={p.url} target="_blank" rel="noopener noreferrer" data-track="example-distribution-place" className="group flex w-full items-center gap-3 py-4 pl-3 md:pl-5" aria-label={`${clip.title}, on ${p.platform} (opens in a new tab)`}>
                <span aria-hidden="true" className="-ml-[17px] h-2.5 w-2.5 shrink-0 rounded-full bg-[color:var(--ink)] md:-ml-[25px]" />
                <span className="face text-[clamp(24px,2.7vw,44px)] leading-none text-[color:var(--ink)]">{p.platform}</span>
                <span aria-hidden="true" className="ml-auto text-[20px] text-[color:var(--ink-mid)] transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[color:var(--ink)]">
                  &#8599;
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-6 text-[15px] leading-[1.5] text-[color:var(--ink-mid)]">
        &ldquo;{clip.title}&rdquo; for {client}
      </p>
    </div>
  );
}
