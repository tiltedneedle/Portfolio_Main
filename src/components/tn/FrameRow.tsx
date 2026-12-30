import { Reveal } from "@/components/tn/Reveal";
import { Together } from "@/components/tn/Screening";
import { ShotCard } from "@/components/tn/ShotCard";
import { bill, filmOfShot, ratioOf, type Shot } from "@/lib/clip";
import { ofColumn, onPhone } from "@/lib/sizes";
import { cn } from "@/lib/utils";

/**
 * Frames from the films side by side at one height, each whole, to look at
 * and to play (globals.css, "the frames"), each opened after the one before
 * it. On a phone the first has the width to itself.
 */
export function FrameRow({ shots, track, eager, label, className }: { shots: Shot[]; track: string; eager?: boolean; label: string; className?: string }) {
  const all = shots.reduce((sum, s) => sum + ratioOf(s), 0);
  const rest = all - (shots[0] ? ratioOf(shots[0]) : 0);
  return (
    <Together films={bill(shots.map(filmOfShot))}>
      <ul aria-label={label} className={cn("frame-row", className)}>
        {shots.map((s, i) => (
          <Reveal key={s.src} as="li" kind="wipe" delay={i * 0.14} style={{ ["--ratio" as string]: ratioOf(s) }}>
            <ShotCard shot={s} sizes={onPhone(i ? (90 * ratioOf(s)) / rest : 90) + ", " + ofColumn(ratioOf(s) / all)} track={track} eager={eager} />
          </Reveal>
        ))}
      </ul>
    </Together>
  );
}
