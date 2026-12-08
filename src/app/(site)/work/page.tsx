import type { Metadata } from "next";
import { CutLink } from "@/components/room/CutLink";
import { PageHead } from "@/components/tn/PageHead";
import { Reveal } from "@/components/tn/Reveal";
import { CasesReel, WorkReel } from "@/components/tn/home/Reels";
import { FilmsFeed } from "@/components/tn/work/FilmsFeed";
import { Library } from "@/components/tn/work/Library";
import { pageMeta } from "@/lib/page-meta";
import { caseCards, feedItems, filmCards, libraryPosts } from "@/lib/tn-data";

export const metadata: Metadata = pageMeta({
  title: "Our work | Tilted Needle",
  description: "Eight films, 5B+ views, $500M+ in client sales supported. And the library: everything Tilted Needle has published.",
  path: "/work",
});

/**
 * Our work: the feed that led here, the eight films, the case studies (one
 * step further in, so the brief's four pages keep the bar), then every post.
 */
export default function Work() {
  return (
    <>
      <PageHead
        kicker="Our work"
        title="Eight films."
        lede="A short-form studio in London and Dubai. Eight films below, five billion views between them, and $500M+ in client sales supported."
        aside={
          <div className="anim-float w-[min(300px,62vw)] rotate-[4deg]">
            <div className="aspect-[9/16]">
              <WorkReel items={feedItems()} />
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <CutLink href="/case-studies" className="pill pill-solid group px-6 py-[15px]" data-track="work-to-cases">
            Case studies
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
              &rarr;
            </span>
          </CutLink>
          <a href="#library" className="slate-link text-[13px]" data-track="work-to-library">
            Or see every post in the library &darr;
          </a>
        </div>
      </PageHead>
      <FilmsFeed films={filmCards()} />

      {/* the case studies: the dealt deck that used to be the home page's fourth door */}
      <section data-track-section="work-cases" className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
        <div className="grid grid-cols-1 items-center gap-14 border-y border-[color:var(--rule)] py-16 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal kind="rise" as="p" className="mono">
              Case studies
            </Reveal>
            <Reveal kind="mask" as="h2" className="display mt-6 pb-[0.06em] text-[clamp(56px,10vw,176px)]">
              What came <span className="em-serif">true.</span>
            </Reveal>
            <Reveal kind="rise" delay={0.08} as="p" className="lede mt-8">
              Eight case studies, each a person, a claim and a number.
            </Reveal>
            <Reveal kind="rise" delay={0.14} className="mt-10">
              <CutLink href="/case-studies" className="pill pill-outline group px-6 py-[15px]" data-track="work-cases-open">
                Case studies
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
                  &rarr;
                </span>
              </CutLink>
            </Reveal>
          </div>
          <div className="flex justify-center lg:col-span-5" aria-hidden="true">
            <div className="anim-sway w-[min(270px,58vw)] -rotate-[5deg]">
              <div className="aspect-[9/16]">
                <CasesReel cards={caseCards()} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Library posts={libraryPosts()} />
    </>
  );
}
