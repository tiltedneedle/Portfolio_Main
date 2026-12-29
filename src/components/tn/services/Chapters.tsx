import type { ReactNode } from "react";
import { CutLink } from "@/components/room/CutLink";
import { ClipCard } from "@/components/tn/ClipCard";
import { FilmStrip } from "@/components/tn/FilmStrip";
import { FilmWall } from "@/components/tn/FilmWall";
import { Reveal } from "@/components/tn/Reveal";
import { Together } from "@/components/tn/Screening";
import { bill, filmOfClip } from "@/lib/clip";
import { ASKED, SETS } from "@/lib/examples";
import { CAPABILITIES, type Capability } from "@/lib/home-copy";
import { credited } from "@/lib/stories";
import { cn } from "@/lib/utils";

const [strategy, production, distribution] = CAPABILITIES;

/**
 * The three things the studio does, a chapter each, and each lit as its band
 * is on the home page: strategy in the light, with the questions that became
 * films; production with the crew at work across the screen; distribution
 * with what has been published going by.
 */
export function Chapters({ wall }: { wall: string[] }) {
  return (
    <>
      <Chapter of={strategy} className="lit">
        <Opening of={strategy} />
        <Asked />
      </Chapter>

      <Chapter of={production}>
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-end gap-x-8 gap-y-6 px-5 md:px-10 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-8">
            <Title of={production} className="text-[clamp(56px,18vw,84px)] lg:text-[clamp(84px,12.4vw,216px)]" />
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-4 lg:pb-5">
            <Line of={production} />
          </Reveal>
        </div>
        <Reveal kind="rise" className="mt-10 md:mt-14">
          <FilmStrip shots={SETS} label="On set" track="services-production-clip" />
        </Reveal>
        <dl className="mx-auto mt-14 grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-10 px-5 md:mt-20 md:px-10 lg:grid-cols-3">
          {production.parts.map((p, i) => (
            <Reveal key={p.title} kind="rise" delay={i * 0.06} className="border-t border-[color:var(--rule-strong)] pt-6">
              <dt className="face text-[clamp(28px,2.4vw,40px)] leading-[0.98] text-[color:var(--ink)]">{p.title}</dt>
              <dd className="mt-4 max-w-[38ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)] md:text-[18px]">{p.body}</dd>
            </Reveal>
          ))}
        </dl>
      </Chapter>

      <Chapter of={distribution} className="bg-[color:var(--stage-lift)]">
        <Opening of={distribution} />
        <FilmWall stills={wall} className="mt-16 md:mt-24" />
        <div className="mx-auto mt-9 max-w-[1600px] px-5 md:mt-12 md:px-10">
          <CutLink href="/work#library" data-track="services-library" className="slate-link text-[13px]">
            See the films, client by client
          </CutLink>
        </div>
      </Chapter>
    </>
  );
}

function Chapter({ of, className, children }: { of: Capability; className?: string; children: ReactNode }) {
  return (
    <section id={of.key} data-track-section={"services-" + of.key} aria-labelledby={of.key + "-title"} className={cn("overflow-hidden py-20 md:py-32", className)}>
      {children}
    </section>
  );
}

function Title({ of, className }: { of: Capability; className: string }) {
  return (
    <h2 id={of.key + "-title"} className={cn("display", className)}>
      {of.title}
    </h2>
  );
}

function Line({ of }: { of: Capability }) {
  return <p className="max-w-[24ch] text-[clamp(22px,2vw,30px)] font-medium leading-[1.3] text-[color:var(--ink)] [text-wrap:balance]">{of.line}</p>;
}

/** The title and what it is, beside what it covers. */
function Opening({ of }: { of: Capability }) {
  return (
    <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-12 px-5 md:px-10 lg:grid-cols-12">
      <Reveal kind="rise" className="lg:col-span-6">
        <Title of={of} className="text-[clamp(48px,18vw,84px)] lg:text-[clamp(84px,9.2vw,154px)]" />
        <div className="mt-6">
          <Line of={of} />
        </div>
      </Reveal>
      <Reveal kind="rise" delay={0.08} className="lg:col-span-6 lg:pt-3">
        <dl className="border-b border-[color:var(--rule)]">
          {of.parts.map((p) => (
            <div key={p.title} className="grid grid-cols-1 gap-x-8 gap-y-2 border-t border-[color:var(--rule)] py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-8">
              <dt className="face text-[clamp(26px,2.1vw,34px)] leading-[0.98] text-[color:var(--ink)]">{p.title}</dt>
              <dd className="text-[17px] leading-[1.55] text-[color:var(--ink-soft)] md:text-[18px]">{p.body}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </div>
  );
}

/** Things people ask, and the film that answers each. */
function Asked() {
  const clips = credited(ASKED.services);
  return (
    <div className="mx-auto mt-16 max-w-[1600px] md:mt-24 md:px-10">
      <h3 className="mono px-5 md:px-0">{ASKED.label}</h3>
      <Together films={bill(clips.map(filmOfClip))}>
        <ul className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mt-8 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
          {clips.map((c) => (
            <li key={c.url} className="w-[64vw] max-w-[280px] shrink-0 snap-center md:w-auto md:max-w-none">
              <ClipCard clip={c} sizes="(max-width: 767px) 28vw, 23vw" track="services-strategy-clip" />
            </li>
          ))}
        </ul>
      </Together>
    </div>
  );
}
