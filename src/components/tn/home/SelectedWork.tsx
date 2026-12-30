import { CutLink } from "@/components/room/CutLink";
import { CallButton } from "@/components/tn/CallButton";
import { Held } from "@/components/tn/Held";
import { LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { Together } from "@/components/tn/Screening";
import { ShotCard } from "@/components/tn/ShotCard";
import { bill, filmOfClip, filmOfShot } from "@/lib/clip";
import type { Story } from "@/lib/stories";
import { cn } from "@/lib/utils";

/**
 * Selected work: each lead story as a picture from it and, beside that, who
 * the client is, what the studio did, what came of it and the way into the
 * whole story. The picture changes sides from one to the next. What was done
 * and what came of it show once they are confirmed (lib/stories).
 */
export function SelectedWork({ stories, reserved }: { stories: Story[]; reserved?: string }) {
  return (
    <section data-track-section="selected-work" className="page-col py-[var(--band)]">
      <Reveal kind="rise" className="flex flex-col justify-between gap-x-12 gap-y-4 md:flex-row md:items-end">
        <h2 className="display text-[length:var(--t-title)]">
          <LastWord text="Selected work." />
        </h2>
        <p className="max-w-[40ch] text-[17px] leading-[1.5] text-[color:var(--ink-soft)] md:pb-1">Who the client is, what we made with them, and the films themselves.</p>
      </Reveal>

      <div className="mt-9 flex flex-col gap-16 md:mt-12 md:gap-20">
        {stories.map((s, i) => (
          <Together key={s.slug} films={bill([...s.home.map(filmOfShot), ...s.clips.map(filmOfClip), ...(s.shots ?? []).map(filmOfShot)])}>
            <Preview story={s} flip={i % 2 === 1} />
          </Together>
        ))}
        {reserved && <Reserved note={reserved} />}
      </div>

      <Reveal kind="rise" className="mt-14 flex flex-wrap items-center gap-x-9 gap-y-6 md:mt-16">
        <CallButton from="selected-work" />
        <CutLink href="/work" data-track="selected-all-work" className="slate-link text-[13px]">
          See all the work
        </CutLink>
      </Reveal>
    </section>
  );
}

function Preview({ story, flip }: { story: Story; flip?: boolean }) {
  const [picture] = story.home;
  const result = story.results[0];
  const id = "work-" + story.slug;
  return (
    <article aria-labelledby={id} className="grid grid-cols-1 items-center gap-x-[clamp(36px,4.2vw,76px)] gap-y-7 lg:grid-cols-12">
      {picture && (
        <Reveal kind="wipe" className={cn("preview-picture lg:col-span-7", flip && "lg:order-2")}>
          <ShotCard shot={picture} sizes="(max-width: 767px) 48vw, (max-width: 1023px) 92vw, 46vw" track="selected-clip" />
        </Reveal>
      )}
      <Reveal kind="rise" delay={0.06} className={cn("lg:col-span-5", flip && "lg:order-1")}>
        <p className="mono">{[story.field, story.place].filter(Boolean).join(" · ")}</p>
        <h3 id={id} className="display mt-4 text-[length:var(--t-name)]">
          <CutLink href={"/film/" + story.slug} data-track="selected-name">
            {story.client}
          </CutLink>
        </h3>
        <p className="mt-4 max-w-[30ch] text-[20px] font-medium leading-[1.3] text-[color:var(--ink)] [text-wrap:pretty] md:text-[22px]">{story.line}</p>
        {story.person && <p className="mt-2.5 max-w-[38ch] text-[16px] leading-[1.45] text-[color:var(--ink-mid)]">{story.person}</p>}
        {(story.role || result) && (
          <div className="mt-7 grid grid-cols-2 gap-x-7 border-t border-[color:var(--rule)] pt-6">
            {story.role && (
              <div>
                <h4 className="mono">What we did</h4>
                <ul className="mt-3 text-[16px] leading-[1.6] text-[color:var(--ink)]">
                  {story.role.items.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <Held note={story.role.waiting} className="mt-3" />
              </div>
            )}
            {result && (
              <div>
                <h4 className="mono">The result</h4>
                <p className="mt-3">
                  <span className="display block text-[length:var(--t-figure)]">{result.value}</span>
                  <span className="mt-1.5 block text-[16px] font-medium text-[color:var(--ink)]">{result.label}</span>
                  {result.detail && <span className="mt-1 block text-[14px] leading-[1.45] text-[color:var(--ink-mid)]">{result.detail}</span>}
                </p>
                <Held note={result.waiting} className="mt-3" />
              </div>
            )}
          </div>
        )}
        <CutLink href={"/film/" + story.slug} data-track="selected-story" className="pill pill-outline mt-7 px-6 py-[15px]">
          Read the story
          <span className="sr-only">: {story.client}</span>
          <span aria-hidden="true">&rarr;</span>
        </CutLink>
      </Reveal>
    </article>
  );
}

/** The draft's third seat. The live site never shows it. */
function Reserved({ note }: { note: string }) {
  return (
    <div className="seat flex flex-col justify-between gap-x-10 gap-y-4 p-6 md:flex-row md:items-center md:px-8">
      <p className="display text-[32px] text-[color:var(--ink-mid)]">
        <LastWord text="Third story." />
      </p>
      <Held note={note} />
    </div>
  );
}
