"use client";

import type { ReactNode } from "react";
import { PlayMark } from "@/components/tn/PlayMark";
import { usePlay } from "@/components/tn/Screening";
import type { Film } from "@/lib/clip";

/** A client on film: their still, how long it runs, and the player with its own controls and captions. */
export function TestimonialVideo({ film, runs, children }: { film: Film; runs?: string; children: ReactNode }) {
  const play = usePlay();
  return (
    <button type="button" aria-label={"Play: " + film.title} data-track="words-play" onClick={() => play(film)} className="reel group block w-full">
      {children}
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.5)] via-transparent to-transparent" />
      <PlayMark className="absolute bottom-4 left-4" />
      {runs && <span className="tc absolute bottom-6 right-5 text-[13px] text-[#f2efe9]">{runs}</span>}
    </button>
  );
}
