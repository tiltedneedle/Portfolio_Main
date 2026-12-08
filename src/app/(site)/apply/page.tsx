import type { Metadata } from "next";
import { ApplyLink } from "@/components/ApplyLink";
import { ApplyReel } from "@/components/tn/home/Reels";
import { pageMeta } from "@/lib/page-meta";
import { CITIES, NO, PRICE_LINE, YES } from "@/lib/apply-data";
import { applyUrl } from "@/lib/apply-host";

/**
 * The apply funnel's first page: the one question the old apply site
 * asked, and its two answers, each a cut to a form. The words are the old
 * site's (lib/apply-data). Served at apply.tiltedneedle.com (its own
 * address, the canonical). In search since 2026-10-15, as the old apply
 * site was: the question is the studio's public price line.
 *
 * Both answers stay on the first screen of a 900px laptop; the clapperboard
 * from the home page's fourth door stands beside the question.
 */
export const metadata: Metadata = {
  ...pageMeta({
    title: "Work with us | Tilted Needle",
    path: "/apply",
    description: "We create viral social media content for your personal brand or business. Tell us about yours.",
  }),
  alternates: { canonical: applyUrl() },
};

const QUESTION = "Is this within your budget?";

export default function Apply() {
  const claim = PRICE_LINE.replace(" " + QUESTION, "");
  return (
    <section data-track-section="apply-question" className="relative mx-auto grid min-h-[100svh] max-w-[1600px] grid-cols-1 content-center items-center gap-x-16 gap-y-16 px-5 pb-12 pt-28 md:px-10 md:pt-32 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="enter-rise mono">Work with us &middot; One question first</p>
        <p className="enter-rise lede mt-8" style={{ animationDelay: "0.08s" }}>
          We create viral social media content for your personal brand or business.
        </p>
        <h1 className="enter-rise display mt-8 text-[clamp(40px,10vw,72px)] lg:text-[clamp(52px,5.5vw,100px)]" style={{ animationDelay: "0.16s" }}>
          <span className="text-[color:var(--ink)]">{claim}</span> {QUESTION}
        </h1>
        <div className="enter-rise mt-10 flex flex-wrap items-center gap-4" style={{ animationDelay: "0.24s" }}>
          <ApplyLink step="enquiry" track="apply-yes" className="pill pill-solid px-8 py-4 text-[13px]">
            {YES} &rarr;
          </ApplyLink>
          <ApplyLink step="referral" track="apply-no" className="pill pill-outline px-8 py-4 text-[13px]">
            {NO}
          </ApplyLink>
        </div>
        <p className="enter-fade mono mt-14 whitespace-pre-wrap text-[color:var(--ink-mid)]" style={{ animationDelay: "0.5s" }}>
          {CITIES.join("  ·  ")}
        </p>
      </div>
      <div className="enter-fade flex justify-center lg:col-span-5" style={{ animationDelay: "0.3s" }} aria-hidden="true">
        <div className="mt-[12%] w-[min(330px,62vw)] rotate-[4deg]">
          <div className="aspect-[9/16]">
            <ApplyReel />
          </div>
        </div>
      </div>
    </section>
  );
}
