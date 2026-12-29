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
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal kind="rise">
          <Kicker>Clients</Kicker>
          <h2 className="display mt-7 text-[clamp(60px,8.6vw,152px)]">
            <LastWord text="In their own words." />
          </h2>
        </Reveal>

        {testimonials.length > 0 && (
          <ul className="mt-14 md:mt-20">
            {testimonials.map((t) => (
              <li key={t.name} className="border-t border-[color:var(--rule)] py-10 md:py-16">
                <figure className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-12">
                  {t.video && (
                    <div className="max-w-[320px] lg:col-span-3">
                      <TestimonialVideo film={{ id: t.video.id, title: t.name + " on working with Tilted Needle", still: t.video.still, client: t.role, story: t.story }}>
                        <Image src={t.video.still} alt="" fill sizes="(max-width: 1024px) 320px, 24vw" className="object-cover" />
                      </TestimonialVideo>
                    </div>
                  )}
                  <div className={t.video ? "lg:col-span-8 lg:col-start-5" : "lg:col-span-10"}>
                    <blockquote className="text-[clamp(24px,3vw,46px)] font-medium leading-[1.25] text-[color:var(--ink)] [text-wrap:balance]">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="mt-8">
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
          <ul className="mt-14 grid grid-cols-1 gap-5 md:mt-20 md:grid-cols-3 md:gap-8">
            {seats.map((s) => (
              <li key={s.from} className="seat flex min-h-[210px] flex-col justify-between gap-10 p-6 md:min-h-[280px] md:p-8">
                <span aria-hidden="true" className="em-serif text-[84px] leading-[0.6] text-[color:var(--ink-faint)] [transform:translateY(0.28em)]">
                  &ldquo;
                </span>
                <span>
                  <span className="face block text-[28px] text-[color:var(--ink-mid)]">{s.from}</span>
                  <Held note={s.needs} className="mt-4" />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
