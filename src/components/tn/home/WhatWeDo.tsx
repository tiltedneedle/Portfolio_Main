import type { ReactNode } from "react";
import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { Asked, OneFilm } from "@/components/tn/Examples";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { CREW } from "@/lib/examples";
import { CAPABILITIES, type Capability } from "@/lib/home-copy";

const [strategy, production, distribution] = CAPABILITIES;

/**
 * What the studio does, in the light: three columns, each an example of the
 * thing and then the thing. Strategy has questions that became films,
 * production a crew at work, distribution one film and everywhere it went.
 */
export function WhatWeDo() {
  return (
    <section data-track-section="what-we-do" className="lit">
      <div className="page-col py-[var(--band)]">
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

        <ul className="does mt-9 md:mt-12">
          <Does of={strategy}>
            <Asked />
          </Does>
          <Does of={production} delay={0.08}>
            <span className="does-picture">
              <Image src={CREW.src} alt={CREW.alt} fill sizes="(max-width: 767px) 48vw, (max-width: 1023px) 46vw, 27vw" style={{ objectPosition: "72% 40%" }} className="object-cover" />
            </span>
          </Does>
          <Does of={distribution} delay={0.16}>
            <OneFilm />
          </Does>
        </ul>
      </div>
    </section>
  );
}

function Does({ of, delay, children }: { of: Capability; delay?: number; children: ReactNode }) {
  return (
    <Reveal as="li" kind="rise" delay={delay}>
      <div className="does-box">{children}</div>
      <div>
        <h3 className="display text-[clamp(32px,2.7vw,44px)]">{of.title}</h3>
        <p className="mt-3 max-w-[32ch] text-[18px] font-medium leading-[1.35] text-[color:var(--ink)] [text-wrap:pretty] md:text-[19px]">{of.line}</p>
        <p className="mt-2.5 max-w-[46ch] text-[16px] leading-[1.55] text-[color:var(--ink-soft)] [text-wrap:pretty]">{of.body}</p>
      </div>
    </Reveal>
  );
}
