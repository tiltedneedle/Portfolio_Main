import type { Metadata } from "next";
import { FunnelForm } from "@/components/tn/apply/FunnelForm";
import { pageMeta } from "@/lib/page-meta";
import { REFERRAL } from "@/lib/apply-data";
import { applyUrl } from "@/lib/apply-host";

export const metadata: Metadata = {
  ...pageMeta({ title: "Get a referral | Tilted Needle", path: "/apply/referral", description: REFERRAL.lead }),
  alternates: { canonical: applyUrl("referral") },
};

/** The referral request, for someone whose budget does not fit. */
export default function Referral() {
  return (
    <FunnelForm
      kind="referral"
      step="A referral"
      title={REFERRAL.title}
      lead={REFERRAL.lead}
      titleClass="text-[clamp(40px,10.4vw,78px)] lg:text-[clamp(48px,4.7vw,88px)]"
    />
  );
}
