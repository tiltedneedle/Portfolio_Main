import type { Metadata } from "next";
import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { StudioClocks } from "@/components/room/Readouts";
import { Timeline } from "@/components/tn/about/Timeline";
import { Closing } from "@/components/tn/Closing";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { PageHead } from "@/components/tn/PageHead";
import { People } from "@/components/tn/People";
import { Reveal } from "@/components/tn/Reveal";
import { OPENING, STUDIO } from "@/lib/about-copy";
import { WHO } from "@/lib/home-copy";
import { pageMeta } from "@/lib/page-meta";
import { AT_WORK } from "@/lib/people";
import { onPhone, onScreen } from "@/lib/sizes";
import { PLACES } from "@/lib/tn";

export const metadata: Metadata = pageMeta({
  title: "About | Tilted Needle",
  path: "/about",
  description: WHO,
});

/** About: where the studio began and has got to, how it thinks, the people in it and what it is after. */
export default function About() {
  const { thinking, story, vision } = STUDIO;
  return (
    <>
      <PageHead
        kicker={PLACES}
        title={<LastWord text={STUDIO.title} />}
        lede={WHO}
        picture={
          <div className="relative aspect-[3/2] overflow-clip bg-[color:var(--stage-2)]">
            <span className="drift">
              <Image src={OPENING.src} alt={OPENING.alt} fill sizes={onPhone(107) + ", (max-width: 1023px) 92vw, " + onScreen(54)} loading="eager" style={{ objectPosition: OPENING.keep }} className="object-cover" />
            </span>
          </div>
        }
      />

      <section data-track-section="about-story" className="page-col py-[var(--band)]">
        <div className="mb-9 grid grid-cols-1 items-end gap-x-12 gap-y-5 md:mb-11 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-7">
            <Kicker>{story.label}</Kicker>
            <h2 className="display mt-5 max-w-[8em] text-[length:var(--t-title)]">
              <LastWord text={story.title} />
            </h2>
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-5">
            <p className="max-w-[48ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[18px]">{story.body}</p>
            <p className="mono mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="lamp-on" aria-hidden="true" />
              The studios now
              <StudioClocks className="text-[12px]" />
            </p>
          </Reveal>
        </div>
        <Timeline />
      </section>

      <section data-track-section="about-thinking" className="lit">
        <div className="page-col py-[var(--band)]">
          <Reveal kind="rise">
            <Kicker>{thinking.label}</Kicker>
          </Reveal>
          <div className="mt-6 grid grid-cols-1 gap-x-[clamp(48px,6vw,110px)] gap-y-12 lg:grid-cols-2">
            <Thought title={thinking.first.title} body={thinking.first.body} />
            <Thought title={thinking.second.title} body={thinking.second.body.slice(0, -1)} delay={0.08} />
          </div>
          <Reveal kind="rise" className="mt-10 border-t border-[color:var(--rule-strong)] pt-8 md:mt-12 md:pt-9">
            <p className="max-w-[52ch] text-[clamp(21px,1.9vw,30px)] font-medium leading-[1.32] text-[color:var(--ink)] [text-wrap:pretty]">{thinking.second.body.at(-1)}</p>
          </Reveal>
        </div>
      </section>

      <People more={false} shots={AT_WORK.about} />

      <section data-track-section="about-vision" className="border-t border-[color:var(--rule)]">
        <div className="page-col grid grid-cols-1 gap-x-12 gap-y-6 py-[var(--band)] lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-7">
            <Kicker>{vision.label}</Kicker>
            <h2 className="display mt-5 max-w-[8em] text-[length:var(--t-title)]">
              <LastWord text={vision.title} />
            </h2>
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="self-end lg:col-span-5">
            <p className="max-w-[48ch] text-[17px] leading-[1.55] text-[color:var(--ink)] [text-wrap:pretty] md:text-[18px]">{vision.body}</p>
            <CutLink href="/careers" data-track="about-careers" className="slate-link mt-6 inline-block text-[13px]">
              Work at the studio
            </CutLink>
          </Reveal>
        </div>
      </section>

      <Closing />
    </>
  );
}

function Thought({ title, body, delay = 0 }: { title: string; body: readonly string[]; delay?: number }) {
  return (
    <Reveal kind="rise" delay={delay}>
      <h2 className="display max-w-[9em] text-[length:var(--t-name)] lg:min-h-[1.8em]">
        <LastWord text={title} />
      </h2>
      <div className="mt-5 flex max-w-[52ch] flex-col gap-3.5">
        {body.map((p, i) => (
          <p key={p} className={i === 0 ? "text-[19px] font-medium leading-[1.4] text-[color:var(--ink)]" : "text-[17px] leading-[1.58]"}>
            {p}
          </p>
        ))}
      </div>
    </Reveal>
  );
}
