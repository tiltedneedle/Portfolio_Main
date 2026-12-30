import { CallButton } from "@/components/tn/CallButton";
import { Kicker, LastWord, Needle } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { CLOSING } from "@/lib/home-copy";

/**
 * The last thing on a page: the invitation, and beside it what happens once
 * it is taken up. The lights come up for it (globals.css .lit), so on every
 * page the one thing asked for stands out from the room. The needle stands
 * at the end of the line, placed by the size of the line's own type
 * (globals.css, "the closing").
 */
export function Closing() {
  return (
    <section data-track-section="closing" className="lit overflow-hidden">
      <div className="closing page-col grid grid-cols-1 gap-x-12 gap-y-12 py-[var(--band)] lg:grid-cols-12">
        <Reveal kind="rise" className="lg:col-span-7">
          <Kicker>{CLOSING.label}</Kicker>
          <div className="closing-line">
            <h2 className="display">
              <LastWord text={CLOSING.title} />
            </h2>
            <Needle long className="closing-needle" />
          </div>
          <p className="mt-6 max-w-[40ch] text-[18px] leading-[1.55] text-[color:var(--ink-soft)] [text-wrap:pretty] md:mt-7 md:text-[19px]">{CLOSING.body}</p>
          <CallButton from="closing" className="mt-7 px-8 py-[19px] text-[14px]" />
        </Reveal>
        <Reveal kind="rise" delay={0.08} className="lg:col-span-5">
          <h3 className="mono">{CLOSING.next.label}</h3>
          <ol className="mt-4 border-b border-[color:var(--rule)]">
            {CLOSING.next.steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2rem_1fr] gap-x-3 border-t border-[color:var(--rule)] py-4 md:py-[18px]">
                <span aria-hidden="true" className="face pt-[3px] text-[22px] text-[color:var(--ink-mid)]">
                  {i + 1}
                </span>
                <div>
                  <h4 className="text-[18px] font-medium text-[color:var(--ink)]">{s.title}</h4>
                  <p className="mt-0.5 text-[16px] leading-[1.5] text-[color:var(--ink-soft)]">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
