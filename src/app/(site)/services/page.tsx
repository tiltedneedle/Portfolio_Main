import type { Metadata } from "next";
import { CutLink } from "@/components/room/CutLink";
import { ServicesReel } from "@/components/tn/home/Reels";
import { PageHead } from "@/components/tn/PageHead";
import { BriefServices, SerifLast, WhoWeWorkWith, type ServiceArt } from "@/components/tn/services/BriefServices";
import { pageMeta } from "@/lib/page-meta";
import { published } from "@/lib/published";
import { BRIEF_SERVICES, SERVICES_INTRO } from "@/lib/site-copy";
import { feedItems } from "@/lib/tn-data";

export const metadata: Metadata = pageMeta({
  title: "Services | Tilted Needle",
  path: "/services",
  description: SERVICES_INTRO.subtitle,
});

/**
 * Our Services, as the brief has it: what we do, the six services, the
 * line about combining them, and who we work with. Each service stands
 * beside a picture of what it makes, drawn from the studio's own published
 * work; three of them open the full page the site already has.
 */
export default function Services() {
  const art: ServiceArt = {
    feed: feedItems().map((f) => f.thumb),
    longForm: (published.find((p) => !p.vertical && p.client === "Ameerh Naran") ?? published.find((p) => !p.vertical))?.thumb,
    wall: published.filter((p) => p.vertical && p.thumb.includes(".supabase.co/")).slice(0, 18).map((p) => p.thumb),
  };

  return (
    <>
      <PageHead
        kicker={SERVICES_INTRO.label}
        title={<SerifLast text={SERVICES_INTRO.title} />}
        lede={SERVICES_INTRO.subtitle}
        aside={
          <div className="anim-hover w-[min(290px,60vw)] -rotate-[5deg]">
            <div className="aspect-[9/16]">
              <ServicesReel />
            </div>
          </div>
        }
      >
        <nav aria-label="The six services">
          <ul className="flex max-w-[760px] flex-wrap gap-2">
            {BRIEF_SERVICES.map((s) => (
              <li key={s.key}>
                <a href={"#" + s.key} className="tag transition-colors hover:bg-[color:var(--ink)] hover:text-[color:var(--stage)]" data-track={"services-jump-" + s.key}>
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHead>
      <BriefServices art={art} />
      <WhoWeWorkWith />
      <section data-track-section="services-cta" className="mx-auto max-w-[1600px] px-5 pb-24 md:px-10 md:pb-36">
        <h2 className="display text-[clamp(52px,8.4vw,148px)]">Not sure where to start?</h2>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <CutLink href="/book-demo" className="pill pill-solid px-7 py-4" data-track="services-book-demo">
            Book a demo
          </CutLink>
          <CutLink href="/work" className="slate-link text-[13px]" data-track="services-see-work">
            See the work &#8599;
          </CutLink>
        </div>
      </section>
    </>
  );
}
