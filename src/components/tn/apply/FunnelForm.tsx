import type { ReactNode } from "react";
import { ApplyForm } from "@/components/ApplyForm";
import { ApplyLink } from "@/components/ApplyLink";
import { cn } from "@/lib/utils";

/**
 * A funnel form's page: the heading held beside the form on a wide screen,
 * above it on a phone, with the way back to the question in the kicker.
 */
export function FunnelForm({
  kind,
  step,
  title,
  lead,
  titleClass,
}: {
  kind: "enquiry" | "referral";
  step: string;
  title: ReactNode;
  lead: ReactNode;
  titleClass: string;
}) {
  return (
    <section data-track-section={"apply-" + kind} className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-16 gap-y-12 px-5 pb-24 pt-28 md:px-10 md:pb-36 md:pt-36 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <p className="enter-rise mono">
            <ApplyLink step="" track={"apply-" + kind + "-back"} className="underline-draw">
              &larr; Work with us
            </ApplyLink>
            <span className="text-[color:var(--ink-mid)]"> &middot; {step}</span>
          </p>
          <h1 className={cn("enter-rise display mt-6 md:mt-8", titleClass)} style={{ animationDelay: "0.08s" }}>
            {title}
          </h1>
          <p className="enter-rise lede mt-8" style={{ animationDelay: "0.16s" }}>
            {lead}
          </p>
        </div>
      </div>
      <div className="enter-rise lg:col-span-7 lg:pt-4" style={{ animationDelay: "0.24s" }}>
        <div className="panel rounded-[28px] p-6 shadow-[0_0_0_1px_var(--rule),0_30px_60px_-36px_rgba(0,0,0,0.9)] md:p-10">
          <ApplyForm kind={kind} />
        </div>
      </div>
    </section>
  );
}
