import type { Metadata } from "next";
import { CaseDeck } from "@/components/tn/cases/CaseDeck";
import { LogoStrip } from "@/components/tn/cases/LogoStrip";
import { ResultList } from "@/components/tn/cases/ResultList";
import { Testimonials } from "@/components/tn/cases/Testimonials";
import { pageMeta } from "@/lib/page-meta";
import { filmCards } from "@/lib/tn-data";

export const metadata: Metadata = pageMeta({
  title: "Case studies | Tilted Needle",
  description: "Eight case studies, each a person, a claim and a number: 5B+ organic views and $500M+ in client sales supported.",
  path: "/case-studies",
});

export default function CaseStudies() {
  const films = filmCards();
  return (
    <>
      <CaseDeck
        films={films}
        head={
          <>
            <p className="enter-rise mono">Case studies</p>
            <h1 className="display mt-6 text-[clamp(60px,15.5vw,144px)] md:mt-8 lg:text-[clamp(68px,8vw,152px)]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="enter-mask block" style={{ animationDelay: "0.06s" }}>
                  What came true.
                </span>
              </span>
            </h1>
            <p className="enter-rise lede mt-8" style={{ animationDelay: "0.18s" }}>
              Eight case studies, each a person, a claim and a number.
            </p>
          </>
        }
      />
      <LogoStrip />
      <ResultList films={films} />
      <Testimonials />
    </>
  );
}
