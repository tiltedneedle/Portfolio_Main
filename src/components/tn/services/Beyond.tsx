import { CutLink } from "@/components/room/CutLink";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { ShotCard } from "@/components/tn/ShotCard";
import { ALSO, AUDIENCES } from "@/lib/services-copy";
import { onPhone, onScreen } from "@/lib/sizes";
import { frame } from "@/lib/stories";

/** What the studio also does, when the goal calls for it. Second to the three chapters, and quieter. */
export function Also() {
  return (
    <section data-track-section="services-also" className="lit">
      <div className="page-col py-[var(--band)]">
        <Reveal kind="rise" className="grid grid-cols-1 items-end gap-x-12 gap-y-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Kicker>{ALSO.label}</Kicker>
            <h2 className="display mt-5 text-[length:var(--t-title)]">
              <LastWord text={ALSO.title} />
            </h2>
          </div>
          <p className="max-w-[46ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)] md:text-[18px] lg:col-span-5">{ALSO.body}</p>
        </Reveal>
        <ul className="mt-9 grid grid-cols-1 gap-x-8 gap-y-8 md:mt-11 md:grid-cols-3">
          {ALSO.items.map((s, i) => (
            <Reveal key={s.key} as="li" kind="rise" delay={i * 0.06} className="flex flex-col border-t border-[color:var(--rule-strong)] pt-5">
              <h3 className="face text-[clamp(25px,1.9vw,32px)] leading-[0.98] text-[color:var(--ink)]">{s.title}</h3>
              <p className="mb-5 mt-3 max-w-[42ch] text-[16px] leading-[1.52] text-[color:var(--ink-soft)]">{s.body}</p>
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

/** Who the studio is for, beside somebody it films (globals.css, "who it is for"). */
export function WhoFor() {
  const face = frame("naran-cabin");
  return (
    <section data-track-section="services-who">
      <div className="who page-col py-[var(--band)]">
        <Reveal kind="rise">
          <Kicker>{AUDIENCES.label}</Kicker>
          <h2 className="display mt-5 max-w-[11em] text-[length:var(--t-title)]">
            <LastWord text={AUDIENCES.title} />
          </h2>
        </Reveal>
        {face && (
          <Reveal kind="wipe" className="who-face">
            <ShotCard shot={face} sizes={onPhone(90) + ", (max-width: 1023px) 92vw, " + onScreen(72)} track="services-who-clip" />
          </Reveal>
        )}
        <ul className="border-b border-[color:var(--rule)]">
          {AUDIENCES.items.map((a) => (
            <Reveal key={a.title} as="li" kind="rise" className="border-t border-[color:var(--rule)] py-5 md:py-6">
              <h3 className="face text-[clamp(25px,1.9vw,32px)] leading-[0.98] text-[color:var(--ink)]">{a.title}</h3>
              <p className="mt-2.5 max-w-[52ch] text-[16px] leading-[1.52] text-[color:var(--ink-soft)] md:text-[17px]">{a.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
