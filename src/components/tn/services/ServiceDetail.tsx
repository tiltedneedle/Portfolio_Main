import Image from "next/image";
import { Code2, Target, Users, Video } from "lucide-react";
import { CutLink } from "@/components/room/CutLink";
import { Faq } from "@/components/tn/Faq";
import { PageHead } from "@/components/tn/PageHead";
import { Steps } from "@/components/tn/services/Steps";
import type { Service } from "@/lib/services-data";

const ICONS = { Video, Users, Target, Code2 };
const TILTS = [-1.6, 1.2, 1.8, -1.1];

/**
 * One service: the title and what it is, its numbers on a raised band, what
 * is included beside the full account of it, the process as a line that
 * fills, why us, questions, and the next service at the foot.
 */
export function ServiceDetail({ service, index, total, next }: { service: Service; index: number; total: number; next: Service }) {
  const Icon = ICONS[service.iconName];
  return (
    <>
      <PageHead
        kicker={
          <>
            <CutLink href="/services" className="underline-draw" data-track="service-back">
              &larr; Our services
            </CutLink>
            <span className="text-[color:var(--ink-mid)]">
              {" "}
              &middot; {index} of {total}
            </span>
          </>
        }
        title={service.title}
        titleClass="text-[clamp(40px,11.6vw,116px)] lg:text-[clamp(68px,8vw,156px)]"
        lede={service.description}
        aside={
          <div className="anim-float relative w-[min(380px,80vw)]">
            <div className="relative aspect-[4/5] rotate-[3deg] overflow-hidden rounded-[22px] shadow-[0_0_0_1px_rgba(242,239,233,0.12),0_30px_60px_-28px_rgba(0,0,0,0.9),0_0_60px_-30px_rgba(242,239,233,0.18)]">
              <Image src={service.imageUrl} alt="" fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 380px, 80vw" className="object-cover" />
            </div>
            <span className="absolute -left-5 -top-5 grid h-20 w-20 place-items-center rounded-full bg-[color:var(--stage-2)] text-[color:var(--ink)] shadow-[inset_0_0_0_1px_var(--rule-strong),0_14px_30px_-12px_rgba(0,0,0,0.9)] md:h-24 md:w-24">
              <Icon className="h-8 w-8 md:h-9 md:w-9" strokeWidth={1.6} />
            </span>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-6">
          <CutLink href="/book-demo" className="pill pill-solid px-7 py-4" data-track="service-book-demo">
            Book a demo
          </CutLink>
          <a href="#process" className="slate-link text-[13px]" data-track="service-how-we-work">
            How we work &darr;
          </a>
        </div>
      </PageHead>

      {/* the numbers */}
      <section data-track-section="service-stats" className="border-y border-[color:var(--rule)] bg-[color:var(--stage-2)]">
        {/* Three across from md, not sm: in the display face's tracking,
            "Full-Stack" is 199px at 48px, and a third of a 640px screen
            gave it 175. */}
        <dl className="mx-auto grid max-w-[1600px] grid-cols-1 divide-y divide-[color:var(--rule)] px-5 md:grid-cols-3 md:divide-x md:divide-y-0 md:px-10">
          {service.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-3 py-8 md:px-6 md:py-16 md:first:pl-0">
              <dt className="mono">{s.label}</dt>
              <dd className="face tabular text-[clamp(48px,6.4vw,112px)] leading-[0.85] text-[color:var(--ink)]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* what is included */}
      <section data-track-section="service-included" className="mx-auto grid max-w-[1600px] grid-cols-1 gap-12 px-5 py-20 md:px-10 md:py-28 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 className="mono">What is included</h2>
          <p className="mt-8 text-[17px] leading-relaxed text-[color:var(--ink-soft)] md:text-[18px]">{service.longDescription}</p>
        </div>
        <ul className="border-b border-[color:var(--rule)] lg:col-span-7">
          {service.features.map((f) => (
            <li key={f} className="flex items-baseline gap-5 border-t border-[color:var(--rule)] py-5 md:py-6">
              <span aria-hidden="true" className="mt-[0.45em] h-2.5 w-2.5 shrink-0 rounded-full bg-[color:var(--ink-mid)]" />
              <span className="text-[19px] font-medium leading-snug text-[color:var(--ink)] md:text-[23px]">{f}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* the process */}
      <section id="process" data-track-section="service-process" className="scroll-mt-24 border-t border-[color:var(--rule)]">
        <div className="mx-auto max-w-[1100px] px-5 py-20 md:px-10 md:py-28">
          <p className="mono">The process</p>
          <h2 className="display mt-5 text-[clamp(48px,7.4vw,118px)]">How we work.</h2>
          <Steps steps={service.process} />
          {service.secondaryProcess && (
            <div className="mt-16 md:mt-24">
              <p className="mono">{service.secondaryProcess.subtitle}</p>
              <h3 className="display mt-5 text-[clamp(32px,4.4vw,72px)]">{service.secondaryProcess.title}</h3>
              <Steps steps={service.secondaryProcess.steps} />
            </div>
          )}
        </div>
      </section>

      {/* why us */}
      <section data-track-section="service-why" className="border-t border-[color:var(--rule)]">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
          <h2 className="mono">Why Tilted Needle</h2>
          <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-8">
            {service.benefits.map((b, i) => (
              <li
                key={b.title}
                className="panel rounded-[22px] p-7 shadow-[0_0_0_1px_var(--rule),0_22px_44px_-30px_rgba(0,0,0,0.9)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [transform:rotate(var(--t))] hover:[transform:rotate(0deg)_translateY(-4px)] md:p-10"
                style={{ ["--t" as string]: TILTS[i % TILTS.length] + "deg" }}
              >
                <h3 className="face text-[clamp(24px,2.4vw,38px)] leading-[0.95] text-[color:var(--ink)]">{b.title}</h3>
                <p className="mt-4 text-[16px] leading-relaxed text-[color:var(--ink-soft)] md:text-[17px]">{b.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* questions */}
      <section data-track-section="service-faq" className="border-t border-[color:var(--rule)]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-10 px-5 py-20 md:px-10 md:py-28 lg:grid-cols-12">
          <h2 className="mono lg:col-span-4">FAQ</h2>
          <div className="lg:col-span-8">
            <Faq items={service.faq} track="service-faq" />
          </div>
        </div>
      </section>

      {/* the close */}
      <section data-track-section="service-cta" className="border-t border-[color:var(--rule)]">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
          <h2 className="display text-[clamp(54px,8.6vw,148px)]">Ready to go viral?</h2>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <CutLink href="/book-demo" className="pill pill-solid px-7 py-4" data-track="service-cta-book-demo">
              Book a demo
            </CutLink>
            <CutLink href="/services" className="slate-link text-[13px]" data-track="service-all-services">
              All services &#8599;
            </CutLink>
          </div>
        </div>
        <CutLink
          href={"/services/" + next.slug}
          label={next.shortTitle}
          data-track="service-next"
          className="group mx-auto flex max-w-[1600px] items-center justify-between gap-8 border-t border-[color:var(--rule)] px-5 py-14 md:px-10 md:py-20"
        >
          <span>
            <span className="mono block">Next service</span>
            <span className="display mt-4 block text-[clamp(36px,6vw,104px)] transition-transform duration-500 group-hover:translate-x-2">{next.shortTitle}</span>
            <span className="mono mt-4 block text-[color:var(--ink-mid)]">{next.tagline}</span>
          </span>
          <span className="relative hidden aspect-[4/5] w-[150px] shrink-0 rotate-[4deg] overflow-hidden rounded-[16px] shadow-[0_0_0_1px_rgba(242,239,233,0.12)] transition-transform duration-700 group-hover:rotate-0 sm:block md:w-[180px]">
            <Image src={next.imageUrl} alt="" fill sizes="180px" className="object-cover" />
          </span>
        </CutLink>
      </section>
    </>
  );
}
