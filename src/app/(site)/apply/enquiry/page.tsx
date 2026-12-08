import type { Metadata } from "next";
import { FunnelForm } from "@/components/tn/apply/FunnelForm";
import { pageMeta } from "@/lib/page-meta";
import { ENQUIRY } from "@/lib/apply-data";
import { applyUrl } from "@/lib/apply-host";

export const metadata: Metadata = {
  ...pageMeta({ title: "Tell us about yourself | Tilted Needle", path: "/apply/enquiry", description: ENQUIRY.lead }),
  alternates: { canonical: applyUrl("enquiry") },
};

/** The enquiry, for someone whose budget fits. */
export default function Enquiry() {
  return (
    <FunnelForm
      kind="enquiry"
      step="Your details"
      title={ENQUIRY.title}
      lead={ENQUIRY.lead}
      titleClass="text-[clamp(52px,14vw,116px)] lg:text-[clamp(58px,6.8vw,126px)]"
    />
  );
}
