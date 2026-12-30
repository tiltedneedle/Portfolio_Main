import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { TestimonialVideo } from "@/components/tn/TestimonialVideo";
import { Held } from "@/components/tn/Held";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { seats, testimonials } from "@/lib/testimonials";

/**
 * Clients, in their own words: a video first where there is one, then a
 * short, exact excerpt, who said it and their business. Until lib/testimonials
 * has a real one the live site has no such section; the draft shows the empty
 * seats and who has been asked for.
 */
export function Words() {
  if (testimonials.length === 0 && seats.length === 0) return null;
  return (
    <section data-track-section="testimonials" className="border-t border-[color:var(--rule)]">
      <div className="page-col py-[var(--band)]">
        <Reveal kind="rise">
          <Kicker>Clients</Kicker>
          <h2 className="display mt-5 text-[length:var(--t-title)]">
            <LastWord text="In their own words." />
          </h2>
        </Reveal>

        {testimonials.length > 0 && (
          <ul className="mt-9 md:mt-12">
            {testimonials.map((t) => (
              <li key={t.name} className="border-t border-[color:var(--rule)] py-9 md:py-12">
                <figure className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-12">
                  {t.video && (
                    <div className="max-w-[240px] lg:col-span-3">
                      <TestimonialVideo film={{ id: t.video.id, title: t.name + " on working with Tilted Needle", still: t.video.still, client: t.role, story: t.story }}>
                        <Image src={t.video.still} alt="" fill sizes="240px" className="object-cover" />
                      </TestimonialVideo>
                    </div>
                  )}
                  <div className={t.video ? "lg:col-span-8 lg:col-start-5" : "lg:col-span-10"}>
                    <blockquote className="text-[clamp(22px,2vw,32px)] font-medium leading-[1.35] text-[color:var(--ink)] [text-wrap:balance]">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="mt-6">
                      <span className="face block text-[26px] text-[color:var(--ink)]">{t.name}</span>
                      <span className="mt-1 block text-[16px] text-[color:var(--ink-mid)]">{t.role}</span>
                      {t.story && (
                        <CutLink href={"/film/" + t.story} data-track="words-story" className="slate-link mt-6 inline-block text-[12.5px]">
                          Read the story
                        </CutLink>
                      )}
                    </figcaption>
                  </div>
                </figure>
              </li>
            ))}
          </ul>
        )}

        {seats.length > 0 && (
          <ul className="mt-9 grid grid-cols-1 gap-4 md:mt-12 md:grid-cols-3 md:gap-6">
            {seats.map((s) => (
              <li key={s.from} className="seat flex flex-col justify-between gap-8 p-6">
                <span aria-hidden="true" className="em-serif text-[56px] leading-[0.6] text-[color:var(--ink-faint)] [transform:translateY(0.28em)]">
                  &ldquo;
                </span>
                <span>
                  <span className="face block text-[26px] text-[color:var(--ink-mid)]">{s.from}</span>
                  <Held note={s.needs} className="mt-3" />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
