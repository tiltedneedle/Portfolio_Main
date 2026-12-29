import type { ReactNode } from "react";
import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { HeroDust } from "@/components/room/HeroDust";
import { CallButton } from "@/components/tn/CallButton";
import { ClipCard } from "@/components/tn/ClipCard";
import { FilmStrip } from "@/components/tn/FilmStrip";
import { FrameRow } from "@/components/tn/FrameRow";
import { Held } from "@/components/tn/Held";
import { LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { Together } from "@/components/tn/Screening";
import { Feature } from "@/components/tn/work/Feature";
import { bill, filmOfClip, filmOfShot, type Clip, type Shot } from "@/lib/clip";
import { CLOSING } from "@/lib/home-copy";
import { wideFace, type Line, type Source, type Story } from "@/lib/stories";
import { inLibrary, storyFilms } from "@/lib/tn-data";
import { cn } from "@/lib/utils";

/**
 * A case study. The name with the story in a line, and the work across the
 * screen straight after; the facts; who the client is, where they started and
 * what they wanted; one film with the whole width; the idea, set large, and
 * films that came of it, upright, as they went out; the results, with their
 * dates and what was counted; and what the client says.
 *
 * A part with nothing in it yet is left out, and the draft says what is still
 * to come (lib/stories). No film is on the page twice, and the player goes
 * through all of them. One film by itself stands beside who the client is.
 */
export function StoryPage({ story, next }: { story: Story; next: Story }) {
  const told = !!story.approach?.length;
  const { feature } = story;
  const strip = (story.shots ?? []).filter((s) => s.src !== feature?.src).map((s) => (feature?.film && s.film?.id === feature.film.id ? { ...s, film: undefined } : s));
  const films = storyFilms(story, told ? 4 : 3);
  const one = !told && films.length === 1 ? films[0] : undefined;
  return (
    <Together films={bill([...strip.map(filmOfShot), feature && filmOfShot(feature), ...films.map(filmOfClip)])}>
      <article>
        <Top story={story} shots={strip} />
        <Account story={story} film={one} />
        {feature && <Feature shot={feature} />}
        {told ? <Idea lines={story.approach!} films={films} story={story} /> : films.length > 1 && <Films clips={films} story={story} />}
        {story.results.length > 0 && <Results story={story} />}
        {story.feedback && <Said line={story.feedback} />}

        <Ask note={story.missing} films={!!feature || strip.length + films.length > 0} />
        <Next story={next} />
      </article>
    </Together>
  );
}

/** The name's size: it and the line beside it leave the first screen to the pictures. */
const NAME = (n: number) => (n <= 6 ? "text-[min(33vw,230px)] lg:text-[min(16vw,270px)]" : n <= 16 ? "text-[min(21.5vw,170px)] lg:text-[min(9.6vw,156px)]" : "text-[min(18vw,140px)] lg:text-[min(8.2vw,144px)]");

function Top({ story, shots }: { story: Story; shots: Shot[] }) {
  return (
    <header data-track-section="hero" className="relative overflow-hidden">
      <HeroDust />
      <div className="relative mx-auto grid max-w-[1600px] grid-cols-1 items-end gap-x-8 gap-y-6 px-5 pt-28 md:px-10 md:pt-32 lg:grid-cols-12">
        <CutLink href="/work" data-track="story-back" className="enter-rise mono underline-draw justify-self-start lg:col-span-12">
          &larr; All the work
        </CutLink>
        <h1 className={cn("display lg:col-span-8", NAME(story.client.length))}>
          <span className="-mb-[0.26em] block overflow-hidden">
            <span className="enter-mask block pb-[0.26em]" style={{ animationDelay: "0.06s" }}>
              {story.client}
            </span>
          </span>
        </h1>
        <p className="enter-rise max-w-[25ch] text-[clamp(22px,1.95vw,32px)] font-medium leading-[1.22] text-[color:var(--ink)] [text-wrap:balance] lg:col-span-4 lg:pb-[0.7vw]" style={{ animationDelay: "0.2s" }}>
          {story.line}
        </p>
      </div>
      <div className="enter-rise relative mt-9 md:mt-12" style={{ animationDelay: "0.3s" }}>
        <Pictures shots={shots} label={"Films made with " + story.client} />
      </div>
    </header>
  );
}

/** The work across the screen: in a row, each frame whole, or in a strip that goes on past the edge once there are three wide ones. */
function Pictures({ shots, label }: { shots: Shot[]; label: string }) {
  if (!shots.length) return null;
  if (shots.filter((s) => s.ratio).length > 2) return <FilmStrip shots={shots} label={label} track="story-frame" eager />;
  return <FrameRow shots={shots} sizes={shots.length === 1 ? "(max-width: 767px) 48vw, 100vw" : "(max-width: 767px) 48vw, 56vw"} label={label} track="story-frame" eager />;
}

/** The facts in a row, then who they are, where they started and what they wanted: side by side when there is more than the first. */
function Account({ story, film }: { story: Story; film?: Clip }) {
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
    <div className="mx-auto max-w-[1600px] px-5 pb-20 pt-10 md:px-10 md:pb-32 md:pt-14">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-7 md:gap-x-8 lg:grid-cols-12">
        {facts.map(([k, v]) => (
          <div key={k} className={k === "With" || k === "What we did" ? "max-lg:col-span-2 lg:col-span-4" : "lg:col-span-2"}>
            <dt className="mono">{k}</dt>
            <dd className="mt-2.5 text-[17px] leading-[1.4] text-[color:var(--ink)] [text-wrap:balance] md:text-[19px]">{v}</dd>
            {k === "What we did" && role?.waiting && (
              <dd className="mt-3">
                <Held note={role.waiting} />
              </dd>
            )}
          </div>
        ))}
      </dl>
      {situation || objective ? (
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 border-t border-[color:var(--rule)] pt-12 md:mt-20 md:pt-20 lg:grid-cols-12">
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
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 border-t border-[color:var(--rule)] pt-12 md:mt-20 md:grid-cols-12 md:pt-20">
          <Reveal kind="rise" className={film ? "md:col-span-7" : "md:col-span-12"}>
            <h2 className="mono">The client</h2>
            <p className={cn("mt-6 text-[clamp(27px,3.7vw,64px)] font-medium leading-[1.14] text-[color:var(--ink)] [text-wrap:pretty]", film ? "max-w-[19ch]" : "max-w-[31ch]")}>{story.context}</p>
          </Reveal>
          {film && (
            <Reveal kind="rise" delay={0.08} className="md:col-span-4 md:col-start-9 lg:col-span-3 lg:col-start-10">
              {/* on a phone its title stands beside it */}
              <ClipCard clip={film} dated sizes="(max-width: 767px) 28vw, 24vw" track="story-clip" className="max-md:grid max-md:grid-cols-[minmax(0,50vw)_minmax(0,1fr)] max-md:items-end max-md:gap-4 max-md:[&>figcaption]:mt-0" />
            </Reveal>
          )}
        </div>
      )}
    </div>
  );
}

function Band({ children }: { children: ReactNode }) {
  return <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-14 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-12">{children}</div>;
}

function Told({ title, delay = 0, children }: { title: string; delay?: number; children: ReactNode }) {
  return (
    <Reveal as="section" kind="rise" delay={delay} className="lg:col-span-4">
      <h2 className="face text-[clamp(30px,2.6vw,44px)] leading-[0.95] text-[color:var(--ink)]">{title}</h2>
      <div className="mt-5 md:mt-6">{children}</div>
    </Reveal>
  );
}

/** The idea in a sentence, as large as a heading, what followed from it beside that, and the films it became. */
function Idea({ lines, films, story }: { lines: Line[]; films: Clip[]; story: Story }) {
  const [first, ...rest] = lines;
  const [, idea, after] = /^(.+?[.?!])(?:\s+([\s\S]+))?$/.exec(first.text) ?? [null, first.text, ""];
  return (
    <section data-track-section="story-idea">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal kind="rise">
          <h2 className="mono">The idea</h2>
        </Reveal>
        <div className="mt-6 grid grid-cols-1 items-end gap-x-8 gap-y-8 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-8">
            <p className="max-w-[19ch] text-[clamp(36px,5.2vw,92px)]/[1.04] font-medium tracking-[-0.012em] text-[color:var(--ink)] [text-wrap:balance]">{idea}</p>
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="flex flex-col gap-5 lg:col-span-4 lg:pb-3">
            {after && <Text line={{ text: after }} />}
            <Held note={first.waiting} />
            {rest.map((l) => (
              <Text key={l.text} line={l} />
            ))}
          </Reveal>
        </div>
        {films.length > 0 && (
          <div className="mt-16 md:mt-28">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
              <h2 className="mono">What it became</h2>
              <InLibrary story={story} />
            </div>
            <Uprights clips={films} className="mt-6 md:mt-8 md:grid-cols-4" />
          </div>
        )}
      </div>
    </section>
  );
}

/** Films, where nobody has written the idea behind them yet. */
function Films({ clips, story }: { clips: Clip[]; story: Story }) {
  return (
    <section data-track-section="story-films">
      <Band>
        <div className="flex flex-col items-start justify-between gap-6 lg:col-span-3">
          <Reveal as="h2" kind="rise" className="display text-[clamp(60px,7vw,124px)]">
            More <span className="em-serif">films.</span>
          </Reveal>
          <InLibrary story={story} />
        </div>
        <Uprights clips={clips} className="md:grid-cols-3 lg:col-span-9" />
      </Band>
    </section>
  );
}

/** Films as they went out, side by side; on a phone, a row to swipe. */
function Uprights({ clips, className }: { clips: Clip[]; className?: string }) {
  return (
    <ul className={cn("flex snap-x snap-mandatory gap-3.5 max-md:-mx-5 max-md:overflow-x-auto max-md:px-5 max-md:pb-3 max-md:[scrollbar-width:none] md:grid md:gap-6 lg:gap-8 max-md:[&::-webkit-scrollbar]:hidden", className)}>
      {clips.map((c) => (
        <li key={c.url} className="max-md:w-[64vw] max-md:max-w-[280px] max-md:shrink-0 max-md:snap-center">
          <ClipCard clip={c} dated sizes="(max-width: 767px) 28vw, 24vw" track="story-clip" />
        </li>
      ))}
    </ul>
  );
}

/** On to the library, with this client chosen. */
function InLibrary({ story }: { story: Story }) {
  if (!inLibrary(story)) return null;
  return (
    <CutLink href={`/work?client=${story.slug}#library`} label="Work" data-track="story-library" className="slate-link text-[13px]">
      More of their films
    </CutLink>
  );
}

/** What came of it, in the light. */
function Results({ story }: { story: Story }) {
  return (
    <section data-track-section="story-results" className="lit">
      <Band>
        <Reveal as="h2" kind="rise" className="display text-[clamp(44px,4.4vw,78px)] lg:col-span-3">
          The <span className="em-serif">results.</span>
        </Reveal>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:col-span-9">
          {story.results.map((r, i) => (
            <Reveal key={r.label} as="li" kind="rise" delay={i * 0.06}>
              <p className="display text-[clamp(104px,13.4vw,240px)]">{r.value}</p>
              <p className="mt-3 text-[20px] font-medium text-[color:var(--ink)] md:text-[24px]">{r.label}</p>
              {(r.detail || r.source) && (
                <p className="mt-1.5 max-w-[34ch] text-[16px] leading-[1.5] md:text-[17px]">
                  {r.detail} {r.source && <From source={r.source} />}
                </p>
              )}
              <Held note={r.waiting} className="mt-5" />
            </Reveal>
          ))}
        </ul>
      </Band>
    </section>
  );
}

/** What the client says. Until there is something to quote, the draft keeps its place in one line. */
function Said({ line }: { line: Line }) {
  if (!line.text)
    return (
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-8 gap-y-4 px-5 pt-12 md:px-10 md:pt-16">
        <h2 className="mono">In their words</h2>
        <Held note={line.waiting} />
      </div>
    );
  return (
    <section>
      <Band>
        <Reveal kind="rise" className="lg:col-span-10">
          <h2 className="mono">In their words</h2>
          <blockquote className="mt-6 text-[clamp(30px,4vw,68px)] font-medium leading-[1.14] text-[color:var(--ink)] [text-wrap:balance]">&ldquo;{line.text}&rdquo;</blockquote>
          <Held note={line.waiting} className="mt-6" />
        </Reveal>
      </Band>
    </section>
  );
}

/** The one thing asked of whoever has read this far, before the next story. `films`: whether the page has any to point at. */
function Ask({ note, films }: { note?: string; films: boolean }) {
  return (
    <section data-track-section="story-ask">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        {note && <Held note={note} className="mb-12 max-w-none md:mb-16" />}
        <div className="grid grid-cols-1 items-end gap-x-8 gap-y-8 lg:grid-cols-12">
          <Reveal as="h2" kind="rise" className="display text-[clamp(68px,9.8vw,176px)] lg:col-span-8">
            <LastWord text={films ? "Want films like these?" : "Want films of your own?"} />
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-4 lg:pb-3">
            <p className="max-w-[30ch] text-[18px] leading-[1.5] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[21px]">{CLOSING.body}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-6">
              <CallButton from="story" />
              <CutLink href="/work" data-track="story-all-work" className="slate-link text-[13px]">
                See all the work
              </CutLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** The next client's name, over their frame off the showreel. */
function Next({ story }: { story: Story }) {
  const frame = wideFace(story);
  return (
    <CutLink href={"/film/" + story.slug} label={story.client} data-track="story-next" data-face={frame ? "" : undefined} className="group next-story">
      {frame && (
        <span aria-hidden="true" className="next-story-face">
          <span className="drift">
            <Image src={frame.src} alt="" fill sizes="(max-width: 767px) 48vw, 100vw" style={{ objectPosition: frame.keep }} className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]" />
          </span>
        </span>
      )}
      <span className="next-story-words">
        <span className="mono block text-[color:var(--ink-soft)]">Next story</span>
        <span className={cn("display mt-4 block md:mt-5", NAME(story.client.length))}>{story.client}</span>
      </span>
    </CutLink>
  );
}

function Text({ line }: { line: Line }) {
  return (
    <div>
      <p className="max-w-[46ch] text-[17px] leading-[1.6] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[19px]">
        {line.text} {line.source && <From source={line.source} />}
      </p>
      <Held note={line.waiting} className="mt-4" />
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
      className="whitespace-nowrap text-[0.84em] text-[color:var(--ink-mid)] underline decoration-[color:var(--rule-strong)] underline-offset-4 transition-colors hover:text-[color:var(--ink)]"
    >
      {source.label} <span aria-hidden="true">&#8599;</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
