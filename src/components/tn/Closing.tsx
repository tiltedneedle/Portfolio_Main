import { CallButton } from "@/components/tn/CallButton";
import { Kicker, LastWord, Needle } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { CLOSING } from "@/lib/home-copy";

/**
 * The last thing on a page: the invitation, and what happens once it is taken
 * up. The lights come up for it (globals.css .lit), so on every page the one
 * thing asked for stands out from the room. The needle comes down beside the
 * line and stops short of the words under it: it is placed by the size of the
 * line's own type (globals.css, "the closing").
 */
export function Closing() {
  return (
    <section data-track-section="closing" className="lit relative overflow-hidden">
      <div className="closing relative mx-auto max-w-[1600px] px-5 pb-20 pt-24 md:px-10 md:pb-28 md:pt-36">
        <Needle long className="closing-needle" />
        <Reveal kind="rise" className="relative">
          <Kicker>{CLOSING.label}</Kicker>
          <h2 className="display mt-7 text-[length:var(--line)]">
            <LastWord text={CLOSING.title} />
          </h2>
        </Reveal>
        <div className="relative mt-12 grid grid-cols-1 gap-x-8 gap-y-16 md:mt-20 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-5">
            <p className="max-w-[44ch] text-[18px] leading-[1.58] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[21px]">{CLOSING.body}</p>
            <CallButton from="closing" className="mt-9 px-8 py-5 text-[14px]" />
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <h3 className="mono">{CLOSING.next.label}</h3>
            <ol className="mt-5 border-b border-[color:var(--rule)]">
              {CLOSING.next.steps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.4rem_1fr] gap-x-3 border-t border-[color:var(--rule)] py-5 md:grid-cols-[3.4rem_1fr] md:py-6">
                  <span aria-hidden="true" className="face pt-[2px] text-[26px] text-[color:var(--ink-mid)]">
                    {i + 1}
                  </span>
                  <div>
                    <h4 className="text-[18px] font-medium text-[color:var(--ink)] md:text-[20px]">{s.title}</h4>
                    <p className="mt-1 text-[16px] leading-[1.55] text-[color:var(--ink-soft)] md:text-[17px]">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
