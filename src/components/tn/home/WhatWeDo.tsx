import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { Asked, OneFilm } from "@/components/tn/Examples";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { CREW } from "@/lib/examples";
import { CAPABILITIES, type Capability } from "@/lib/home-copy";
import { onPhone, onScreen } from "@/lib/sizes";
import { cn } from "@/lib/utils";

const [strategy, production, distribution] = CAPABILITIES;

/**
 * What the studio does, as one spread in three scenes: strategy in the light,
 * over the questions that became films; production as a crew at work, its name
 * set into the dark at the foot of the picture; distribution in the dark, with
 * one film and a thread to everywhere it went. What parts the light from the
 * rest leans, as the needle does (globals.css, "the spread").
 */
export function WhatWeDo() {
  return (
    <section data-track-section="what-we-do" className="page-col py-[var(--band)]">
      <Reveal kind="rise" className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <Kicker>Services</Kicker>
          <h2 className="display mt-5 text-[length:var(--t-title)]">
            <LastWord text="What we do." />
          </h2>
        </div>
        <CutLink href="/services" data-track="what-we-do-services" className="pill pill-outline px-6 py-[15px]">
          The services in full
          <span aria-hidden="true">&rarr;</span>
        </CutLink>
      </Reveal>

      <div className="spread mt-9 md:mt-11">
        <article className="spread-light lit">
          <Reveal kind="rise">
            <Name of={strategy} />
            <Said of={strategy} className="mt-4" />
          </Reveal>
          <Reveal kind="rise" delay={0.1}>
            <Asked />
          </Reveal>
        </article>

        <div className="spread-side">
          <article className="spread-picture">
            <Reveal kind="wipe" className="spread-face">
              <span className="drift">
                <Image src={CREW.src} alt={CREW.alt} fill sizes={onPhone(107) + ", (max-width: 1023px) 92vw, " + onScreen(50)} style={{ objectPosition: CREW.keep }} className="object-cover" />
              </span>
            </Reveal>
            <Reveal kind="rise" delay={0.12} className="spread-foot">
              <Name of={production} />
              <Said of={production} />
            </Reveal>
          </article>

          <article className="spread-dark">
            <Reveal kind="rise">
              <Name of={distribution} />
              <Said of={distribution} className="mt-4" />
            </Reveal>
            <Reveal kind="rise" delay={0.1}>
              <OneFilm />
            </Reveal>
          </article>
        </div>
      </div>
    </section>
  );
}

function Name({ of }: { of: Capability }) {
  return <h3 className="display text-[clamp(46px,4.3vw,74px)]">{of.title}</h3>;
}

function Said({ of, className }: { of: Capability; className?: string }) {
  return (
    <div className={cn("max-w-[40ch]", className)}>
      <p className="text-[18px] font-medium leading-[1.32] text-[color:var(--ink)] [text-wrap:balance] md:text-[20px]">{of.line}</p>
      <p className="mt-2 text-[16px] leading-[1.52] text-[color:var(--ink-soft)] [text-wrap:pretty]">{of.body}</p>
    </div>
  );
}
