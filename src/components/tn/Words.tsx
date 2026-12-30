import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { CallButton } from "@/components/tn/CallButton";
import { TestimonialVideo } from "@/components/tn/TestimonialVideo";
import { From } from "@/components/tn/From";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { wentOut } from "@/lib/published";
import { inThePress, testimonials, type Testimonial } from "@/lib/testimonials";

/**
 * Clients, in their own words: each on film, upright, as people will have met
 * the rest of the work, with the best line out of it, who said it and their
 * business. One alone has its words beside it; more stand three to a row, and
 * on a phone they are a row to swipe (globals.css, "said"). Under them, a line
 * from the press. With nobody in lib/testimonials there is no such section.
 *
 * `ask` puts the call after them, for a page that does not ask again just below.
 */
export function Words({ ask }: { ask?: boolean }) {
  if (testimonials.length === 0) return null;
  // on a phone the row is swiped, so with nothing in it to press a keyboard has to be able to reach the row itself
  const still = !testimonials.some((t) => t.video || t.story);
  return (
    <section data-track-section="testimonials" className="border-t border-[color:var(--rule)]">
      <div className="page-col grid grid-cols-1 gap-x-10 gap-y-9 py-[var(--band)] lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <Reveal kind="rise" className="lg:col-span-4">
          <Kicker>Clients</Kicker>
          <h2 className="display mt-5 text-[length:var(--t-title)]">
            <LastWord text="In their own words." />
          </h2>
          <p className="mt-5 max-w-[32ch] text-[17px] leading-[1.5] text-[color:var(--ink-soft)] [text-wrap:pretty]">What it is like to work with us, from the people who do.</p>
        </Reveal>

        <div className="min-w-0 lg:col-span-8 lg:row-span-2">
          <ul className="said" tabIndex={still ? 0 : undefined}>
            {testimonials.map((t, i) => (
              <Reveal key={t.name} as="li" kind="rise" delay={i * 0.07}>
                <Said by={t} />
              </Reveal>
            ))}
          </ul>
          {inThePress && (
            <Reveal kind="rise" className="mt-9 grid grid-cols-1 gap-x-10 gap-y-3 border-t border-[color:var(--rule)] pt-7 md:mt-11 md:grid-cols-[auto_minmax(0,1fr)]">
              <h3 className="mono md:pt-1.5">In the press</h3>
              <div>
                <blockquote className="text-[18px] font-medium leading-[1.4] text-[color:var(--ink)] [text-wrap:pretty] md:text-[20px]">&ldquo;{inThePress.text}&rdquo;</blockquote>
                {inThePress.source && (
                  <p className="mt-2 text-[16px] [&_a]:whitespace-normal">
                    <From source={inThePress.source} />
                  </p>
                )}
              </div>
            </Reveal>
          )}
        </div>

        {ask && (
          <Reveal kind="rise" delay={0.1} className="lg:col-span-4">
            <CallButton from="testimonials" />
          </Reveal>
        )}
      </div>
    </section>
  );
}

function Said({ by }: { by: Testimonial }) {
  return (
    <figure className="contents">
      {by.video && (
        <TestimonialVideo
          film={{ id: by.video.id, title: by.name + " on working with Tilted Needle", still: by.video.still, story: by.story, out: wentOut(by.video.id) }}
          runs={by.video.runs}
        >
          <Image src={by.video.still} alt="" fill sizes="(max-width: 767px) 64vw, 270px" className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]" />
        </TestimonialVideo>
      )}
      <div>
        <blockquote className="said-line">&ldquo;{by.quote}&rdquo;</blockquote>
        <figcaption className="mt-4">
          <span className="face block text-[24px] text-[color:var(--ink)]">{by.name}</span>
          <span className="mt-1 block text-[15px] text-[color:var(--ink-mid)]">{by.role}</span>
          {by.story && (
            <CutLink href={"/film/" + by.story} data-track="words-story" className="slate-link mt-4 inline-block text-[12px]">
              Read the story
              <span className="sr-only">: {by.name}</span>
            </CutLink>
          )}
        </figcaption>
      </div>
    </figure>
  );
}
