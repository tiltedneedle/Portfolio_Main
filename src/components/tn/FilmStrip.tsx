"use client";

import { useEffect, useMemo, useRef } from "react";
import { Together } from "@/components/tn/Screening";
import { ShotCard } from "@/components/tn/ShotCard";
import { bill, filmOfShot, ratioOf, type Shot } from "@/lib/clip";
import { cn } from "@/lib/utils";

/**
 * Frames from the films, wide and upright, side by side at one height and on
 * past the edge of the screen (globals.css, "the strip").
 *
 * It is an ordinary scroller: swipe it, or tab along it. Until somebody does,
 * it also runs on as the page is scrolled, from its first frame, so the films
 * go by as the reader does and nothing moves while they are still. Whoever takes hold of it keeps
 * it: the moment it is not where this left it, this lets go.
 */
export function FilmStrip({
  shots,
  label,
  track,
  drift = 0.62,
  eager,
  className,
}: {
  shots: Shot[];
  label: string;
  track: string;
  /** How much of the strip goes by on its own, 0 to 1. */
  drift?: number;
  /** For a strip in the first screen. */
  eager?: boolean;
  className?: string;
}) {
  const row = useRef<HTMLUListElement>(null);
  const films = useMemo(() => bill(shots.map(filmOfShot)), [shots]);

  useEffect(() => {
    const el = row.current;
    if (!el || !drift || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let put = el.scrollLeft;
    let near = false;
    let raf = 0;
    const move = () => {
      raf = 0;
      if (Math.abs(el.scrollLeft - put) > 2) return end();
      const box = el.getBoundingClientRect();
      const tall = window.innerHeight;
      // 0 as the strip comes up over the foot of the screen, or where it stands
      // when it is in the first one already; 1 as it goes off the top
      const rest = Math.min(tall, box.top + window.scrollY);
      const seen = (rest - box.top) / (rest + box.height);
      const wait = rest < tall ? 0.06 : 0.22;
      const along = Math.min(1, Math.max(0, (seen - wait) / (0.96 - wait)));
      el.scrollLeft = along * drift * (el.scrollWidth - el.clientWidth);
      put = el.scrollLeft;
    };
    const ask = () => {
      if (near && !raf) raf = requestAnimationFrame(move);
    };
    const resized = () => {
      put = el.scrollLeft;
      ask();
    };
    const io = new IntersectionObserver((entries) => {
      near = entries[entries.length - 1].isIntersecting;
      ask();
    });
    const end = () => {
      io.disconnect();
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", resized);
      if (raf) cancelAnimationFrame(raf);
    };
    io.observe(el);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", resized);
    return end;
  }, [drift]);

  return (
    <Together films={films}>
      <ul ref={row} aria-label={label} tabIndex={films.length ? undefined : 0} className={cn("strip", className)}>
        {shots.map((s, i) => (
          <li key={s.src} style={{ ["--ratio" as string]: ratioOf(s) }}>
            <ShotCard shot={s} sizes={s.ratio ? "(max-width: 640px) 48vw, (max-width: 1100px) 80vw, 60vw" : "(max-width: 640px) 28vw, (max-width: 1100px) 32vw, 24vw"} track={track} eager={eager && i < 2} />
          </li>
        ))}
      </ul>
    </Together>
  );
}
