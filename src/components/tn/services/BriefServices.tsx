import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Mail, MessageSquare, Play, Target } from "lucide-react";
import { CutLink } from "@/components/room/CutLink";
import { Reveal, type RevealKind } from "@/components/tn/Reveal";
import { BRIEF_SERVICES, CLIENTS_INTRO, CLIENT_TYPES, SERVICES_INTRO, type BriefService } from "@/lib/site-copy";
import { cn } from "@/lib/utils";

/** The studio's own stills for the pictures beside each service. */
export type ServiceArt = {
  /** the eight films' stills */
  feed: string[];
  /** a long-form video's 16:9 still */
  longForm?: string;
  /** published Shorts' stills, for the wall that clipping fills */
  wall: string[];
};

const KINDS: RevealKind[] = ["mask", "left", "zoom", "mask", "wipe", "rise"];

/** "What We Do." with its last word in the serif. */
export function SerifLast({ text }: { text: string }) {
  const cut = text.lastIndexOf(" ");
  return (
    <>
      {text.slice(0, cut)} <span className="em-serif">{text.slice(cut + 1)}</span>
    </>
  );
}

/* ------------------------------------------------------------- pictures */

function Still({ src, sizes, className }: { src?: string; sizes: string; className?: string }) {
  return src ? <Image src={src} alt="" fill sizes={sizes} className={cn("object-cover", className)} /> : <span className="skeleton absolute inset-0" />;
}

/** Short-form: one of the films, as a phone shows it. */
function ShortFormArt({ art }: { art: ServiceArt }) {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="anim-float reel w-[46%] -rotate-[5deg]">
        <Still src={art.feed[0]} sizes="(max-width: 1024px) 40vw, 18vw" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(0,0,0,0.8)] to-transparent px-[8%] pb-[9%] pt-[30%]">
          <p className="mono flex items-center gap-2 text-[10px] text-[color:var(--ink)]">
            <span className="lamp !h-[6px] !w-[6px]" />
            Live
          </p>
        </div>
      </div>
      <div className="reel absolute right-[8%] top-[14%] w-[30%] rotate-[7deg] opacity-80">
        <Still src={art.feed[3]} sizes="(max-width: 1024px) 28vw, 12vw" />
      </div>
    </div>
  );
}

/** Long-form: a 16:9 player, running. */
function LongFormArt({ art }: { art: ServiceArt }) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="panel w-full overflow-hidden rounded-[14px]">
        <div className="relative aspect-video">
          <Still src={art.longForm} sizes="(max-width: 1024px) 90vw, 36vw" />
          <span className="absolute inset-0 bg-[rgba(0,0,0,0.25)]" />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[color:var(--ink)] text-[color:var(--stage)] shadow-[0_0_40px_rgba(242,239,233,0.35)]">
            <Play size={24} strokeWidth={2} className="ml-1" fill="currentColor" />
          </span>
        </div>
        <div className="flex items-center gap-4 px-5 py-4">
          <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-[color:var(--rule-strong)]">
            <span className="anim-play block h-full bg-[color:var(--ink)]" />
          </span>
          <span className="mono text-[10.5px]">16:9</span>
        </div>
      </div>
    </div>
  );
}

/** Paid: the right audience, in the sights. */
function PaidArt() {
  return (
    <div className="relative mx-auto flex aspect-square h-full max-h-full items-center justify-center">
      {[0, 1, 2].map((k) => (
        <span key={k} className="anim-ripple absolute inset-[6%] rounded-full border border-[color:var(--ink)]" style={{ animationDelay: k * 1.6 + "s" }} />
      ))}
      <span className="absolute inset-[22%] rounded-full border border-[color:var(--rule-strong)]" />
      <span className="absolute left-1/2 top-[8%] bottom-[8%] w-px -translate-x-1/2 bg-[color:var(--rule)]" />
      <span className="absolute top-1/2 left-[8%] right-[8%] h-px -translate-y-1/2 bg-[color:var(--rule)]" />
      <span className="relative flex h-[30%] w-[30%] items-center justify-center rounded-full bg-[color:var(--ink)] text-[color:var(--stage)] shadow-[0_0_48px_rgba(242,239,233,0.35)]">
        <Target className="h-1/2 w-1/2" strokeWidth={1.6} />
      </span>
    </div>
  );
}

/** Influencers: the people in the films, side by side. */
function InfluencerArt({ art }: { art: ServiceArt }) {
  const faces = [art.feed[1], art.feed[4], art.feed[7]].filter(Boolean);
  const seats = ["left-[4%] top-[16%] w-[46%]", "right-[4%] top-[6%] w-[40%]", "left-[30%] bottom-[4%] w-[42%]"];
  return (
    <div className="relative h-full">
      {faces.map((src, k) => (
        <div
          key={k}
          className={cn("anim-float absolute aspect-square overflow-hidden rounded-full shadow-[0_0_0_6px_var(--stage),0_0_0_7px_var(--rule-strong)]", seats[k])}
          style={{ animationDelay: k * -2.1 + "s" }}
        >
          <Still src={src} sizes="(max-width: 1024px) 40vw, 16vw" className="object-[50%_25%]" />
        </div>
      ))}
    </div>
  );
}

/** Clipping: the same work, everywhere at once. */
function ClippingArt({ art }: { art: ServiceArt }) {
  const rows = [art.wall.slice(0, 6), art.wall.slice(6, 12), art.wall.slice(12, 18)];
  return (
    <div className="marquee relative flex h-full flex-col justify-center gap-3 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)]">
      {rows.map((row, r) => (
        <div key={r} className="flex w-max">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="marquee-track flex shrink-0 gap-3 pr-3"
              style={{ ["--marquee-duration" as string]: 26 + r * 6 + "s", animationDirection: r % 2 ? "reverse" : "normal" } as CSSProperties}
            >
              {row.map((src, k) => (
                <div key={k} className="relative aspect-[9/16] w-[clamp(64px,7vw,96px)] shrink-0 overflow-hidden rounded-[8px] bg-[color:var(--stage-2)]">
                  <Still src={src} sizes="96px" />
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Email & SMS: a message on its way, another being written. */
function EmailArt() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="anim-float panel relative w-[62%] -rotate-[4deg] rounded-[14px] p-6">
        <Mail className="h-9 w-9 text-[color:var(--ink)]" strokeWidth={1.4} />
        <div className="mt-6 flex flex-col gap-2.5">
          <span className="h-2 w-4/5 rounded-full bg-[color:var(--rule-strong)]" />
          <span className="h-2 w-3/5 rounded-full bg-[color:var(--rule-strong)]" />
          <span className="h-2 w-2/3 rounded-full bg-[color:var(--rule)]" />
        </div>
      </div>
      <div className="anim-float absolute bottom-[12%] right-[8%] flex items-center gap-3 rounded-[18px] rounded-br-[4px] bg-[color:var(--ink)] px-5 py-4 text-[color:var(--stage)] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)]" style={{ animationDelay: "-3s" }}>
        <MessageSquare className="h-5 w-5" strokeWidth={1.8} />
        <span className="flex gap-1.5">
          {[0, 1, 2].map((k) => (
            <span key={k} className="anim-typing h-1.5 w-1.5 rounded-full bg-current" style={{ animationDelay: k * 0.16 + "s" }} />
          ))}
        </span>
      </div>
    </div>
  );
}

function Art({ s, art }: { s: BriefService; art: ServiceArt }) {
  switch (s.key) {
    case "short-form":
      return <ShortFormArt art={art} />;
    case "long-form":
      return <LongFormArt art={art} />;
    case "paid":
      return <PaidArt />;
    case "influencer":
      return <InfluencerArt art={art} />;
    case "clipping":
      return <ClippingArt art={art} />;
    default:
      return <EmailArt />;
  }
}

/* ------------------------------------------------------------- the list */

function Service({ s, i, art }: { s: BriefService; i: number; art: ServiceArt }) {
  const n = String(i + 1).padStart(2, "0");
  const flip = i % 2 === 1;
  let title: ReactNode = s.title;
  if (s.href) {
    title = (
      <CutLink href={s.href} data-track={"services-" + s.key} className="group/t underline-offset-[0.12em] hover:underline decoration-1">
        {s.title}
        <span aria-hidden="true" className="ml-[0.2em] inline-block align-top text-[0.42em] transition-transform duration-500 group-hover/t:-translate-y-1 group-hover/t:translate-x-1">
          &#8599;
        </span>
      </CutLink>
    );
  }
  return (
    <li id={s.key} data-track-section={"service-" + s.key} className="grid scroll-mt-24 grid-cols-1 items-center gap-10 border-b border-[color:var(--rule)] py-16 md:py-24 lg:grid-cols-12 lg:gap-14">
      <div className={cn("lg:col-span-7", flip && "lg:order-last")}>
        <Reveal as="p" className="mono flex items-center gap-3">
          <span className="tc">{n}</span>
          <span aria-hidden="true" className="h-px w-8 bg-[color:var(--rule-strong)]" />
          <span className="tabular">{String(BRIEF_SERVICES.length).padStart(2, "0")}</span>
        </Reveal>
        <Reveal kind={KINDS[i]} as="h2" className="display mt-5 pb-[0.06em] text-[clamp(46px,6.6vw,120px)]">
          {title}
        </Reveal>
        <Reveal as="p" delay={0.08} className="mt-7 max-w-[50ch] text-[18px] leading-[1.6] text-[color:var(--ink-soft)] md:text-[21px] [text-wrap:pretty]">
          {s.body}
        </Reveal>
      </div>
      <div className="lg:col-span-5" aria-hidden="true">
        <Reveal kind="zoom" delay={0.1} className="mx-auto aspect-[5/4] w-full max-w-[520px]">
          <Art s={s} art={art} />
        </Reveal>
      </div>
    </li>
  );
}

/** The brief's six services, each beside a picture of what it makes. */
export function BriefServices({ art }: { art: ServiceArt }) {
  return (
    <section data-track-section="services-list" aria-label={SERVICES_INTRO.title} className="mx-auto max-w-[1600px] px-5 md:px-10">
      <ol className="border-t border-[color:var(--rule)]">
        {BRIEF_SERVICES.map((s, i) => (
          <Service key={s.key} s={s} i={i} art={art} />
        ))}
      </ol>
      <Reveal as="p" kind="rise" className="max-w-[30ch] py-20 text-[clamp(28px,3.2vw,52px)] leading-[1.2] text-[color:var(--ink)] [text-wrap:balance] md:py-28">
        {SERVICES_INTRO.closing}
      </Reveal>
    </section>
  );
}

/** "Who We Work With": the brief's six kinds of client. */
export function WhoWeWorkWith() {
  return (
    <section data-track-section="services-clients" className="mx-auto max-w-[1600px] px-5 pb-24 md:px-10 md:pb-36">
      <div className="border-t border-[color:var(--rule)] pt-20 md:pt-28">
        <Reveal as="p" className="mono">
          {CLIENTS_INTRO.label}
        </Reveal>
        <Reveal kind="mask" as="h2" className="display mt-6 pb-[0.06em] text-[clamp(48px,8vw,148px)]">
          <SerifLast text={CLIENTS_INTRO.title} />
        </Reveal>
        <Reveal as="p" delay={0.08} className="lede mt-8">
          {CLIENTS_INTRO.subtitle}
        </Reveal>
      </div>
      <ul className="mt-14 grid gap-px overflow-hidden rounded-[var(--r-reel)] bg-[color:var(--rule)] md:mt-20 md:grid-cols-2 xl:grid-cols-3">
        {CLIENT_TYPES.map((c, k) => (
          <Reveal
            key={c.title}
            as="li"
            delay={0.06 * (k % 3)}
            className="group flex min-h-[260px] flex-col justify-between gap-10 bg-[color:var(--stage)] p-8 transition-colors duration-500 hover:bg-[color:var(--stage-2)] md:p-10"
          >
            <span className="tc text-[12px] text-[color:var(--ink-mid)] transition-colors duration-500 group-hover:text-[color:var(--ink)]">0{k + 1}</span>
            <div>
              <h3 className="face text-[clamp(28px,2.4vw,40px)] text-[color:var(--ink)] [text-wrap:balance]">{c.title}</h3>
              <p className="mt-4 text-[16px] leading-[1.6] text-[color:var(--ink-soft)]">{c.body}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
