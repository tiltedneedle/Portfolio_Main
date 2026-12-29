import { CutLink } from "@/components/room/CutLink";
import { HeroDust } from "@/components/room/HeroDust";
import { CallButton } from "@/components/tn/CallButton";
import { Faq } from "@/components/tn/Faq";
import { FilmStrip } from "@/components/tn/FilmStrip";
import { FilmWall } from "@/components/tn/FilmWall";
import { Needle } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import { Steps } from "@/components/tn/services/Steps";
import { servicesList, type Service } from "@/lib/services-data";
import { filmShots } from "@/lib/stories";
import { wallStills } from "@/lib/tn-data";
import { cn } from "@/lib/utils";

/**
 * One service: what it is, the work across the screen, what it covers beside
 * the fuller account of it, how it goes as a line that fills, what people
 * ask, and the other services at the foot. With work to show, the words stand
 * beside the name so it comes up sooner; without, the needle has the room.
 */
export function ServiceDetail({ service }: { service: Service }) {
  const others = servicesList.filter((s) => s.slug !== service.slug);
  const heading = "display text-[clamp(44px,5vw,88px)]";
  return (
    <>
      <section data-track-section="hero" className="relative overflow-hidden">
        <HeroDust />
        {!service.shows && <Needle long className="absolute right-[9vw] top-[-4vw] h-[62vw] max-h-[1000px] text-[color:var(--rule-strong)] max-md:hidden" />}
        <div className={cn("relative mx-auto max-w-[1600px] px-5 pt-28 md:px-10", service.shows ? "pb-12 md:pb-14 md:pt-32 lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-8" : "pb-20 md:pb-32 md:pt-36")}>
          <CutLink href="/services" className={cn("enter-rise mono underline-draw inline-block", service.shows && "justify-self-start lg:col-span-12")} data-track="service-back">
            &larr; All services
          </CutLink>
          <h1 className={cn("display mt-6", !service.shows && "md:mt-8", service.shows && "lg:col-span-8", service.title.length > 30 ? "max-w-[21ch] text-[clamp(50px,7.6vw,132px)]" : "max-w-[13ch] text-[clamp(54px,10.4vw,164px)]")}>
            <span className="-mb-[0.26em] block overflow-hidden">
              <span className="enter-mask block pb-[0.26em]" style={{ animationDelay: "0.06s" }}>
                {service.title}
              </span>
            </span>
          </h1>
          <div className={cn(service.shows && "lg:col-span-4 lg:pb-[0.7vw]")}>
            <p className={cn("enter-rise lede mt-8 max-w-[46ch] [text-wrap:pretty]", service.shows ? "lg:mt-0" : "md:mt-10")} style={{ animationDelay: "0.18s" }}>
              {service.description}
            </p>
            <div className={cn("enter-rise flex flex-wrap items-center gap-x-8 gap-y-5", service.shows ? "mt-8" : "mt-10")} style={{ animationDelay: "0.26s" }}>
              <CallButton from="service" />
              <a href="#process" className="slate-link text-[13px]" data-track="service-how-we-work">
                How it goes &darr;
              </a>
            </div>
          </div>
        </div>
        {service.shows && (
          <div className="relative pb-20 md:pb-28">
            {service.shows === "films" ? <FilmStrip shots={filmShots(6)} label="Films we have made" track="service-clip" /> : <FilmWall stills={wallStills(24)} />}
          </div>
        )}
      </section>

      <section data-track-section="service-included" className="lit">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-12 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-12">
          <Reveal kind="rise" className="lg:col-span-5">
            <h2 className={heading}>
              What is <span className="em-serif">included.</span>
            </h2>
            <div className="mt-8 flex max-w-[46ch] flex-col gap-5 text-[17px] leading-[1.6] text-[color:var(--ink-soft)] md:text-[19px]">
              {service.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Reveal>
          <Reveal kind="rise" delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <ul className="border-b border-[color:var(--rule)]">
              {service.features.map((f) => (
                <li key={f} className="border-t border-[color:var(--rule)] py-5 text-[19px] font-medium leading-snug text-[color:var(--ink)] md:py-6 md:text-[23px]">
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="process" data-track-section="service-process">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-12">
          <h2 className={heading + " lg:col-span-4"}>
            How it <span className="em-serif">goes.</span>
          </h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <Steps steps={service.process} />
          </div>
        </div>
      </section>

      <section data-track-section="service-faq" className="border-t border-[color:var(--rule)]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-10 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-12">
          <h2 className={heading + " lg:col-span-4"}>Questions</h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={service.faq} track="service-faq" />
          </div>
        </div>
      </section>

      <nav aria-label="Other services" data-track-section="service-others" className="border-t border-[color:var(--rule)]">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
          <h2 className="mono">Other services</h2>
          <ul className="mt-6 border-b border-[color:var(--rule)]">
            {others.map((s) => (
              <li key={s.slug} className="border-t border-[color:var(--rule)]">
                <CutLink href={"/services/" + s.slug} label={s.shortTitle} data-track="service-next" className="group flex items-baseline justify-between gap-6 py-6 md:py-8">
                  <span className="display text-[clamp(34px,4.6vw,80px)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">{s.shortTitle}</span>
                  <span aria-hidden="true" className="face text-[clamp(24px,2.6vw,42px)] text-[color:var(--ink-mid)] transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-[color:var(--ink)]">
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
