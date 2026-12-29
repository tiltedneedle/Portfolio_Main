import type { Metadata } from "next";
import { CareersPage } from "@/components/CareersPage";
import { FilmStrip } from "@/components/tn/FilmStrip";
import { PageHead } from "@/components/tn/PageHead";
import { pageMeta } from "@/lib/page-meta";
import { STUDIO_SHOTS } from "@/lib/people";

export const metadata: Metadata = pageMeta({
  title: "Careers | Tilted Needle",
  path: "/careers",
  description:
    "Join the team behind the views. Tilted Needle is a social-media production company in London and Dubai working with world-class brands and creators. Explore open roles and apply.",
});

export default function Careers() {
  return (
    <>
      <PageHead
        wide
        titleClass="max-w-[15ch] text-[clamp(58px,10.4vw,188px)]"
        kicker="Crew call · London · Dubai"
        title="The team behind the views."
        lede="A social-media production company working with world-class brands and creators. If your bar is as high as ours, we should talk."
      >
        <div className="flex flex-wrap items-center gap-6">
          <a href="#roles" className="pill pill-solid px-7 py-4" data-track="careers-roles">
            Open roles &darr;
          </a>
          <a href="#apply" className="slate-link text-[13px]" data-track="careers-apply">
            Send us your reel &darr;
          </a>
        </div>
      </PageHead>
      <div className="pb-20 md:pb-28">
        <FilmStrip shots={STUDIO_SHOTS} label="Films from the studio's own channel" track="careers-clip" />
      </div>
      <CareersPage />
    </>
  );
}
