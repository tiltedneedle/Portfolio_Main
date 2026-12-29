import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { StepThread } from "@/components/tn/StepThread";
import { WORKING } from "@/lib/home-copy";

/**
 * How working together goes: the six steps, what the studio does at each and
 * what the client does. The heading, and the client's part in three lines,
 * stay beside the steps as they go by. In the light, so the thread is drawn
 * in ink.
 */
export function Working() {
  return (
    <section data-track-section="how-it-works" className="lit">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-16 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-12">
        <Reveal kind="rise" className="lg:col-span-5">
          <div className="lg:sticky lg:top-[128px]">
            <Kicker>{WORKING.label}</Kicker>
            <h2 className="display mt-7 text-[clamp(56px,6.5vw,116px)]">
              <LastWord text={WORKING.title} />
            </h2>
            <p className="lede mt-8 max-w-[40ch]">{WORKING.body}</p>
            <div className="mt-12 max-w-[420px] border-t border-[color:var(--rule-strong)] pt-6">
              <h3 className="mono text-[color:var(--ink)]">{WORKING.part.label}</h3>
              <ul className="mt-4 flex flex-col gap-2 text-[17px] leading-[1.45] text-[color:var(--ink)] md:text-[18px]">
                {WORKING.part.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
        <div className="lg:col-span-7 xl:col-start-6">
          <StepThread steps={WORKING.steps} />
        </div>
      </div>
    </section>
  );
}
