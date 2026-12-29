import type { ReactNode } from "react";
import Image from "next/image";
import { FrameRow } from "@/components/tn/FrameRow";
import type { Shot } from "@/lib/clip";

/**
 * A crew at work, across the whole screen, with the words set into the dark
 * at the foot of it, and under that the same thing going on in other places.
 * On a phone the words come between (globals.css, "the sets").
 */
export function Sets({ lead, others, children }: { lead: Shot; others: Shot[]; children: ReactNode }) {
  return (
    <div>
      <div className="sets-lead">
        <span className="sets-face">
          <span className="drift">
            <Image src={lead.src} alt={lead.alt} fill sizes="(max-width: 639px) 48vw, 100vw" style={{ objectPosition: lead.keep }} className="object-cover" />
          </span>
        </span>
        <div className="sets-words mx-auto w-full max-w-[1600px] px-5 md:px-10">{children}</div>
      </div>
      <FrameRow shots={others} sizes="(max-width: 767px) 48vw, 34vw" track="production-frame" label="On set" />
    </div>
  );
}
