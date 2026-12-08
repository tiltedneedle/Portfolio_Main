import { PLACES } from "@/lib/tn";
import { cn } from "@/lib/utils";

const R = 76;
const RING = `M100,100 m-${R},0 a${R},${R} 0 1,1 ${R * 2},0 a${R},${R} 0 1,1 -${R * 2},0`;
const WORDS = ["Tilted Needle", ...PLACES.split(" · ")].join(" · ") + " · ";

/**
 * The turning badge stuck beside the home page's line: the studio's name
 * and its cities round a ring, and the running figure of the mark in the
 * middle, running on the spot. A warm-white sticker on the dark stage.
 * Decorative; the same words are in the bar and the footer.
 */
export function Badge({ className }: { className?: string }) {
  return (
    <div className={cn("aspect-square", className)} aria-hidden="true">
      <div className="enter-fade relative h-full w-full" style={{ animationDelay: "1s" }}>
        <svg viewBox="0 0 200 200" className="anim-badge-spin absolute inset-0 h-full w-full">
          <defs>
            <path id="badge-ring" d={RING} />
          </defs>
          <circle cx="100" cy="100" r="99" fill="var(--ink)" />
          <circle cx="100" cy="100" r="94" fill="none" stroke="var(--stage)" strokeWidth="1.2" strokeOpacity="0.35" />
          <text
            fill="var(--stage)"
            fontFamily="var(--font-mono-face), monospace"
            fontSize="15"
            fontWeight="600"
            letterSpacing="1"
            style={{ textTransform: "uppercase" }}
          >
            <textPath href="#badge-ring" textLength={Math.round(2 * Math.PI * R) - 4} lengthAdjust="spacing">
              {WORDS.toUpperCase()}
            </textPath>
          </text>
        </svg>
        <span className="absolute inset-[29%] flex items-center justify-center text-[color:var(--stage)]">
          <span className="mark anim-badge-run h-full" />
        </span>
      </div>
    </div>
  );
}
