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
      <PageHead beside kicker={PLACES} title={<LastWord text={STUDIO.title} />} lede={WHO} />

      <div className="enter-rise relative aspect-[4/3] overflow-clip bg-[color:var(--stage-2)] sm:aspect-video lg:aspect-auto lg:h-[clamp(520px,min(52vw,86svh),1040px)]" style={{ animationDelay: "0.3s" }}>
        <span className="drift">
          <Image src={OPENING.src} alt={OPENING.alt} fill sizes="(max-width: 767px) 48vw, 100vw" loading="eager" style={{ objectPosition: OPENING.keep }} className="object-cover" />
        </span>
      </div>

      <section data-track-section="about-story" className="overflow-hidden pb-20 md:pb-32">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-end gap-x-8 gap-y-8 px-5 pb-14 pt-20 md:px-10 md:pb-20 md:pt-32 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-7">
            <Kicker>{story.label}</Kicker>
            <h2 className="display mt-7 text-[clamp(56px,7.6vw,136px)]">
              <LastWord text={story.title} />
            </h2>
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-4 lg:col-start-9 lg:pb-3">
            <p className="text-[18px] leading-[1.58] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[20px]">{story.body}</p>
            <p className="mono mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="lamp-on" aria-hidden="true" />
              The studios now
              <StudioClocks className="text-[12px]" />
            </p>
          </Reveal>
        </div>
        <Timeline />
      </section>

      <section data-track-section="about-thinking" className="lit">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
          <Reveal kind="rise">
            <Kicker>{thinking.label}</Kicker>
          </Reveal>
          <div className="mt-9 flex flex-col gap-16 md:mt-12 md:gap-24">
            <Thought title={thinking.first.title} body={thinking.first.body} />
            <Thought title={thinking.second.title} body={thinking.second.body.slice(0, -1)} />
            <Reveal kind="rise" className="border-t border-[color:var(--rule-strong)] pt-8 md:pt-12">
              <p className="max-w-[33ch] text-[clamp(27px,3.7vw,62px)] font-medium leading-[1.14] text-[color:var(--ink)] [text-wrap:pretty]">{thinking.second.body.at(-1)}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <People more={false} shots={AT_WORK.about} />

      <section data-track-section="about-vision" className="border-t border-[color:var(--rule)]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-10 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-7">
            <Kicker>{vision.label}</Kicker>
            <h2 className="display mt-7 text-[clamp(56px,7.6vw,136px)]">
              <LastWord text={vision.title} />
            </h2>
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="self-end lg:col-span-4 lg:col-start-9 lg:pb-3">
            <p className="text-[19px] leading-[1.5] text-[color:var(--ink)] [text-wrap:pretty] md:text-[21px]">{vision.body}</p>
            <CutLink href="/careers" data-track="about-careers" className="slate-link mt-8 inline-block text-[13px]">
              Work at the studio
            </CutLink>
          </Reveal>
        </div>
      </section>

      <Closing />
    </>
  );
}

function Thought({ title, body }: { title: string; body: readonly string[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-12">
      <Reveal kind="rise" className="lg:col-span-7">
        <h2 className="display text-[12.2vw] md:text-[clamp(56px,7.6vw,136px)]">
          <LastWord text={title} />
        </h2>
      </Reveal>
      <Reveal kind="rise" delay={0.08} className="flex max-w-[50ch] flex-col gap-5 lg:col-span-4 lg:col-start-9 lg:pt-3">
        {body.map((p, i) => (
          <p key={p} className={i === 0 ? "text-[21px] font-medium leading-[1.4] text-[color:var(--ink)] md:text-[23px]" : "text-[17px] leading-[1.62] md:text-[18px]"}>
            {p}
          </p>
        ))}
      </Reveal>
    </div>
  );
}
