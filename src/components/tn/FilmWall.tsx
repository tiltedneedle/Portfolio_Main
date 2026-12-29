"use client";

import { useRef } from "react";
import Image from "next/image";
import { m, useScroll, useTransform } from "framer-motion";
import { useReduced } from "@/lib/use-reduced";
import { cn } from "@/lib/utils";

/**
 * The published work in two rows, edge to edge, each row drawn along by the
 * page as it is scrolled, one to the left and one to the right. It is still
 * whenever the reader is. Decoration: the library on /work is the same films
 * to look through.
 */
export function FilmWall({ stills, className }: { stills: string[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const on = useTransform(scrollYProgress, [0, 1], ["0%", "-24%"]);
  const back = useTransform(scrollYProgress, [0, 1], ["-24%", "0%"]);
  const half = Math.ceil(stills.length / 2);
  return (
    <div ref={ref} aria-hidden="true" className={cn("film-wall", className)}>
      {[stills.slice(0, half), stills.slice(half)].map((row, r) => (
        <m.div key={r} className="film-wall-row" style={{ x: reduced ? "-6%" : r ? back : on }}>
          {row.map((src) => (
            <span key={src}>
              <Image src={src} alt="" fill sizes="(max-width: 640px) 28vw, (max-width: 768px) 30vw, 15vw" className="object-cover" />
            </span>
          ))}
        </m.div>
      ))}
    </div>
  );
}
