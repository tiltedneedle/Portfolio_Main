import { CallButton } from "@/components/tn/CallButton";
import { Faq } from "@/components/tn/Faq";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { questions } from "@/lib/questions";
import { EMAIL } from "@/lib/tn";

/** What people ask before working together. The heading, and the way to ask in person, stay beside the answers. */
export function Questions() {
  return (
    <section data-track-section="questions" className="border-t border-[color:var(--rule)]">
      <div className="page-col grid grid-cols-1 gap-x-12 gap-y-10 py-[var(--band)] lg:grid-cols-12">
        <Reveal kind="rise" className="lg:col-span-5">
          <div className="lg:sticky lg:top-[120px]">
            <Kicker>Questions</Kicker>
            <h2 className="display mt-5 text-[length:var(--t-title)]">
              Before working <LastWord text="with us." />
            </h2>
            <p className="mt-5 max-w-[34ch] text-[17px] leading-[1.55] text-[color:var(--ink-soft)]">
              Something else on your mind? Write to{" "}
              <a href={"mailto:" + EMAIL} data-track="questions-email" className="text-[color:var(--ink)] underline decoration-[color:var(--rule-strong)] underline-offset-4 hover:decoration-[color:var(--ink)]">
                {EMAIL}
              </a>
            </p>
            <CallButton from="questions" className="mt-7" />
          </div>
        </Reveal>
        <div className="lg:col-span-7">
          <Faq items={questions()} track="question" />
        </div>
      </div>
    </section>
  );
}
