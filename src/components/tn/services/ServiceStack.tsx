"use client";

import { useRef } from "react";
import Image from "next/image";
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Code2, Target, Users, Video } from "lucide-react";
import { CutLink } from "@/components/room/CutLink";
import type { ServiceCardData } from "@/lib/tn-data";
import { cn } from "@/lib/utils";

const ICONS = { Video, Users, Target, Code2 };

/**
 * The four faces of the home page's turning box, laid flat and stacked: each
 * card pins under the bar and the next slides over it, so the page reads as
 * the box did, one face at a time. The grounds are the box's own.
 *
 * Text colours are chosen per ground for contrast: body text is full bone on
 * the deep red (4.7:1), ink on the two light grounds, and the large titles
 * keep the brand red only where it holds 3:1 or better.
 */
const SKINS = [
  {
    ground: "bg-[color:var(--tally-deep)]",
    title: "text-[color:var(--bone)]",
    body: "text-[color:var(--bone)]",
    meta: "text-[color:var(--bone)]",
    rule: "border-[rgba(242,232,213,0.3)]",
    chip: "bg-[color:var(--bone)] text-[color:var(--tally-deep)]",
    tag: "border-[rgba(242,232,213,0.55)] text-[color:var(--bone)]",
  },
  {
    ground: "bg-[#fbf6ec]",
    title: "text-[color:var(--tally)]",
    body: "text-[color:var(--ink)]",
    meta: "text-[color:var(--tally-ink)]",
    rule: "border-[color:var(--rule)]",
    chip: "bg-[color:var(--tally-deep)] text-[color:var(--bone)]",
    tag: "border-[rgba(176,44,26,0.45)] text-[color:var(--tally-ink)]",
  },
  {
    ground: "bg-[color:var(--ink)]",
    title: "text-[color:var(--tally)]",
    body: "text-[color:var(--bone)]",
    meta: "text-[color:var(--bone)]",
    rule: "border-[rgba(242,232,213,0.2)]",
    chip: "bg-[color:var(--tally)] text-[color:var(--ink)]",
    tag: "border-[rgba(242,232,213,0.4)] text-[color:var(--bone)]",
  },
  {
    ground: "bg-[color:var(--bone-3)]",
    title: "text-[color:var(--tally-ink)]",
    body: "text-[color:var(--ink)]",
    meta: "text-[color:var(--tally-ink)]",
    rule: "border-[rgba(30,23,20,0.2)]",
    chip: "bg-[color:var(--ink)] text-[color:var(--bone)]",
    tag: "border-[rgba(30,23,20,0.35)] text-[color:var(--ink)]",
  },
];

export function ServiceStack({ services }: { services: ServiceCardData[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section id="capabilities" data-track-section="services-stack" className="mx-auto max-w-[1600px] scroll-mt-24 px-3 pb-24 md:px-6 md:pb-36">
      <ol ref={ref} className="flex flex-col gap-4 md:gap-[14svh]">
        {services.map((s, i) => (
          <StackCard key={s.slug} service={s} i={i} n={services.length} progress={scrollYProgress} still={!!reduced} />
        ))}
      </ol>
    </section>
  );
}

function StackCard({ service, i, n, progress, still }: { service: ServiceCardData; i: number; n: number; progress: MotionValue<number>; still: boolean }) {
  const skin = SKINS[i % SKINS.length];
  const Icon = ICONS[service.icon];
  // A card that has been covered settles back a little, so the stack reads
  // as a stack. The last one never is.
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.035]);

  return (
    <li className="md:sticky" style={{ top: `calc(84px + ${i * 22}px)` }}>
      <m.article
        style={still ? undefined : { scale, transformOrigin: "50% 0%" }}
        className={cn(
          "group relative overflow-hidden rounded-[24px] p-6 shadow-[0_30px_60px_-30px_rgba(40,20,10,0.45)] md:min-h-[min(74svh,720px)] md:rounded-[32px] md:p-10 lg:p-14",
          skin.ground
        )}
      >
        <div className="grid h-full grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="flex flex-col lg:col-span-7">
            <div className={cn("flex items-center gap-4", skin.meta)}>
              <span className={cn("grid h-11 w-11 place-items-center rounded-full", skin.chip)}>
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[12px] font-medium uppercase tracking-[0.08em]">
                {i + 1} of {n}
              </span>
            </div>

            <h2 className={cn("mt-8 font-[family-name:var(--font-display)] text-[clamp(34px,9.6vw,96px)] font-extrabold lg:text-[clamp(52px,5.4vw,104px)] uppercase leading-[0.86] tracking-[-0.045em] [font-stretch:100%] [text-wrap:balance]", skin.title)}>
              {/* The whole card is the link: the title's link stretches over it. */}
              <CutLink
                href={"/services/" + service.slug}
                label={service.title}
                data-track={"service-" + service.slug}
                className="after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-current"
              >
                {service.title}
              </CutLink>
            </h2>
            <p className={cn("mt-6 text-[clamp(20px,1.8vw,28px)] font-medium leading-snug", skin.body)}>{service.tagline}</p>
            <p className={cn("mt-4 max-w-[58ch] text-[16px] leading-relaxed md:text-[17px]", skin.body)}>{service.description}</p>

            <ul className="mt-8 flex flex-wrap gap-2">
              {service.features.slice(0, 4).map((f) => (
                <li key={f} className={cn("rounded-full border px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-[11px] font-medium uppercase tracking-[0.06em]", skin.tag)}>
                  {f}
                </li>
              ))}
            </ul>

            <dl className={cn("mt-auto grid grid-cols-3 gap-4 border-t pt-6 max-lg:mt-10", skin.rule)}>
              {service.stats.map((st) => (
                <div key={st.label}>
                  <dt className={cn("font-[family-name:var(--font-mono)] text-[11px] font-medium uppercase tracking-[0.08em]", skin.meta)}>{st.label}</dt>
                  <dd className={cn("tabular mt-2 font-[family-name:var(--font-display)] text-[clamp(28px,3vw,52px)] font-extrabold uppercase leading-none tracking-[-0.04em] [font-stretch:85%]", skin.title)}>
                    {st.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] rotate-[2.5deg] overflow-hidden rounded-[18px] shadow-[0_24px_50px_-24px_rgba(20,10,5,0.6)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-0 group-hover:scale-[1.02] max-lg:aspect-[16/10]">
              <Image src={service.image} alt="" fill sizes="(min-width: 1024px) 440px, 90vw" className="object-cover" />
            </div>
            <span
              aria-hidden="true"
              className={cn(
                "absolute -bottom-3 right-2 grid h-16 w-16 place-items-center rounded-full text-[26px] transition-transform duration-500 group-hover:-rotate-45 md:right-6 md:h-20 md:w-20",
                skin.chip
              )}
            >
              &#8599;
            </span>
          </div>
        </div>
      </m.article>
    </li>
  );
}
