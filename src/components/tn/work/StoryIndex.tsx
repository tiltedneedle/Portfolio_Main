import { CutLink } from "@/components/room/CutLink";
import { Frames } from "@/components/tn/Frames";
import { Held } from "@/components/tn/Held";
import { Reveal } from "@/components/tn/Reveal";
import { ratioOf } from "@/lib/clip";
import { onPhone, onScreen } from "@/lib/sizes";
import type { Story } from "@/lib/stories";
import { cn } from "@/lib/utils";

/**
 * Every story by a frame out of its films: the lead ones two to a row, the
 * rest three, each as wide as its own frame asks so that a row stands at one
 * height with nothing trimmed (globals.css, "the index"). One whose frames
 * are not cleared yet stands under a line, in words alone. The whole of it
 * opens the story.
 */
export function StoryIndex({ stories }: { stories: Story[] }) {
  const lead = stories.filter((s) => s.lead);
  const more = stories.filter((s) => !s.lead);
  return (
    <section data-track-section="stories" aria-label="Stories" className="page-col pb-[var(--band)]">
      <ul className="index">
        {[...lead, ...more].map((s, i) => (
          <li key={s.slug} data-lead={s.lead ? "" : undefined} style={{ ["--ratio" as string]: s.face[0] ? ratioOf(s.face[0]) : 1.5 }}>
            <Entry story={s} eager={!!s.lead} delay={(s.lead ? i : (i - lead.length) % 3) * 0.08} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Entry({ story, eager, delay }: { story: Story; eager: boolean; delay: number }) {
  const [face] = story.face;
  return (
    <CutLink href={"/film/" + story.slug} label={story.client} data-track="story-open" className="group block">
      {face ? (
        <Reveal as="span" kind="wipe" delay={delay} className="relative block">
          <Frames shots={[face]} sizes={onPhone(90) + ", " + (story.lead ? onScreen(40) : "(max-width: 1023px) 44vw, " + onScreen(28))} eager={eager} />
          {face.waiting && (
            <span aria-hidden="true" className="absolute left-3 right-3 top-3">
              <Held note={face.waiting} className="bg-[rgba(11,11,12,0.84)]" />
            </span>
          )}
        </Reveal>
      ) : (
        <span aria-hidden="true" className="block border-t border-[color:var(--rule-strong)]" />
      )}
      <Reveal as="span" kind="rise" delay={delay + 0.06} className="block pt-5">
        <span className="mono block">{[story.field, story.place].filter(Boolean).join(" · ")}</span>
        <span className={cn("display mt-3 block", story.lead ? "text-[length:var(--t-name)]" : "text-[clamp(30px,2.4vw,40px)]")}>{story.client}</span>
        <span className="mt-3 block max-w-[38ch] text-[17px] leading-[1.45] text-[color:var(--ink-soft)] [text-wrap:pretty]">{story.line}</span>
        <Go />
      </Reveal>
    </CutLink>
  );
}

/** What pressing a story does, said at the foot of it. */
export function Go() {
  return (
    <span className="mono mt-4 inline-flex items-center gap-2.5 text-[color:var(--ink)]">
      Read the story
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
        &rarr;
      </span>
    </span>
  );
}
