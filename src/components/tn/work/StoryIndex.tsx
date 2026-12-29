import { CutLink } from "@/components/room/CutLink";
import { Frames } from "@/components/tn/Frames";
import { Held } from "@/components/tn/Held";
import { Reveal } from "@/components/tn/Reveal";
import { ratioOf } from "@/lib/clip";
import type { Story } from "@/lib/stories";

/**
 * Every story by a wide frame or two out of its films. A lead story has the
 * width of the screen; the rest stand two to a row, each as wide as its own
 * frame asks, so the two are the same height with nothing trimmed. One whose
 * frames are not cleared yet stands under a line, in words alone. The whole of
 * it opens the story.
 */
export function StoryIndex({ stories }: { stories: Story[] }) {
  const lead = stories.filter((s) => s.lead);
  const more = stories.filter((s) => !s.lead);
  return (
    <section data-track-section="stories" aria-label="Stories">
      <ul>
        {lead.map((s, i) => (
          <li key={s.slug} className={i ? "mt-20 md:mt-32" : undefined}>
            <Lead story={s} first={i === 0} />
          </li>
        ))}
      </ul>
      <ul className="index mx-auto mt-20 max-w-[1600px] px-5 md:mt-32 md:px-10">
        {more.map((s, i) => (
          <li key={s.slug} style={{ ["--ratio" as string]: s.face[0] ? ratioOf(s.face[0]) : 1.5 }}>
            <Entry story={s} delay={(i % 2) * 0.14} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const where = (s: Story) => [s.field, s.place].filter(Boolean).join(" · ");

function Lead({ story, first }: { story: Story; first: boolean }) {
  return (
    <CutLink href={"/film/" + story.slug} label={story.client} data-track="story-open" className="group block">
      <Reveal as="span" kind="wipe" className="block">
        <Frames shots={story.face} sizes="(max-width: 767px) 48vw, 50vw" eager={first} className="frame-row-first" />
      </Reveal>
      <span className="mx-auto grid max-w-[1600px] grid-cols-1 items-end gap-x-8 gap-y-5 px-5 pt-7 md:px-10 md:pt-10 lg:grid-cols-12">
        <span className="block lg:col-span-8">
          <span className="mono block">{where(story)}</span>
          <span className="display mt-4 block text-[min(17vw,72px)] md:text-[clamp(72px,9vw,156px)]">{story.client}</span>
        </span>
        <span className="block lg:col-span-4 lg:pb-3">
          <span className="block max-w-[30ch] text-[18px] leading-[1.42] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[21px]">{story.line}</span>
          <Go />
        </span>
      </span>
    </CutLink>
  );
}

function Entry({ story, delay }: { story: Story; delay: number }) {
  const [face] = story.face;
  return (
    <CutLink href={"/film/" + story.slug} label={story.client} data-track="story-open" className="group block">
      {face ? (
        <Reveal as="span" kind="wipe" delay={delay} className="relative block max-md:-mx-5">
          <Frames shots={[face]} sizes="(max-width: 767px) 48vw, 50vw" />
          {face.waiting && (
            <span aria-hidden="true" className="absolute left-3 right-3 top-3">
              <Held note={face.waiting} className="bg-[rgba(11,11,12,0.84)]" />
            </span>
          )}
        </Reveal>
      ) : (
        <span aria-hidden="true" className="block border-t border-[color:var(--rule-strong)]" />
      )}
      <Reveal as="span" kind="rise" delay={delay + 0.1} className="block pt-5 md:pt-6">
        <span className="mono block">{where(story)}</span>
        <span className="face mt-3 block text-[min(11vw,46px)] leading-[0.93] text-[color:var(--ink)] [text-wrap:balance] md:text-[clamp(38px,4vw,68px)]">{story.client}</span>
        <span className="mt-3 block max-w-[36ch] text-[17px] leading-[1.45] text-[color:var(--ink-soft)] [text-wrap:pretty] md:mt-4 md:text-[19px]">{story.line}</span>
        <Go />
      </Reveal>
    </CutLink>
  );
}

function Go() {
  return (
    <span className="mono mt-5 inline-flex items-center gap-2.5 text-[color:var(--ink)]">
      Read the story
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
        &rarr;
      </span>
    </span>
  );
}
