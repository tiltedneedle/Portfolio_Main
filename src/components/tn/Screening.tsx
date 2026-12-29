"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useIsPresent } from "framer-motion";
import { CutLink } from "@/components/room/CutLink";
import type { Film } from "@/lib/clip";
import { embedUrl } from "@/lib/embed";
import imageLoader from "@/lib/image-loader.mjs";
import { trackEvent } from "@/lib/track/client";
import { useFocusTrap } from "@/lib/use-focus-trap";

const Show = createContext<(films: Film[], at: number) => void>(() => {});
const Bill = createContext<Film[]>([]);

/**
 * Films that stand together, in a row or on a page: the player goes from one
 * to the next. Inside another it gives way to that one's.
 */
export function Together({ films, children }: { films: Film[]; children: ReactNode }) {
  const wider = useContext(Bill);
  return <Bill value={wider.length ? wider : films}>{children}</Bill>;
}

/** Opens the player on a film, with the others it stands with (or the ones given) before and after it. */
export function usePlay() {
  const show = useContext(Show);
  const bill = useContext(Bill);
  return useCallback(
    (film: Film, among: Film[] = bill) => {
      const at = among.findIndex((f) => f.id === film.id);
      show(at < 0 ? [film] : among, Math.max(0, at));
    },
    [show, bill]
  );
}

/**
 * The site's one player, and what every still on the page opens (usePlay).
 * Nothing of it, and nothing from YouTube, loads until then.
 */
export function Screening({ children }: { children: ReactNode }) {
  const [on, setOn] = useState<{ films: Film[]; at: number } | null>(null);
  const [used, setUsed] = useState(false);
  const show = useCallback((films: Film[], at: number) => {
    setOn({ films, at });
    setUsed(true);
    trackEvent("film-play");
  }, []);
  const step = useCallback((by: number) => {
    setOn((o) => o && { ...o, at: (o.at + by + o.films.length) % o.films.length });
    trackEvent("film-play");
  }, []);
  const close = useCallback(() => setOn(null), []);

  // Another page, by Back or by the link to the film's story, ends the film.
  const pathname = usePathname();
  const [page, setPage] = useState(pathname);
  if (page !== pathname) {
    setPage(pathname);
    setOn(null);
  }

  return (
    <Show value={show}>
      {children}
      {used && createPortal(<AnimatePresence>{on && <Room key="room" {...on} here={pathname} onStep={step} onClose={close} />}</AnimatePresence>, document.body)}
    </Show>
  );
}

/** Chrome's own idea of "close this", which on Android is the back gesture. */
type Watcher = { onclose: (() => void) | null; destroy: () => void };

/**
 * A film in the dark, with the light of it on the walls: whose it is and what
 * it is called on one side, the next one on the other, and under the film on
 * a phone (globals.css, "the screening room"). The arrows go through the
 * films; Escape, Back on Android and a press on the dark close it. It is drawn
 * at the end of the page, not where its button is, which can be on a light
 * band or in a frame that leans.
 */
function Room({ films, at, here, onStep, onClose }: { films: Film[]; at: number; here: string; onStep: (by: number) => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const open = useIsPresent();
  const many = films.length > 1;
  const film = films[at];
  const next = films[(at + 1) % films.length];
  const story = film.story && "/film/" + film.story;
  const client = film.client ?? "Tilted Needle";
  useFocusTrap(open, box);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (!many || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open, many, onStep, onClose]);

  useEffect(() => {
    if (!open) return;
    // the page's scroll lock lays the page out again: after the first paint
    const stop = afterPaint(() => (document.body.style.overflow = "hidden"));
    let watcher: Watcher | undefined;
    try {
      const Closes = (window as { CloseWatcher?: new () => Watcher }).CloseWatcher;
      watcher = Closes && new Closes();
      if (watcher) watcher.onclose = onClose;
    } catch {
      // it allows only so many without a press
    }
    return () => {
      stop();
      watcher?.destroy();
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="room" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {film.still && <span key={film.id} aria-hidden="true" className="room-light" style={{ backgroundImage: `url(${small(film.still)})` }} />}
      <div ref={box} role="dialog" aria-modal="true" aria-label={film.title || client} tabIndex={-1} data-wide={film.wide || undefined} className="room-in">
        <div className="room-bar">
          <p className="mono flex items-center gap-2.5 text-[color:var(--ink)]">
            <span className="lamp" aria-hidden="true" />
            Playing
            {many && (
              <span className="text-[color:var(--ink-mid)]">
                <span aria-hidden="true">
                  {at + 1} / {films.length}
                </span>
                <span className="sr-only">
                  film {at + 1} of {films.length}
                </span>
              </span>
            )}
          </p>
          <button type="button" onClick={onClose} data-track="player-close" className="pill pill-outline h-11 px-5">
            Close
          </button>
        </div>

        <div className="room-film">
          <Well key={film.id} film={film} playing={open} />
        </div>

        <div className="room-words">
          <div aria-live="polite">
            <p className="mono">{client}</p>
            <p className="room-title">{film.title || "A film for " + client}</p>
            {film.out && <p className="mono room-out">{film.out}</p>}
          </div>
          {story && story !== here && (
            <CutLink href={story} label={client} onClick={onClose} data-track="player-story" className="room-story">
              Read the story
              <span className="sr-only">: {client}</span>
              <span aria-hidden="true">&rarr;</span>
            </CutLink>
          )}
        </div>

        {many && (
          <div className="room-side">
            <button type="button" onClick={() => onStep(1)} aria-hidden="true" tabIndex={-1} data-track="player-up-next" className="room-next group">
              <span className="mono">Next</span>
              {next.still && (
                <span className={next.wide ? "still !aspect-video" : "reel"}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={small(next.still)} alt="" className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
                </span>
              )}
              <span className="line-clamp-3 text-[15px] font-medium leading-[1.3] text-[color:var(--ink-soft)] transition-colors group-hover:text-[color:var(--ink)]">{next.title || next.client}</span>
            </button>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => onStep(-1)} aria-label="Previous film" data-track="player-back" className="pill pill-outline h-12 w-12">
                <span aria-hidden="true">&larr;</span>
              </button>
              <button type="button" onClick={() => onStep(1)} aria-label="Next film" data-track="player-next" className="pill pill-outline h-12 w-12">
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </m.div>
  );
}

/**
 * The screen. What is around it paints first and the film's own player comes
 * after: built with the press, YouTube's frame held the first paint for a
 * third of a second on a slow phone. Until it comes there is the still.
 */
function Well({ film, playing }: { film: Film; playing: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => afterPaint(() => setReady(true)), []);
  return (
    <div className="well room-well" style={film.still ? { backgroundImage: `url(${small(film.still)})` } : undefined}>
      {ready && playing && (
        <iframe src={embedUrl(film.id)} title={film.title || "Film"} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}

/** A small copy of a still: for the light, and to stand in for the film. */
const small = (src: string) => imageLoader({ src, width: 384 });

function afterPaint(fn: () => void) {
  let later = 0;
  const raf = requestAnimationFrame(() => {
    later = window.setTimeout(fn, 0);
  });
  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(later);
  };
}
