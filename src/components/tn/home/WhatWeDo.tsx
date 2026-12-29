import { CutLink } from "@/components/room/CutLink";
import { Asked, OneFilm } from "@/components/tn/Examples";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { Sets } from "@/components/tn/Sets";
import { CREW, ELSEWHERE } from "@/lib/examples";
import { CAPABILITIES, type Capability } from "@/lib/home-copy";

const [strategy, production, distribution] = CAPABILITIES;

/**
 * What the studio does, in three bands the width of the page: strategy in the
 * light, with questions that became films; production with a crew at work
 * across the screen; distribution in the dark, with one film and everywhere
 * it went.
 */
export function WhatWeDo() {
  return (
    <section data-track-section="what-we-do" className="pt-24 md:pt-40">
      <Reveal kind="rise" className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Kicker>Services</Kicker>
        <h2 className="display mt-7 text-[clamp(72px,10.4vw,184px)]">
          <LastWord text="What we do." />
        </h2>
      </Reveal>

      <div className="lit mt-14 md:mt-20">
        <article className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-12 px-5 py-16 md:px-10 md:py-28 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-6">
            <Said of={strategy} />
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <Asked />
          </Reveal>
        </article>
      </div>

      <Sets lead={CREW} others={ELSEWHERE}>
        <article className="grid grid-cols-1 items-end gap-x-8 gap-y-6 lg:grid-cols-12">
          <h3 className="display text-[clamp(56px,18vw,96px)] lg:col-span-7 lg:text-[clamp(96px,12.4vw,216px)]">{production.title}</h3>
          <div className="lg:col-span-4 lg:col-start-9 lg:pb-3">
            <Lines of={production} />
          </div>
        </article>
      </Sets>

      <div className="bg-[color:var(--stage-lift)]">
        <article className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-12 px-5 py-16 md:px-10 md:py-28 lg:grid-cols-12">
          <div className="flex flex-col lg:col-span-6">
            <Reveal kind="rise">
              <Said of={distribution} />
            </Reveal>
            <CutLink href="/services" data-track="what-we-do-services" className="pill pill-outline mt-12 self-start px-6 py-4 max-lg:hidden lg:mt-auto">
              The services in full
              <span aria-hidden="true">&rarr;</span>
            </CutLink>
          </div>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <OneFilm />
          </Reveal>
          <CutLink href="/services" data-track="what-we-do-services" className="pill pill-outline justify-self-start px-6 py-4 lg:hidden">
            The services in full
            <span aria-hidden="true">&rarr;</span>
          </CutLink>
        </article>
      </div>
    </section>
  );
}

function Said({ of }: { of: Capability }) {
  return (
    <>
      <h3 className="display text-[clamp(56px,18vw,84px)] lg:text-[clamp(84px,8.6vw,150px)]">{of.title}</h3>
      <div className="mt-7 md:mt-9">
        <Lines of={of} />
      </div>
    </>
  );
}

function Lines({ of }: { of: Capability }) {
  return (
    <>
      <p className="max-w-[26ch] text-[21px] font-medium leading-[1.32] text-[color:var(--ink)] [text-wrap:balance] md:text-[26px]">{of.line}</p>
      <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.6] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[18px]">{of.body}</p>
    </>
  );
}
