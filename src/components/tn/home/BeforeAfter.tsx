import { CutLink } from "@/components/room/CutLink";
import { Held } from "@/components/tn/Held";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { Pair } from "@/components/tn/results/Pair";
import { RESULTS_COPY } from "@/lib/home-copy";
import { pairs } from "@/lib/results";

/**
 * What the work came to, once: the first of the results page's pairs, and the
 * way to the rest. Nothing here until there is one to show (lib/results).
 */
export function BeforeAfter() {
  const [pair] = pairs;
  if (!pair) return null;
  return (
    <section data-track-section="before-after" className="page-col pb-[var(--band)]">
      <Reveal kind="rise" className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <Kicker>{RESULTS_COPY.label}</Kicker>
          <h2 className="display mt-5 text-[length:var(--t-title)]">
            <LastWord text={RESULTS_COPY.title} />
          </h2>
        </div>
        <CutLink href="/results" data-track="before-after-results" className="pill pill-outline px-6 py-[15px]">
          {RESULTS_COPY.more}
          <span aria-hidden="true">&rarr;</span>
        </CutLink>
      </Reveal>
      <Pair pair={pair} from="before-after" className="mt-9 md:mt-11" />
      <div className="mt-5 flex flex-col items-start justify-between gap-x-10 gap-y-4 md:flex-row">
        <p className="text-[17px] leading-[1.45] text-[color:var(--ink-soft)]">
          <CutLink href={"/film/" + pair.story} data-track="before-after-story" className="underline-draw font-medium text-[color:var(--ink)]">
            {pair.client}
          </CutLink>
          . {pair.line}
        </p>
        <Held note={pair.waiting} className="shrink-0" />
      </div>
    </section>
  );
}
