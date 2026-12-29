import { CutLink } from "@/components/room/CutLink";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { ShotCard } from "@/components/tn/ShotCard";
import { ALSO, AUDIENCES } from "@/lib/services-copy";
import { frame } from "@/lib/stories";

/** What the studio also does, when the goal calls for it. Second to the three chapters, and quieter. */
export function Also() {
  return (
    <section data-track-section="services-also" className="lit">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
        <Reveal kind="rise" className="grid grid-cols-1 items-end gap-x-8 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Kicker>{ALSO.label}</Kicker>
            <h2 className="display mt-7 text-[clamp(52px,6vw,108px)]">
              <LastWord text={ALSO.title} />
            </h2>
          </div>
          <p className="max-w-[40ch] text-[18px] leading-[1.55] text-[color:var(--ink-soft)] md:text-[20px] lg:col-span-4 lg:col-start-9 lg:pb-2">{ALSO.body}</p>
        </Reveal>
        <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 md:mt-16 md:grid-cols-3">
          {ALSO.items.map((s, i) => (
            <Reveal key={s.key} as="li" kind="rise" delay={i * 0.06} className="flex flex-col border-t border-[color:var(--rule-strong)] pt-6">
              <h3 className="face text-[clamp(30px,2.5vw,42px)] leading-[0.95] text-[color:var(--ink)]">{s.title}</h3>
              <p className="mb-6 mt-4 max-w-[40ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)]">{s.body}</p>
              <CutLink href={s.link.href} data-track={"services-" + s.key} className="slate-link mt-auto self-start text-[12.5px]">
                {s.link.label}
                <span className="sr-only">: {s.title}</span>
              </CutLink>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Who the studio is for, beside somebody it films. */
export function WhoFor() {
  const face = frame("naran-cabin");
  return (
    <section data-track-section="services-who" className="overflow-clip">
      <div className="who mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal kind="rise">
          <Kicker>{AUDIENCES.label}</Kicker>
          <h2 className="display mt-7 text-[clamp(56px,8.2vw,146px)]">
            <LastWord text={AUDIENCES.title} />
          </h2>
        </Reveal>
        {face && (
          <Reveal kind="wipe" className="who-face">
            <ShotCard shot={face} sizes="(max-width: 767px) 48vw, (max-width: 1023px) 100vw, 60vw" track="services-who-clip" />
          </Reveal>
        )}
        <ul className="border-b border-[color:var(--rule)]">
          {AUDIENCES.items.map((a) => (
            <Reveal key={a.title} as="li" kind="rise" className="border-t border-[color:var(--rule)] py-8 md:py-11">
              <h3 className="face text-[clamp(32px,3.2vw,54px)] leading-[0.95] text-[color:var(--ink)]">{a.title}</h3>
              <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.58] text-[color:var(--ink-soft)] md:text-[19px]">{a.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
