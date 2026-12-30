import { CutLink } from "@/components/room/CutLink";
import { FrameRow } from "@/components/tn/FrameRow";
import { Kicker } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import type { Shot } from "@/lib/clip";
import { TEAM } from "@/lib/people";

/**
 * The people behind the work: the team in a sentence, and the team at work in
 * a row of frames (lib/people).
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
      </div>
    </section>
  );
}
