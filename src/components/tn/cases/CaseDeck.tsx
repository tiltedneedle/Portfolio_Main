"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import type { FilmCardData } from "@/lib/tn-data";
import { trackEvent } from "@/lib/track/client";
import { cn } from "@/lib/utils";

const pad2 = (n: number) => (n < 10 ? "0" + n : String(n));

// Where the cards lie, front to back, as fractions of the card's width.
const SEATS = [
  { x: 0, y: 0, rotate: -2, scale: 1 },
  { x: 0.07, y: 0.03, rotate: 5, scale: 0.97 },
  { x: -0.06, y: 0.06, rotate: -7, scale: 0.94 },
];
const BACK = { x: 0, y: 0.08, rotate: 0, scale: 0.9 };

// The deck's round arrows: a ring and an ink arrow, filled with ink when pointed at.
const ROUND =
  "grid h-14 w-14 place-items-center rounded-full text-[20px] text-[color:var(--ink)] shadow-[inset_0_0_0_1px_var(--rule-strong)] transition-[background-color,color,box-shadow] duration-300 hover:bg-[color:var(--ink)] hover:text-[color:var(--stage)] hover:shadow-[inset_0_0_0_1px_var(--ink),0_0_24px_-6px_rgba(242,239,233,0.35)]";

type Fling = { slug: string; dir: 1 | -1; back: boolean } | null;

/**
 * The eight results as a deck on the table, the home page's dealt deck made
 * big enough to handle. Throw the top card either way (or use the arrows, or
 * the arrow keys) and the next result comes up; the account of the one on
 * top sits beside it. Under reduced motion the cards change places without
 * flying.
 */
export function CaseDeck({ films, head }: { films: FilmCardData[]; head: ReactNode }) {
  const n = films.length;
  const [top, setTop] = useState(0);
  const [fling, setFling] = useState<Fling>(null);
  const [w, setW] = useState(400);
  const deck = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = deck.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.offsetWidth || 400));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const next = useCallback(
    (dir: 1 | -1 = -1) => {
      setFling({ slug: films[top].slug, dir, back: false });
      setTop((top + 1) % n);
    },
    [films, n, top]
  );
  const prev = useCallback(() => {
    const t = (top - 1 + n) % n;
    setFling({ slug: films[t].slug, dir: -1, back: true });
    setTop(t);
  }, [films, n, top]);

  const cur = films[top];
  const h = w * 1.25;

  return (
    <section data-track-section="case-deck" className="mx-auto grid max-w-[1600px] overflow-x-clip grid-cols-1 items-center gap-x-16 gap-y-12 px-5 pb-20 pt-28 md:px-10 md:pb-28 md:pt-36 lg:grid-cols-12">
      <div className="lg:col-span-6 xl:col-span-6">
        {head}

        <div className="mt-10 border-t border-[color:var(--rule)] pt-8 max-lg:hidden">
          <CaseText film={cur} n={n} />
        </div>
      </div>

      <div className="lg:col-span-6">
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Case studies"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              next(1);
              trackEvent("case-deck-key");
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              prev();
              trackEvent("case-deck-key");
            }
          }}
          className="relative mx-auto w-[min(420px,78vw)] rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-[18px] focus-visible:outline-[color:var(--ink)]"
        >
          <div ref={deck} className="relative aspect-[4/5]">
            {films.map((f, idx) => {
              const rank = (idx - top + n) % n;
              const seat = SEATS[rank] ?? BACK;
              const flying = !reduced && fling?.slug === f.slug;
              const isTop = rank === 0;
              let animate;
              let transition;
              if (flying && fling && !fling.back) {
                animate = {
                  x: [null, fling.dir * w * 1.25, BACK.x * w],
                  y: [null, -0.04 * h, BACK.y * h],
                  rotate: [null, fling.dir * 22, BACK.rotate],
                  scale: [null, 1, BACK.scale],
                  opacity: [1, 1, 0],
                  zIndex: [60, 60, 0],
                };
                transition = { duration: 0.95, times: [0, 0.42, 1], ease: [0.3, 0.7, 0.2, 1] as const };
              } else if (flying && fling) {
                animate = {
                  x: [BACK.x * w, -1.25 * w, 0],
                  y: [BACK.y * h, -0.04 * h, 0],
                  rotate: [BACK.rotate, -22, SEATS[0].rotate],
                  scale: [BACK.scale, 1, 1],
                  opacity: [0, 1, 1],
                  zIndex: [60, 60, 60],
                };
                transition = { duration: 0.95, times: [0, 0.5, 1], ease: [0.3, 0.7, 0.2, 1] as const };
              } else {
                animate = {
                  x: seat.x * w,
                  y: seat.y * h,
                  rotate: seat.rotate,
                  scale: seat.scale,
                  opacity: rank < SEATS.length ? 1 : 0,
                  zIndex: 50 - rank * 10,
                };
                transition = reduced ? { duration: 0.25 } : { type: "spring" as const, stiffness: 240, damping: 26 };
              }
              return (
                <m.div
                  key={f.slug}
                  initial={false}
                  animate={animate}
                  transition={transition}
                  onAnimationComplete={() => {
                    if (flying) setFling(null);
                  }}
                  drag={isTop && !reduced ? "x" : false}
                  dragSnapToOrigin
                  dragElastic={0.7}
                  onDragEnd={(_, info) => {
                    if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 600) {
                      next(info.offset.x > 0 ? 1 : -1);
                      trackEvent("case-deck-drag");
                    }
                  }}
                  aria-hidden={!isTop}
                  className={cn("absolute inset-0 touch-pan-y select-none", isTop && !reduced && "cursor-grab active:cursor-grabbing")}
                  style={{ pointerEvents: isTop ? "auto" : "none" }}
                >
                  <Card film={f} tone={idx % 2 === 0 ? 0 : 1} />
                </m.div>
              );
            })}
          </div>

          <div className="relative z-[70] mt-12 flex items-center justify-between">
            <button type="button" onClick={prev} data-track="case-deck-prev" aria-label="Previous case study" className={ROUND}>
              &larr;
            </button>
            <p className="mono tabular text-[color:var(--ink-mid)]" aria-hidden="true">
              {pad2(top + 1)} / {pad2(n)}
            </p>
            <button type="button" onClick={() => next(1)} data-track="case-deck-next" aria-label="Next case study" className={ROUND}>
              &rarr;
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            Case study {top + 1} of {n}: {cur.client}, {cur.figure} {cur.rest}.
          </p>
        </div>
      </div>

      {/* On a phone the account follows the deck. */}
      <div className="border-t border-[color:var(--rule)] pt-8 lg:hidden">
        <CaseText film={cur} n={n} />
      </div>
    </section>
  );
}

function CaseText({ film, n }: { film: FilmCardData; n: number }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div key={film.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
        <p className="mono">
          Case {pad2(film.index)} of {pad2(n)} &middot; {film.year}
        </p>
        <h2 className="display mt-4 text-[clamp(40px,5.2vw,80px)]">{film.client}</h2>
        <p className="mono mt-3 text-[color:var(--ink-mid)]">{film.title}</p>
        <dl className="mt-6 flex gap-10">
          {film.metrics.map((mt) => (
            <div key={mt.label}>
              <dt className="mono text-[color:var(--ink-mid)]">{mt.label}</dt>
              <dd className="face tabular mt-1 text-[clamp(28px,2.6vw,42px)] leading-none text-[color:var(--ink)]">{mt.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-[52ch] text-[16px] leading-relaxed text-[color:var(--ink-soft)] md:text-[17px]">{film.summary}</p>
        <CutLink href={"/film/" + film.slug} label={film.client} data-track={"case-open-" + film.slug} className="pill pill-solid mt-8 inline-flex px-6 py-3.5">
          See the film &rarr;
        </CutLink>
      </m.div>
    </AnimatePresence>
  );
}

/* Cards alternate the room's two surfaces, as the home page's reels do: a
   raised panel edged with a hairline, then one lit warm white. */
function Card({ film, tone }: { film: FilmCardData; tone: 0 | 1 }) {
  const lit = tone === 1;
  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[24px] p-3 [container-type:inline-size]",
        lit
          ? "bg-[color:var(--ink)] text-[color:var(--stage)] shadow-[0_28px_50px_-26px_rgba(0,0,0,0.9),0_0_70px_-30px_rgba(242,239,233,0.3)]"
          : "bg-[color:var(--stage-2)] text-[color:var(--ink)] shadow-[0_0_0_1px_rgba(242,239,233,0.14),0_28px_50px_-26px_rgba(0,0,0,0.9),0_0_60px_-30px_rgba(242,239,233,0.16)]"
      )}
    >
      <div className="relative h-[56%] shrink-0 overflow-hidden rounded-[16px] bg-[color:var(--stage-3)]">
        {film.poster && <Image src={film.poster} alt="" fill draggable={false} sizes="420px" className="object-cover" />}
        <span className="tag absolute left-3 top-3">{film.year}</span>
      </div>
      <div className="flex flex-1 flex-col justify-end px-2 pb-1 pt-3">
        <p className="face text-[19cqw] leading-[0.86]">{film.figure}</p>
        <p className={cn("mt-[2.5cqw] text-[4.6cqw] font-medium leading-snug", lit ? "text-[color:var(--stage)]/80" : "text-[color:var(--ink-soft)]")}>{film.rest}</p>
        <p
          className={cn(
            "mt-[3cqw] font-[family-name:var(--font-mono)] text-[3.1cqw] font-medium uppercase tracking-[0.08em]",
            lit ? "text-[color:var(--stage)]/65" : "text-[color:var(--ink-mid)]"
          )}
        >
          {film.client}
        </p>
      </div>
    </div>
  );
}
