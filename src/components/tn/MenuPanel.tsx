"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { CutLink } from "@/components/room/CutLink";
import { HeroDust } from "@/components/room/HeroDust";
import { StudioClocks } from "@/components/room/Readouts";
import { Mark } from "@/components/tn/Mark";
import { CallReel, ResultsReel, ServicesReel, StoryReel, WorkReel, type FeedItem } from "@/components/tn/home/Reels";
import { HERO } from "@/lib/home-copy";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { EMAIL, MORE, pages, PLACES, SOCIALS, type PageKey } from "@/lib/tn";

const EASE = [0.16, 1, 0.3, 1] as const;
const CURTAIN = [0.76, 0, 0.24, 1] as const;

function Preview({ door, feed }: { door: PageKey; feed: FeedItem[] }) {
  if (door === "results") return <ResultsReel />;
  if (door === "about") return <StoryReel />;
  if (door === "services") return <ServicesReel />;
  if (door === "work") return <WorkReel items={feed} />;
  return <CallReel />;
}

/**
 * The menu: the whole screen, the room's dark drawn down over the page like
 * a screen. The main pages set huge and numbered, the one you are on lit by
 * the lamp; pointing at one (or tabbing to it) shows its reel beside the
 * list, so you see where a door leads before you open it. Underneath, the
 * pages one step further in, how to reach the studio, the two studios'
 * clocks and the socials.
 *
 * A dialog: focus is held inside while it is open, Escape or Close shuts
 * it, and the page behind does not scroll.
 */
export function MenuPanel({ open, onClose, here, feed, results }: { open: boolean; onClose: () => void; here: PageKey | null; feed: FeedItem[]; results?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [peek, setPeek] = useState<PageKey | null>(null);
  useFocusTrap(open, panel);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = before;
    };
  }, [open, onClose]);

  const doors = pages(results);
  const shown: PageKey = peek ?? here ?? "work";
  const shownDoor = doors.find((d) => d.key === shown) ?? doors[0];
  const ticker = [HERO.eyebrow, PLACES].join("   ·   ") + "   ·   ";

  return (
    <AnimatePresence onExitComplete={() => setPeek(null)}>
      {open && (
        <m.div
          ref={panel}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          tabIndex={-1}
          className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-[color:var(--stage)] outline-none"
          initial={reduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
          animate={reduced ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
          exit={reduced ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" }}
          transition={{ duration: 0.72, ease: CURTAIN }}
        >
          <div className="relative flex min-h-full flex-col">
            <HeroDust />

            {/* the bar's twin: Close sits where Menu was */}
            <div className="relative mx-auto flex h-16 w-full max-w-[1600px] shrink-0 items-center justify-between px-5 md:h-[76px] md:px-8">
              <CutLink href="/" aria-label="Tilted Needle, home" className="flex items-center gap-2.5 text-[color:var(--ink)]" data-track="menu-logo">
                <Mark className="h-7 md:h-8" />
                <span className="face text-[20px] tracking-[0.05em] md:text-[22px]">Tilted Needle</span>
              </CutLink>
              <button
                type="button"
                onClick={onClose}
                data-track="menu-close"
                className="-mr-2 flex items-center gap-2 rounded-full px-3 py-2.5 font-[family-name:var(--font-mono)] text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[color:var(--ink)] transition-colors hover:bg-[color:var(--stage-3)]"
              >
                Close
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <div className="relative mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 items-center gap-10 px-5 pb-10 pt-4 md:px-8 lg:grid-cols-12 lg:gap-12 lg:pt-6">
              <nav aria-label="Pages" className="lg:col-span-8">
                <ol
                  className="border-t border-[color:var(--rule)]"
                  onPointerLeave={() => setPeek(null)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPeek(null);
                  }}
                >
                  {doors.map((d, i) => {
                    const on = here === d.key;
                    const dim = peek != null && peek !== d.key;
                    return (
                      <m.li
                        key={d.key}
                        className="border-b border-[color:var(--rule)]"
                        initial={reduced ? false : { opacity: 0, y: 36 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.28 + i * 0.07, ease: EASE }}
                      >
                        <CutLink
                          href={d.href}
                          aria-current={on ? "page" : undefined}
                          data-track={"menu-" + d.key}
                          onPointerEnter={() => setPeek(d.key)}
                          onFocus={() => setPeek(d.key)}
                          className="group grid grid-cols-[2.2rem_1fr_auto] items-center gap-3 py-3 md:grid-cols-[3rem_1fr_auto] md:gap-5 md:py-4"
                        >
                          <span className="mono self-start pt-[0.6em] text-[11px] md:text-[12px]">0{i + 1}</span>
                          <span
                            className="menu-link text-[clamp(44px,5.6vw,100px)] transition-[transform,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3 group-focus-visible:translate-x-3 [@media(max-height:820px)]:text-[clamp(40px,4.7vw,80px)]"
                            style={{ color: dim ? "var(--ink-faint)" : undefined }}
                          >
                            {d.label}
                          </span>
                          <span className="flex flex-col items-end gap-1.5 text-right">
                            {on && (
                              <span className="mono flex items-center gap-2 whitespace-nowrap text-[11px] text-[color:var(--ink)]">
                                <span className="lamp-on" aria-hidden="true" />
                                You are here
                              </span>
                            )}
                            <span className="mono text-[11px] max-md:hidden">{d.note}</span>
                            <span aria-hidden="true" className="face text-[28px] text-[color:var(--ink-mid)] transition-[transform,color] duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[color:var(--ink)] md:hidden">
                              &#8599;
                            </span>
                          </span>
                        </CutLink>
                      </m.li>
                    );
                  })}
                </ol>
              </nav>

              {/* where the pointed-at door leads */}
              <div className="hidden flex-col items-center justify-center lg:col-span-4 lg:flex" aria-hidden="true">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={shown}
                    className="w-[clamp(190px,16vw,272px)] [@media(max-height:820px)]:w-[clamp(170px,13vw,220px)]"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 28, rotate: -6, scale: 0.94 }}
                    animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, rotate: 3, scale: 1 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -18, rotate: 8, scale: 0.96 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <div className="aspect-[9/16]">
                      <Preview door={shown} feed={feed} />
                    </div>
                  </m.div>
                </AnimatePresence>
                <p className="mono mt-10 text-center">
                  {shownDoor.label} &middot; {shownDoor.note}
                </p>
              </div>
            </div>

            {/* one step further in, and how to reach the studio */}
            <m.div
              className="relative mx-auto grid w-full max-w-[1600px] grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-x-5 gap-y-8 border-t border-[color:var(--rule)] px-5 py-8 md:grid-cols-4 md:gap-x-8 md:px-8"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.55 }}
            >
              <div>
                <p className="mono mb-3">More</p>
                <ul className="flex flex-col gap-2 pointer-coarse:gap-5">
                  {MORE.map((l) => (
                    <li key={l.key}>
                      <CutLink href={l.href} data-track={"menu-" + l.key} className="underline-draw text-[16px] text-[color:var(--ink)]">
                        {l.label}
                      </CutLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mono mb-3">Contact</p>
                <a href={"mailto:" + EMAIL} data-track="menu-email" className="underline-draw text-[16px] text-[color:var(--ink)]">
                  {EMAIL}
                </a>
                <p className="mt-2 text-[14px] text-[color:var(--ink-mid)]">{PLACES}</p>
              </div>
              <div>
                <p className="mono mb-3">The studios now</p>
                <StudioClocks className="text-[12px]" />
              </div>
              <div>
                <p className="mono mb-3">Follow</p>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 pointer-coarse:gap-y-5">
                  {SOCIALS.map((s) => (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-track={"menu-social-" + s.label.toLowerCase()}
                        className="underline-draw text-[16px] text-[color:var(--ink)]"
                      >
                        {s.label} <span aria-hidden="true">&#8599;</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </m.div>

            <div className="marquee relative overflow-hidden border-t border-[color:var(--rule)] py-3" aria-hidden="true">
              <div className="flex w-max">
                {[0, 1, 2].map((k) => (
                  <span key={k} className="marquee-track mono whitespace-pre text-[12px]" style={{ ["--marquee-duration" as string]: "30s" }}>
                    {ticker}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
