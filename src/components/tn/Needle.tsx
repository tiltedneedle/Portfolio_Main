import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

// The needle the figure in the mark is carrying: an eye at the top, a point
// at the foot, leaning as it does there (globals.css .needle, 27 degrees).
const LONG =
  "M10 0c5 0 8.6 6.6 8.8 16 .2 10-.3 22-1.2 34-.8 11-1.6 26-1.9 44L11.4 498 10 520 8.6 498 4.3 94C4 76 3.2 61 2.4 50 1.5 38 1 26 1.2 16 1.4 6.6 5 0 10 0Zm0 13c-2.3 0-3.4 3.6-3.5 9-.1 9 .5 20 1.1 29 .5 8 1.2 12 2.4 12s1.9-4 2.4-12c.6-9 1.2-20 1.1-29-.1-5.4-1.2-9-3.5-9Z";
// The same needle for small sizes, where the long one would thin to nothing.
const SHORT =
  "M10 0c5.4 0 9 6 9 14 0 10-1 20-2 30l-1 12L10 170 4 56 3 44C2 34 1 24 1 14 1 6 4.6 0 10 0Zm0 11c-2.6 0-4 3-4 8 0 8 .6 15 1.4 22 .5 4.5 1.4 7 2.6 7s2.1-2.5 2.6-7c.8-7 1.4-14 1.4-22 0-5-1.4-8-4-8Z";

/** The mark's needle, tilted. Decorative: hidden from screen readers. */
export function Needle({ long, className, style }: { long?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox={long ? "0 0 20 520" : "0 0 20 170"} aria-hidden="true" className={cn("needle", className)} style={style}>
      <path fillRule="evenodd" fill="currentColor" d={long ? LONG : SHORT} />
    </svg>
  );
}

/** The small line above a section's title: the needle, then what the section is. */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("mono flex items-center gap-4", className)}>
      <Needle className="h-6 text-[color:var(--ink)]" />
      <span>{children}</span>
    </p>
  );
}

/** A title with its last word in the serif italic: "Selected *work.*" */
export function LastWord({ text }: { text: string }) {
  const cut = text.lastIndexOf(" ");
  if (cut < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, cut)} <span className="em-serif">{text.slice(cut + 1)}</span>
    </>
  );
}
