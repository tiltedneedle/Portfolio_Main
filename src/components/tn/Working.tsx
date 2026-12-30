import { Kicker, LastWord, Needle } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { WORKING } from "@/lib/home-copy";

/**
 * How working together goes: the six steps along a thread, three to a line,
 * each with what the studio does at it and what the client does; and the
 * client's part of it all in three lines (globals.css, "the steps").
 */
export function Working() {
  return (
    <section data-track-section="how-it-works">
      <div className="page-col py-[var(--band)]">
        <div className="grid grid-cols-1 items-end gap-x-12 gap-y-5 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-7">
            <Kicker>{WORKING.label}</Kicker>
            <h2 className="display mt-5 max-w-[12em] text-[length:var(--t-title)]">
              <LastWord text={WORKING.title} />
            </h2>
          </Reveal>
          <Reveal kind="rise" delay={0.06} className="lg:col-span-5">
            <p className="max-w-[46ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[18px]">{WORKING.body}</p>
          </Reveal>
        </div>

        <ol className="steps mt-10 md:mt-14">
          {WORKING.steps.map((s, i) => (
            <Reveal key={s.title} as="li" kind="rise" delay={(i % 3) * 0.09}>
              <span aria-hidden="true" className="step-knot">
                {i + 1}
              </span>
              <h3 className="display text-[clamp(25px,1.85vw,31px)]">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <dl className="mt-3.5 grid max-w-[42ch] grid-cols-[2.6rem_1fr] gap-y-2 text-[16px] leading-[1.5]">
                <dt className="mono pt-[0.3em] text-[11px]">We</dt>
                <dd className="text-[color:var(--ink-soft)]">{s.we}</dd>
                <dt className="mono pt-[0.3em] text-[11px] text-[color:var(--ink)]">You</dt>
                <dd className="text-[color:var(--ink)]">{s.you}</dd>
              </dl>
              {i === WORKING.steps.length - 1 && <Needle className="step-needle" />}
            </Reveal>
          ))}
        </ol>

        <Reveal kind="rise" className="mt-11 grid grid-cols-1 gap-x-8 gap-y-3 border-t border-[color:var(--rule)] pt-6 md:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:items-baseline">
          <h3 className="mono text-[color:var(--ink)]">{WORKING.part.label}</h3>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-2 text-[17px] leading-[1.45] text-[color:var(--ink)] lg:grid-cols-3">
            {WORKING.part.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
