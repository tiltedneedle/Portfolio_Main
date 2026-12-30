import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { FrameRow } from "@/components/tn/FrameRow";
import { Held } from "@/components/tn/Held";
import { Mark } from "@/components/tn/Mark";
import { Kicker } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import type { Shot } from "@/lib/clip";
import { people, TEAM } from "@/lib/people";

/**
 * The people behind the work: the team in a sentence, the team at work in a
 * row of frames, and then the people one by one, each once there is a
 * photograph and a few true words to show (lib/people). The portraits come from
 * different cameras, so they are all shown in black and white.
 */
export function People({ more = true, shots }: { more?: boolean; shots: Shot[] }) {
  return (
    <section data-track-section="people" className="border-t border-[color:var(--rule)]">
      <div className="page-col py-[var(--band)]">
        <div className="grid grid-cols-1 items-end gap-x-12 gap-y-5 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-7">
            <Kicker>{TEAM.label}</Kicker>
            <h2 className="display mt-5 max-w-[12em] text-[length:var(--t-title)]">
              The people behind <span className="em-serif">the work.</span>
            </h2>
          </Reveal>
          <Reveal kind="rise" delay={0.06} className="lg:col-span-5">
            <p className="max-w-[46ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[18px]">{TEAM.body}</p>
            {more && (
              <CutLink href="/about" data-track="people-about" className="slate-link mt-5 inline-block text-[13px]">
                About the studio
              </CutLink>
            )}
          </Reveal>
        </div>

        <FrameRow shots={shots} sizes="(max-width: 767px) 48vw, 32vw" label="The team at work" track="people-clip" className="mt-10 md:mt-12" />

        {people.length > 0 && (
          <ul className="mt-10 grid grid-cols-1 gap-x-10 gap-y-7 md:mt-12 md:grid-cols-2">
            {people.map((p) => (
              <li key={p.name} className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-5 md:grid-cols-[96px_minmax(0,1fr)] md:gap-6">
                {p.photo ? (
                  <Image src={p.photo.src} alt={"Portrait of " + p.name} width={p.photo.width} height={p.photo.height} sizes="96px" className="aspect-[4/5] w-full rounded-[10px] object-cover contrast-[1.06] grayscale" />
                ) : (
                  <span aria-hidden="true" className="seat grid aspect-[4/5] w-full place-items-center">
                    <Mark width={128} className="h-[38%] text-[color:var(--rule-strong)]" />
                  </span>
                )}
                <div>
                  <h3 className="display text-[32px]">{p.name}</h3>
                  {p.title && <p className="mono mt-2">{p.title}</p>}
                  {p.bio && <p className="mt-2.5 max-w-[46ch] text-[16px] leading-[1.55] text-[color:var(--ink-soft)]">{p.bio}</p>}
                  <Held note={p.waiting} className="mt-3" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
