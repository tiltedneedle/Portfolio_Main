"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { embedUrl } from "@/lib/embed";

/**
 * A lightbox for a published cut. The film plays in a 9:16 well from
 * YouTube's privacy-enhanced host; nothing loads until it opens. Escape and
 * the backdrop close it; focus is trapped while it is up.
 */
export function EmbedModal({
  videoId,
  title,
  open,
  onClose,
}: {
  videoId: string | null;
  title: string;
  open: boolean;
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [player, setPlayer] = useState(false);
  useFocusTrap(open && !!videoId, box, videoId ?? undefined);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", key);
    // The dialog paints first; the player and the page's scroll lock come a
    // frame later. Done with the tap, building YouTube's frame and laying
    // the page out again held the dialog's first paint for a third of a
    // second on a slow phone.
    let later = 0;
    const raf = requestAnimationFrame(() => {
      later = window.setTimeout(() => {
        setPlayer(true);
        document.body.style.overflow = "hidden";
      }, 0);
    });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(later);
      setPlayer(false);
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && videoId && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
          onClick={onClose}
        >
          <div
            ref={box}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            // As wide as fits the screen's height too: a 9:16 well at 420px is
            // 747px tall, and on a 768px laptop the dialog ran off the top,
            // Close and all. 8.5rem is the header, the title and the padding.
            className="relative flex w-full max-w-[min(420px,calc((100svh_-_8.5rem)_*_0.5625))] flex-col"
          >
            <div className="mb-3 flex items-center justify-between mono text-[color:var(--ink)]">
              <span className="flex items-center gap-2">
                <span className="lamp" aria-hidden="true" />
                Playing
              </span>
              <button type="button" onClick={onClose} className="pill pill-outline h-11 px-5" data-cursor="Cut">
                Close
              </button>
            </div>
            <div className="well w-full border border-[color:var(--rule)]">
              {player && (
                <iframe
                  src={embedUrl(videoId)}
                  title={title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              )}
            </div>
            <p className="mono mt-3 text-[color:var(--ink-mid)]">{title}</p>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
