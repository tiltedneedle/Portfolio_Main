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
import { onPhone, onScreen } from "@/lib/sizes";
import { credited } from "@/lib/stories";
import { cn } from "@/lib/utils";

const [strategy, production, distribution] = CAPABILITIES;

/**
 * The three things the studio does, a chapter each: what it is, what it
 * covers, and the work to show for it. Strategy has questions that became
 * films, production the crew at work, distribution what has been published
 * going by.
 */
export function Chapters({ wall }: { wall: string[] }) {
  return (
    <>
      <Chapter of={strategy} className="lit">
        <Asked />
      </Chapter>
      <Chapter of={production}>
        <Reveal kind="rise" className="mt-12 md:mt-14">
          <FilmStrip shots={SETS} label="On set" track="services-production-clip" />
        </Reveal>
      </Chapter>
      <Chapter of={distribution} className="bg-[color:var(--stage-lift)]">
        <div className="page-col mt-12 md:mt-14">
          <FilmWall stills={wall} />
          <CutLink href="/work#library" data-track="services-library" className="slate-link mt-7 inline-block text-[13px]">
            See the films, client by client
          </CutLink>
        </div>
      </Chapter>
    </>
  );
}

function Chapter({ of, className, children }: { of: Capability; className?: string; children: ReactNode }) {
  return (
    <section id={of.key} data-track-section={"services-" + of.key} aria-labelledby={of.key + "-title"} className={cn("overflow-hidden py-[var(--band)]", className)}>
      <div className="page-col grid grid-cols-1 gap-x-12 gap-y-9 lg:grid-cols-12">
        <Reveal kind="rise" className="lg:col-span-4">
          <h2 id={of.key + "-title"} className="display text-[length:var(--t-title)]">
            {of.title}
          </h2>
          <p className="mt-4 max-w-[24ch] text-[19px] font-medium leading-[1.35] text-[color:var(--ink)] [text-wrap:balance] md:text-[21px]">{of.line}</p>
        </Reveal>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-3 lg:col-span-8 lg:pt-2">
          {of.parts.map((p, i) => (
            <Reveal key={p.title} kind="rise" delay={0.04 + i * 0.05} className="border-t border-[color:var(--rule-strong)] pt-4">
              <dt className="face text-[clamp(23px,1.6vw,27px)] leading-[1] text-[color:var(--ink)]">{p.title}</dt>
              <dd className="mt-2.5 max-w-[40ch] text-[16px] leading-[1.5] text-[color:var(--ink-soft)] [text-wrap:pretty]">{p.body}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
      {children}
    </section>
  );
}

/** Things people ask, and the film that answers each. */
function Asked() {
  const clips = credited(ASKED.services);
  return (
    <div className="page-col mt-12 grid grid-cols-1 gap-x-12 gap-y-5 md:mt-14 lg:grid-cols-12">
      <h3 className="mono lg:col-span-4">{ASKED.label}</h3>
      <div className="lg:col-span-8">
        <Together films={bill(clips.map(filmOfClip))}>
          <ul className="film-row" style={{ ["--n" as string]: 4 }}>
            {clips.map((c) => (
              <li key={c.url}>
                <ClipCard clip={c} small sizes={onPhone(41) + ", (max-width: 1023px) 18vw, " + onScreen(13)} track="services-strategy-clip" />
              </li>
            ))}
          </ul>
        </Together>
      </div>
    </div>
  );
}
