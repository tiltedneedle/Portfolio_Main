import type { Metadata } from "next";
import { Closing } from "@/components/tn/Closing";
import { PageHead } from "@/components/tn/PageHead";
import { Also, WhoFor } from "@/components/tn/services/Beyond";
import { Chapters } from "@/components/tn/services/Chapters";
import { Doors } from "@/components/tn/services/Doors";
import { pageMeta } from "@/lib/page-meta";
import { wallStills } from "@/lib/tn-data";

export const metadata: Metadata = pageMeta({
  title: "Services | Tilted Needle",
  path: "/services",
  description: "Content strategy, video production and distribution for founders and brands: positioning, scripting, filming, editing, publishing and clipping.",
});

/** Services: the three things the studio does, what it does beside them, and who for. */
export default function Services() {
  return (
    <>
      <PageHead
        beside
        kicker="Services"
        title={
          <>
            What we <span className="em-serif">do.</span>
          </>
        }
        lede="Strategy, production and distribution, handled by one team in London and Dubai."
      />
      <Doors />
      <Chapters wall={wallStills(24)} />
      <Also />
      <WhoFor />
      <Closing />
    </>
  );
}
