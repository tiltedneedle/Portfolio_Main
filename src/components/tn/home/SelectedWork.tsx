import { CutLink } from "@/components/room/CutLink";
import { CallButton } from "@/components/tn/CallButton";
import { ClipCard } from "@/components/tn/ClipCard";
import { Held } from "@/components/tn/Held";
import { LastWord, Needle } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { Together } from "@/components/tn/Screening";
import { ShotCard } from "@/components/tn/ShotCard";
import { bill, filmOfClip, filmOfShot } from "@/lib/clip";
import type { Story } from "@/lib/stories";
import { cn } from "@/lib/utils";

/**
 * Selected work: each lead story laid out its own way, not as a card in a
 * grid. The first runs the client's name across the page over three wide
 * frames that fill the screen; the second hangs one off the left edge, with a
 * phone's film standing over the foot of it. With each: who the client is,
 * what the studio did, what came of it, and the way into the whole story.
 * Until the middle two are confirmed the live site has neither, and the
 * story's own line has their room.
 */
export function SelectedWork({ stories, reserved }: { stories: Story[]; reserved?: string }) {
  return (
    <section data-track-section="selected-work" className="relative overflow-hidden">
      <div className="mx-auto max-w-[1600px] px-5 pt-20 md:px-10 md:pt-32">
        <Reveal kind="rise" className="flex flex-col justify-between gap-x-12 gap-y-4 border-t border-[color:var(--rule-strong)] pt-6 md:flex-row md:items-baseline md:pt-8">
          <h2 className="display text-[clamp(44px,4.4vw,78px)]">
            <LastWord text="Selected work." />
          </h2>
          <p className="max-w-[40ch] text-[17px] leading-[1.5] text-[color:var(--ink-soft)] md:text-[19px]">Who the client is, what we made with them, and the films themselves.</p>
        </Reveal>
      </div>

      <div className="mt-14 flex flex-col gap-28 md:mt-20 md:gap-44">
        {stories.map((s, i) => (
          <Together key={s.slug} films={bill([...s.home.map(filmOfShot), ...s.clips.map(filmOfClip), ...(s.shots ?? []).map(filmOfShot)])}>
            {i % 2 === 0 ? <Across story={s} /> : <Beside story={s} />}
          </Together>
        ))}
        {reserved && (
          <div className="mx-auto w-full max-w-[1600px] px-5 md:px-10">
            <Reserved note={reserved} />
          </div>
        )}
      </div>

      <Reveal kind="rise" className="mx-auto mt-16 flex max-w-[1600px] flex-wrap items-center gap-x-9 gap-y-6 px-5 md:mt-24 md:px-10">
        <CallButton from="selected-work" />
        <CutLink href="/work" data-track="selected-all-work" className="slate-link text-[13px]">
          See all the work
        </CutLink>
      </Reveal>
    </section>
  );
}

function Name({ story }: { story: Story }) {
  return (
    <Reveal kind="rise" className="lead-name">
      <h3 className="display">
        <CutLink href={"/film/" + story.slug} data-track="selected-name" className="block transition-[text-shadow] duration-500 hover:[text-shadow:0_0_48px_rgba(242,239,233,0.32)]">
          {story.client}
        </CutLink>
      </h3>
      <p className="mono mt-4 md:mt-5">{[story.field, story.place].filter(Boolean).join(" · ")}</p>
    </Reveal>
  );
}

/** Whether this build has anything to say of what was done, or what came of it. */
const told = (s: Story) => !!s.role || s.results.length > 0;

function Line({ story, className }: { story: Story; className?: string }) {
  return <p className={cn("max-w-[24ch] text-[clamp(24px,2.3vw,38px)] font-medium leading-[1.18] text-[color:var(--ink)] [text-wrap:balance]", className)}>{story.line}</p>;
}

function Into({ story }: { story: Story }) {
  return (
    <>
      {story.person && <p className="mb-8 max-w-[34ch] text-[17px] leading-[1.45] text-[color:var(--ink-soft)] [text-wrap:balance] md:text-[18px]">{story.person}</p>}
      <CutLink href={"/film/" + story.slug} data-track="selected-story" className="pill pill-outline px-6 py-4">
        Read the story
        <span className="sr-only">: {story.client}</span>
        <span aria-hidden="true">&rarr;</span>
      </CutLink>
    </>
  );
}

function Did({ story }: { story: Story }) {
  if (!story.role) return null;
  return (
    <>
      <h4 className="mono">What we did</h4>
      <ul className="mt-4 text-[17px] leading-[1.65] text-[color:var(--ink)] md:text-[18px]">
        {story.role.items.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <Held note={story.role.waiting} className="mt-4" />
    </>
  );
}

/** The first result this build may show. */
function Came({ story }: { story: Story }) {
  const result = story.results[0];
  if (!result) return null;
  return (
    <>
      <h4 className="mono">The result</h4>
      <p className="mt-3">
        <span className="display block text-[clamp(72px,7vw,120px)]">{result.value}</span>
        <span className="mt-2 block text-[17px] font-medium text-[color:var(--ink)] md:text-[18px]">{result.label}</span>
        {result.detail && <span className="mt-1 block max-w-[30ch] text-[15px] leading-[1.5] text-[color:var(--ink-mid)]">{result.detail}</span>}
      </p>
      <Held note={result.waiting} className="mt-4" />
    </>
  );
}

/** The name across the page, three frames across the screen, the account of it in three columns under them. */
function Across({ story }: { story: Story }) {
  return (
    <article>
      <div className="mx-auto w-full max-w-[1600px] px-5 md:px-10">
        <Name story={story} />
      </div>
      {story.home.length > 0 && (
        <ul aria-label={"Films made with " + story.client} className="trio mt-8 md:mt-11">
          {story.home.map((s, i) => (
            <Reveal key={s.src} as="li" kind="wipe" delay={i * 0.14}>
              <ShotCard shot={s} sizes={i ? "(max-width: 767px) 48vw, 34vw" : "(max-width: 767px) 48vw, 67vw"} track="selected-clip" />
            </Reveal>
          ))}
        </ul>
      )}
      {told(story) ? (
        <div className="mx-auto mt-10 grid w-full max-w-[1600px] grid-cols-2 gap-x-6 gap-y-11 px-5 md:mt-14 md:gap-x-8 md:px-10 lg:grid-cols-12">
          <Reveal kind="rise" className="col-span-2 lg:col-span-6">
            <Line story={story} className="mb-5" />
            <Into story={story} />
          </Reveal>
          <Reveal kind="rise" delay={0.06} className="lg:col-span-3 lg:col-start-7">
            <Did story={story} />
          </Reveal>
          <Reveal kind="rise" delay={0.12} className="lg:col-span-3">
            <Came story={story} />
          </Reveal>
        </div>
      ) : (
        <div className="mx-auto mt-10 grid w-full max-w-[1600px] grid-cols-1 items-end gap-x-8 gap-y-5 px-5 md:mt-14 md:px-10 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-8">
            <Line story={story} className="max-w-[23ch] text-[clamp(27px,3.9vw,66px)] leading-[1.12]" />
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-4 lg:pb-2">
            <Into story={story} />
          </Reveal>
        </div>
      )}
    </article>
  );
}

/** A wide frame off the left edge with a phone's film over the foot of it, and the words to the right. */
function Beside({ story }: { story: Story }) {
  const [wide] = story.home;
  const reel = story.clips.find((c) => c.id && c.shape !== "wide" && !c.waiting);
  return (
    <article className="lead-pair mx-auto w-full max-w-[1600px] px-5 md:px-10">
      <Name story={story} />
      <div className="lead-frames max-lg:mt-8">
        {wide && (
          <Reveal kind="wipe" className="lead-wide">
            <ShotCard shot={wide} sizes="(max-width: 767px) 48vw, (max-width: 1023px) 96vw, 62vw" track="selected-clip" />
          </Reveal>
        )}
        <div className="lead-foot">
          {reel && (
            <Reveal kind="rise" delay={0.3} className="lead-reel">
              <ClipCard clip={reel} caption={false} sizes="(max-width: 767px) 28vw, (max-width: 1023px) 32vw, 20vw" track="selected-clip" />
            </Reveal>
          )}
          {told(story) ? (
            <div className="grid gap-x-8 gap-y-8 pt-7 md:grid-cols-2 md:pt-10">
              <Reveal kind="rise">
                <Did story={story} />
              </Reveal>
              <Reveal kind="rise" delay={0.06}>
                <Came story={story} />
              </Reveal>
            </div>
          ) : (
            <Reveal kind="rise" className="pt-7 md:pt-10 lg:hidden">
              <Line story={story} />
              <div className="mt-5 max-md:hidden">
                <Into story={story} />
              </div>
            </Reveal>
          )}
        </div>
      </div>
      <Reveal kind="rise" delay={0.06} className={cn("lead-words pt-10 lg:pt-12", !told(story) && "max-md:pt-7 md:max-lg:hidden")}>
        <Line story={story} className={cn("mb-5", !told(story) && "max-lg:hidden")} />
        <Into story={story} />
      </Reveal>
    </article>
  );
}

/** The draft's third seat. The live site never shows it. */
function Reserved({ note }: { note: string }) {
  return (
    <div className="seat relative flex flex-col justify-between gap-x-10 gap-y-5 overflow-hidden p-6 md:flex-row md:items-center md:px-10 md:py-9">
      <Needle long className="absolute right-[38%] top-[-60%] h-[230%] text-[color:var(--rule)] max-md:hidden" />
      <p className="display relative text-[clamp(38px,4.4vw,78px)] text-[color:var(--ink-mid)]">
        <LastWord text="Third story." />
      </p>
      <Held note={note} className="relative self-start md:self-center" />
    </div>
  );
}
