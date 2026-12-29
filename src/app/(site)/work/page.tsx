import type { Metadata } from "next";
import { Closing } from "@/components/tn/Closing";
import { PageHead } from "@/components/tn/PageHead";
import { Library } from "@/components/tn/work/Library";
import { StoryIndex } from "@/components/tn/work/StoryIndex";
import { pageMeta } from "@/lib/page-meta";
import { stories } from "@/lib/stories";
import { libraryFilms } from "@/lib/tn-data";

export const metadata: Metadata = pageMeta({
  title: "Selected work | Tilted Needle",
  description: "Films made with founders and brands in aviation, beauty, healthcare, interiors, hospitality, watches and fashion: the story behind each, and the films themselves.",
  path: "/work",
});

/** Selected work: the stories, then the films, client by client. */
export default function Work() {
  return (
    <>
      <PageHead
        beside
        titleClass="text-[clamp(84px,10.6vw,170px)]"
        kicker="Work"
        title={
          <>
            Selected <span className="em-serif">work.</span>
          </>
        }
        lede="Films made with founders and brands, and the story behind each."
      >
        <a href="#library" className="slate-link text-[13px]" data-track="work-to-library">
          Go to the library &darr;
        </a>
      </PageHead>
      <StoryIndex stories={stories} />
      <div className="h-24 md:h-40" />
      <Library films={libraryFilms()} />
      <Closing />
    </>
  );
}
