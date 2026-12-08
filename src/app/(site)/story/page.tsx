import type { Metadata } from "next";
import { LogoStrip } from "@/components/tn/cases/LogoStrip";
import { StoryReel } from "@/components/tn/home/Reels";
import { PageHead } from "@/components/tn/PageHead";
import { StoryChapters } from "@/components/tn/story/StoryChapters";
import { pageMeta } from "@/lib/page-meta";
import { STORY, STORY_TITLE } from "@/lib/site-copy";
import { PLACES } from "@/lib/tn";

export const metadata: Metadata = pageMeta({
  title: "The Story | Tilted Needle",
  path: "/story",
  // 1.2's opening lines, word for word
  description: STORY[1].body.slice(0, 2).join(" "),
});

/** The Story: the brief's part 01, its six parts in order (components/tn/story). */
export default function Story() {
  const cut = STORY_TITLE.indexOf(" of ");
  const lead = STORY_TITLE.slice(0, cut);
  const tail = STORY_TITLE.slice(cut + 4);
  return (
    <>
      <PageHead
        kicker={PLACES}
        title={
          <>
            {lead} <span className="em-serif">of</span> {tail}
          </>
        }
        titleClass="text-[clamp(56px,12.5vw,124px)] lg:text-[clamp(76px,7.8vw,152px)]"
        aside={
          <div className="anim-float w-[min(290px,60vw)] -rotate-[4deg]">
            <div className="aspect-[9/16]">
              <StoryReel />
            </div>
          </div>
        }
      >
        <a href={"#" + STORY[0].id} className="slate-link text-[13px]" data-track="story-start">
          {STORY[0].label} &darr;
        </a>
      </PageHead>
      <StoryChapters logos={<LogoStrip />} />
    </>
  );
}
