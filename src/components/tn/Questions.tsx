import { Faq } from "@/components/tn/Faq";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { questions } from "@/lib/questions";
import { EMAIL } from "@/lib/tn";

/** What people ask before working together. The heading stays beside the answers. */
export function Questions() {
  return (
    <section data-track-section="questions" className="border-t border-[color:var(--rule)]">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-12 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-12">
        <Reveal kind="rise" className="lg:col-span-5">
          <div className="lg:sticky lg:top-[128px]">
            <Kicker>Questions</Kicker>
            <h2 className="display mt-7 text-[clamp(56px,6.5vw,116px)]">
              Before working <LastWord text="with us." />
            </h2>
            <p className="mt-8 max-w-[34ch] text-[17px] leading-[1.58] text-[color:var(--ink-soft)] md:text-[18px]">
              Something else on your mind? Write to{" "}
              <a href={"mailto:" + EMAIL} data-track="questions-email" className="text-[color:var(--ink)] underline decoration-[color:var(--rule-strong)] underline-offset-4 hover:decoration-[color:var(--ink)]">
                {EMAIL}
              </a>
            </p>
          </div>
        </Reveal>
        <div className="lg:col-span-7 xl:col-span-6 xl:col-start-7">
          <Faq items={questions()} track="question" />
        </div>
      </div>
    </section>
  );
}
