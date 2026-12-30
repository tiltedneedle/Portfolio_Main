import { CutLink } from "@/components/room/CutLink";
import { CallButton } from "@/components/tn/CallButton";
import { Faq } from "@/components/tn/Faq";
import { FilmStrip } from "@/components/tn/FilmStrip";
import { FilmWall } from "@/components/tn/FilmWall";
import { PageHead } from "@/components/tn/PageHead";
import { Reveal } from "@/components/tn/Reveal";
import { Steps } from "@/components/tn/services/Steps";
import { servicesList, type Service } from "@/lib/services-data";
import { filmShots } from "@/lib/stories";
import { wallStills } from "@/lib/tn-data";
import { cn } from "@/lib/utils";

/**
 * One service: what it is, the work to show for it, what it covers beside the
 * fuller account of it, how it goes as a line that fills, what people ask,
 * and the other services at the foot.
 */
export function ServiceDetail({ service }: { service: Service }) {
  const others = servicesList.filter((s) => s.slug !== service.slug);
  const heading = "display text-[length:var(--t-title)]";
  const band = "page-col grid grid-cols-1 gap-x-12 gap-y-9 py-[var(--band)] lg:grid-cols-12";
  return (
    <>
      <PageHead
        kicker={
          <CutLink href="/services" className="underline-draw" data-track="service-back">
            &larr; All services
          </CutLink>
        }
        title={service.title}
        titleClass={service.title.length > 30 ? "max-w-[21ch] text-[clamp(46px,5.4vw,96px)]" : "max-w-[13ch] text-[clamp(56px,7.4vw,132px)]"}
        lede={service.description}
        below={
          service.shows && (
            <div className={cn("pb-[var(--band)]", service.shows === "wall" && "page-col")}>
              {service.shows === "films" ? <FilmStrip shots={filmShots(6)} label="Films we have made" track="service-clip" eager /> : <FilmWall stills={wallStills(24)} />}
            </div>
          )
        }
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <CallButton from="service" />
          <a href="#process" className="slate-link text-[13px]" data-track="service-how-we-work">
            How it goes &darr;
          </a>
        </div>
      </PageHead>

      <section data-track-section="service-included" className="lit">
        <div className={band}>
          <Reveal kind="rise" className="lg:col-span-5">
            <h2 className={heading}>
              What is <span className="em-serif">included.</span>
            </h2>
            <div className="mt-6 flex max-w-[48ch] flex-col gap-4 text-[17px] leading-[1.58] text-[color:var(--ink-soft)]">
              {service.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <ul className="border-b border-[color:var(--rule)]">
              {service.features.map((f) => (
                <li key={f} className="border-t border-[color:var(--rule)] py-4 text-[18px] font-medium leading-snug text-[color:var(--ink)] md:text-[19px]">
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="process" data-track-section="service-process">
        <div className={band}>
          <h2 className={heading + " lg:col-span-5"}>
            How it <span className="em-serif">goes.</span>
          </h2>
          <div className="lg:col-span-6 lg:col-start-7">
            <Steps steps={service.process} />
          </div>
        </div>
      </section>

      <section data-track-section="service-faq" className="border-t border-[color:var(--rule)]">
        <div className={band}>
          <h2 className={heading + " lg:col-span-5"}>Questions</h2>
          <div className="lg:col-span-6 lg:col-start-7">
            <Faq items={service.faq} track="service-faq" />
          </div>
        </div>
      </section>

      <nav aria-label="Other services" data-track-section="service-others" className="border-t border-[color:var(--rule)]">
        <div className="page-col py-[calc(var(--band)*0.8)]">
          <h2 className="mono">Other services</h2>
          <ul className="mt-5 border-b border-[color:var(--rule)]">
            {others.map((s) => (
              <li key={s.slug} className="border-t border-[color:var(--rule)]">
                <CutLink href={"/services/" + s.slug} label={s.shortTitle} data-track="service-next" className="group flex items-baseline justify-between gap-6 py-[18px]">
                  <span className="display text-[clamp(27px,2.2vw,36px)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">{s.shortTitle}</span>
                  <span aria-hidden="true" className="face text-[24px] text-[color:var(--ink-mid)] transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-[color:var(--ink)]">
                    &rarr;
                  </span>
                </CutLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
