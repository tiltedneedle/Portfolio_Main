import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CallButton } from "@/components/tn/CallButton";
import { Closing } from "@/components/tn/Closing";
import { Held } from "@/components/tn/Held";
import { LastWord } from "@/components/tn/Needle";
import { PageHead } from "@/components/tn/PageHead";
import { Reveal } from "@/components/tn/Reveal";
import { NamedPair } from "@/components/tn/results/Pair";
import { Words } from "@/components/tn/Words";
import { RESULTS_COPY } from "@/lib/home-copy";
import { NOT_HERE, pageMeta } from "@/lib/page-meta";
import { OPEN, pairs, READY, TO_COME } from "@/lib/results";

export function generateMetadata(): Metadata {
  if (!OPEN) return NOT_HERE;
  return {
    ...pageMeta({ title: "Before and after | Tilted Needle", path: "/results", description: RESULTS_COPY.description }),
    // Out of search until something on it is ready, wherever the draft is seen.
    ...(READY ? {} : { robots: { index: false } }),
  };
}

/**
 * Before and after: clients' own accounts on the day the work began and now,
 * then the clients themselves, and the way to begin. It is on the live site
 * from the first pair that is ready (lib/results).
 */
export default function Results() {
  if (!OPEN) notFound();
  return (
    <>
      <PageHead kicker={RESULTS_COPY.label} title={<LastWord text={RESULTS_COPY.title} />} lede={RESULTS_COPY.lede}>
        <CallButton from="results-top" />
      </PageHead>

      <section data-track-section="results-pairs" className="page-col pb-[var(--band)]">
        <div className="flex flex-col gap-16 md:gap-20">
          {pairs.map((p) => (
            <NamedPair key={p.client + p.counted} pair={p} from="results" />
          ))}
        </div>
        {TO_COME && (
          <div className="seat mt-16 flex flex-col justify-between gap-x-10 gap-y-4 p-6 md:mt-20 md:flex-row md:items-center md:px-8">
            <p className="face text-[24px] leading-[1.1] text-[color:var(--ink-mid)] [text-wrap:balance]">{TO_COME.clients.join(", ")}</p>
            <Held note={TO_COME.needs} className="shrink-0 md:max-w-[40ch]" />
          </div>
        )}
        <Reveal kind="rise" className="mt-14 flex flex-col justify-between gap-x-14 gap-y-7 border-t border-[color:var(--rule)] pt-8 md:flex-row md:items-center">
          <p className="max-w-[62ch] text-[16px] leading-[1.55] text-[color:var(--ink-mid)] [text-wrap:pretty]">{RESULTS_COPY.counting}</p>
          <CallButton from="results" className="shrink-0 max-md:self-start" />
        </Reveal>
      </section>

      <Words />
      <Closing />
    </>
  );
}
