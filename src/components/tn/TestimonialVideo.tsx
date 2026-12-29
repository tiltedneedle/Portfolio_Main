"use client";

import type { ReactNode } from "react";
import { PlayMark } from "@/components/tn/PlayMark";
import { usePlay } from "@/components/tn/Screening";
import type { Film } from "@/lib/clip";

/** A client on video: their still, and the player with its own controls and captions. */
export function TestimonialVideo({ film, children }: { film: Film; children: ReactNode }) {
  const play = usePlay();
  return (
    <button type="button" aria-label={"Play: " + film.title} data-track="words-play" onClick={() => play(film)} className="reel group block w-full">
      {children}
      <PlayMark className="absolute bottom-4 left-4" />
    </button>
  );
}
