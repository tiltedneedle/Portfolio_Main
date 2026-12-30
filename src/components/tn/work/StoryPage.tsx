import type { ReactNode } from "react";
import { CutLink } from "@/components/room/CutLink";
import { CallButton } from "@/components/tn/CallButton";
import { ClipCard } from "@/components/tn/ClipCard";
import { FilmStrip } from "@/components/tn/FilmStrip";
import { FrameRow } from "@/components/tn/FrameRow";
import { Frames } from "@/components/tn/Frames";
import { Held } from "@/components/tn/Held";
import { LastWord } from "@/components/tn/Needle";
import { PageHead } from "@/components/tn/PageHead";
import { Pair } from "@/components/tn/results/Pair";
import { Reveal } from "@/components/tn/Reveal";
import { Together } from "@/components/tn/Screening";
import { ShotCard } from "@/components/tn/ShotCard";
import { Go } from "@/components/tn/work/StoryIndex";
import { bill, filmOfClip, filmOfShot, type Clip, type Shot } from "@/lib/clip";
import { CLOSING, RESULTS_COPY } from "@/lib/home-copy";
import { pairOf } from "@/lib/results";
import type { Line, Source, Story } from "@/lib/stories";
import { inLibrary, storyFilms } from "@/lib/tn-data";
import { cn } from "@/lib/utils";

/**
 * A case study. The name with the story in a line, and the work straight
 * after; the facts; who the client is, where they started and what they
 * wanted; the idea beside the film that shows it best, and the films that
 * came of it, as they went out; the results, with their dates and what was
 * counted; what the client says; and the way on.
 *
 * A part with nothing in it yet is left out, and the draft says what is still
 * to come (lib/stories). Where nobody has written the idea yet, the films
 * stand beside who the client is. No film is on the page twice, and the
 * player goes through all of them.
 */
export function StoryPage({ story, next }: { story: Story; next: Story }) {
  const told = !!story.approach?.length;
  const feature = told ? story.feature : undefined;
  const shots = (story.shots ?? []).filter((s) => s.src !== feature?.src).map((s) => (feature?.film && s.film?.id === feature.film.id ? { ...s, film: undefined } : s));
  const films = storyFilms(story, told ? 4 : 3);
  return (
    <Together films={bill([...shots.map(filmOfShot), feature && filmOfShot(feature), ...films.map(filmOfClip)])}>
      <article>
        <PageHead
          kicker={
            <CutLink href="/work" data-track="story-back" className="underline-draw">
              &larr; All the work
            </CutLink>
          }
          title={story.client}
          titleClass={story.client.length <= 16 ? "text-[clamp(76px,7.6vw,132px)]" : "text-[clamp(60px,5.6vw,98px)]"}
          lede={<span className="block max-w-[26ch] text-[clamp(20px,1.6vw,26px)] font-medium leading-[1.28] text-[color:var(--ink)] [text-wrap:balance]">{story.line}</span>}
          below={shots.length > 0 && <Pictures shots={shots} label={"Films made with " + story.client} />}
        />
        <Account story={story} films={told ? [] : films} />
        {told && <Idea lines={story.approach!} feature={feature} films={films} story={story} />}
        {story.results.length > 0 && <Results story={story} />}
        <Changed story={story} />
        {story.press && <Said title="In the press" line={story.press} />}
        {story.feedback && <Said title="In their words" line={story.feedback} />}
        <Ask note={story.missing} films={shots.length + films.length > 0} />
        <Next story={next} />
      </article>
    </Together>
  );
}

/** The work: in a row, or in a strip that goes on past the edge once there are three wide frames. */
function Pictures({ shots, label }: { shots: Shot[]; label: string }) {
  if (shots.filter((s) => s.ratio).length > 2) return <FilmStrip shots={shots} label={label} track="story-frame" eager />;
  return (
    <div className="page-col">
      <FrameRow shots={shots} sizes={shots.length === 1 ? "(max-width: 767px) 48vw, 80vw" : "(max-width: 767px) 48vw, 58vw"} label={label} track="story-frame" eager className="frame-row-low" />
    </div>
  );
}

/** The facts in a row, then who they are: with where they started and what they wanted, or with films of theirs. */
function Account({ story, films }: { story: Story; films: Clip[] }) {
  const { situation, objective, role } = story;
  const facts = (
    [
      ["With", story.person],
      ["Field", story.field],
      ["Place", story.place],
      ["What we did", role?.items.map((r, i) => (i ? r[0].toLowerCase() + r.slice(1) : r)).join(", ")],
    ] as const
  ).filter(([, v]) => v);
  return (
    <div className="page-col pb-[var(--band)] pt-9 md:pt-10">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:gap-x-12 lg:grid-cols-12">
        {facts.map(([k, v]) => (
          <div key={k} className={k === "With" || k === "What we did" ? "max-lg:col-span-2 lg:col-span-4" : "lg:col-span-2"}>
            <dt className="mono">{k}</dt>
            <dd className="mt-2 text-[17px] leading-[1.4] text-[color:var(--ink)] [text-wrap:balance]">{v}</dd>
            {k === "What we did" && role?.waiting && (
              <dd className="mt-3">
                <Held note={role.waiting} />
              </dd>
            )}
          </div>
        ))}
      </dl>
      {situation || objective ? (
        <div className="mt-9 grid grid-cols-1 gap-x-12 gap-y-9 border-t border-[color:var(--rule)] pt-9 md:mt-10 md:pt-10 lg:grid-cols-3">
          <Told title="The client">
            <Text line={{ text: story.context }} />
          </Told>
          {situation && (
            <Told title="Where it started" delay={0.06}>
              <Text line={situation} />
            </Told>
          )}
          {objective && (
            <Told title="The objective" delay={0.12}>
              <Text line={objective} />
            </Told>
          )}
        </div>
      ) : (
        <div className="mt-9 grid grid-cols-1 gap-x-12 gap-y-10 border-t border-[color:var(--rule)] pt-9 md:mt-10 md:pt-10 lg:grid-cols-12">
          <Reveal kind="rise" className={films.length > 1 ? "lg:col-span-5" : "lg:col-span-8"}>
            <h2 className="mono">The client</h2>
            <p className="mt-4 max-w-[34ch] text-[clamp(21px,1.75vw,29px)] font-medium leading-[1.32] text-[color:var(--ink)] [text-wrap:pretty]">{story.context}</p>
            <InLibrary story={story} className="mt-7" />
          </Reveal>
          {films.length > 0 && (
            <div data-track-section="story-films" className={films.length > 1 ? "lg:col-span-7" : "lg:col-span-3 lg:col-start-10"}>
              <Uprights clips={films} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Told({ title, delay = 0, children }: { title: string; delay?: number; children: ReactNode }) {
  return (
    <Reveal as="section" kind="rise" delay={delay}>
      <h2 className="face text-[clamp(26px,1.9vw,32px)] leading-[0.98] text-[color:var(--ink)]">{title}</h2>
      <div className="mt-3.5">{children}</div>
    </Reveal>
  );
}

/** The idea in a sentence and what followed from it, beside the film that shows it best, and under them the films it became. */
function Idea({ lines, feature, films, story }: { lines: Line[]; feature?: Shot; films: Clip[]; story: Story }) {
  const [first, ...rest] = lines;
  const [, idea, after] = /^(.+?[.?!])(?:\s+([\s\S]+))?$/.exec(first.text) ?? [null, first.text, ""];
  return (
    <section data-track-section="story-idea" className="page-col pb-[var(--band)]">
      <div className="grid grid-cols-1 items-center gap-x-[clamp(36px,4.2vw,76px)] gap-y-8 lg:grid-cols-12">
        {feature && (
          <Reveal kind="wipe" className="lg:order-2 lg:col-span-7">
            <ShotCard shot={feature} sizes="(max-width: 767px) 48vw, (max-width: 1023px) 92vw, 46vw" track="story-feature" />
          </Reveal>
        )}
        <Reveal kind="rise" delay={0.06} className={feature ? "lg:col-span-5" : "lg:col-span-8"}>
          <h2 className="mono">The idea</h2>
          <p className="mt-4 text-[clamp(27px,2.6vw,44px)] font-medium leading-[1.12] tracking-[-0.01em] text-[color:var(--ink)] [text-wrap:balance]">{idea}</p>
          <div className="mt-5 flex flex-col gap-4">
            {after && <Text line={{ text: after }} />}
            <Held note={first.waiting} />
            {rest.map((l) => (
              <Text key={l.text} line={l} />
            ))}
          </div>
        </Reveal>
      </div>
      {films.length > 0 && (
        <div className="mt-14 grid grid-cols-1 gap-x-12 gap-y-6 md:mt-16 lg:grid-cols-12">
          <Reveal kind="rise" className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 lg:col-span-3 lg:flex-col lg:justify-start lg:gap-y-5">
            <h2 className="display text-[length:var(--t-name)]">
              <LastWord text="What it became." />
            </h2>
            <InLibrary story={story} />
          </Reveal>
          <div className="lg:col-span-9">
            <Uprights clips={films} across={4} />
          </div>
        </div>
      )}
    </section>
  );
}

/** Films as they went out, side by side; on a phone, a row to swipe (globals.css, "the film row"). */
function Uprights({ clips, across = clips.length }: { clips: Clip[]; across?: number }) {
  // one by itself has a caption beside it on a phone
  if (clips.length === 1) return <ClipCard clip={clips[0]} dated small sizes="(max-width: 767px) 28vw, 20vw" track="story-clip" className="max-lg:grid max-lg:max-w-[460px] max-lg:grid-cols-[minmax(0,44%)_minmax(0,1fr)] max-lg:items-end max-lg:gap-4" />;
  return (
    <ul className="film-row" style={{ ["--n" as string]: across }}>
      {clips.map((c, i) => (
        <Reveal key={c.url} as="li" kind="rise" delay={i * 0.06}>
          <ClipCard clip={c} dated small sizes="(max-width: 767px) 28vw, 20vw" track="story-clip" />
        </Reveal>
      ))}
    </ul>
  );
}

/** On to the library, with this client chosen. */
function InLibrary({ story, className }: { story: Story; className?: string }) {
  if (!inLibrary(story)) return null;
  return (
    <CutLink href={`/work?client=${story.slug}#library`} label="Work" data-track="story-library" className={cn("slate-link inline-block text-[13px]", className)}>
      More of their films
    </CutLink>
  );
}

/** What came of it, in the light. */
function Results({ story }: { story: Story }) {
  return (
    <section data-track-section="story-results" className="lit">
      <div className="page-col grid grid-cols-1 gap-x-12 gap-y-9 py-[var(--band)] lg:grid-cols-12">
        <Reveal as="h2" kind="rise" className="display text-[length:var(--t-title)] lg:col-span-4">
          The <span className="em-serif">results.</span>
        </Reveal>
        <ul className="grid grid-cols-1 gap-x-12 gap-y-9 sm:grid-cols-2 lg:col-span-8">
          {story.results.map((r, i) => (
            <Reveal key={r.label} as="li" kind="rise" delay={i * 0.06}>
              <p className="display text-[clamp(64px,5.6vw,96px)]">{r.value}</p>
              <p className="mt-2 text-[18px] font-medium text-[color:var(--ink)] md:text-[20px]">{r.label}</p>
              {(r.detail || r.source) && (
                <p className="mt-1 max-w-[34ch] text-[16px] leading-[1.5]">
                  {r.detail} {r.source && <From source={r.source} />}
                </p>
              )}
              <Held note={r.waiting} className="mt-4" />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** What the client says. Until there is something to quote, the draft keeps its place in one line. */
/** The client's own account, before and after, where there is one to show (lib/results). */
function Changed({ story }: { story: Story }) {
  const pair = pairOf(story.slug);
  if (!pair) return null;
  return (
    <section data-track-section="story-before-after" className="page-col py-[var(--band)]">
      <Reveal kind="rise" className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 className="display text-[length:var(--t-title)]">
          <LastWord text={RESULTS_COPY.title} />
        </h2>
        <CutLink href="/results" data-track="story-results-all" className="slate-link text-[12.5px]">
          {RESULTS_COPY.more}
        </CutLink>
      </Reveal>
      <Pair pair={pair} from="story-before-after" className="mt-8 md:mt-10" />
      <Held note={pair.waiting} className="mt-4" />
    </section>
  );
}

function Said({ title, line }: { title: string; line: Line }) {
  return (
    <section className={cn("page-col", line.text ? "pt-[var(--band)]" : "flex flex-wrap items-center gap-x-8 gap-y-4 pt-10")}>
      <h2 className="mono">{title}</h2>
      {line.text && <blockquote className="mt-4 max-w-[36ch] text-[clamp(23px,2.2vw,36px)] font-medium leading-[1.24] text-[color:var(--ink)] [text-wrap:pretty]">&ldquo;{line.text}&rdquo;</blockquote>}
      {line.source && (
        <p className="mt-4 text-[17px]">
          <From source={line.source} />
        </p>
      )}
      <Held note={line.waiting} className={line.text ? "mt-5" : undefined} />
    </section>
  );
}

/** The one thing asked of whoever has read this far, before the next story. `films`: whether the page has any to point at. */
function Ask({ note, films }: { note?: string; films: boolean }) {
  return (
    <section data-track-section="story-ask" className="page-col py-[var(--band)]">
      {note && <Held note={note} className="mb-9 max-w-none" />}
      <div className="grid grid-cols-1 items-end gap-x-12 gap-y-6 lg:grid-cols-12">
        <Reveal as="h2" kind="rise" className="display text-[length:var(--t-title)] lg:col-span-7">
          <LastWord text={films ? "Want films like these?" : "Want films of your own?"} />
        </Reveal>
        <Reveal kind="rise" delay={0.08} className="lg:col-span-5">
          <p className="max-w-[40ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[18px]">{CLOSING.body}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
            <CallButton from="story" />
            <CutLink href="/work" data-track="story-all-work" className="slate-link text-[13px]">
              See all the work
            </CutLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** The next client: their name, their line and a frame of theirs. */
function Next({ story }: { story: Story }) {
  const [face] = story.face;
  return (
    <CutLink href={"/film/" + story.slug} label={story.client} data-track="story-next" className="group block bg-[color:var(--stage-lift)]">
      <span className="page-col grid grid-cols-1 items-center gap-x-12 gap-y-7 py-[calc(var(--band)*0.7)] md:grid-cols-12">
        <span className="block md:col-span-7">
          <span className="mono block text-[color:var(--ink-soft)]">Next story</span>
          <span className="display mt-4 block text-[length:var(--t-title)]">{story.client}</span>
          <span className="mt-3.5 block max-w-[38ch] text-[17px] leading-[1.45] text-[color:var(--ink-soft)] [text-wrap:pretty]">{story.line}</span>
          <Go />
        </span>
        {face && (
          <span className="block md:col-span-4 md:col-start-9">
            <Frames shots={[face]} sizes="(max-width: 767px) 48vw, 28vw" />
          </span>
        )}
      </span>
    </CutLink>
  );
}

function Text({ line }: { line: Line }) {
  return (
    <div>
      <p className="max-w-[46ch] text-[17px] leading-[1.58] text-[color:var(--ink-soft)] [text-wrap:pretty]">
        {line.text} {line.source && <From source={line.source} />}
      </p>
      <Held note={line.waiting} className="mt-3.5" />
    </div>
  );
}

function From({ source }: { source: Source }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      data-track="story-source"
      className="text-[0.84em] text-[color:var(--ink-mid)] underline sm:whitespace-nowrap decoration-[color:var(--rule-strong)] underline-offset-4 transition-colors hover:text-[color:var(--ink)] pointer-coarse:-my-[13px] pointer-coarse:inline-block pointer-coarse:py-[13px]"
    >
      {source.label} <span aria-hidden="true">&#8599;</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
