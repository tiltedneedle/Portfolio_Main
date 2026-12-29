import Image from "next/image";
import { ratioOf, type Shot } from "@/lib/clip";
import { cn } from "@/lib/utils";

/**
 * Frames side by side at one height, each whole (globals.css, "the frames"):
 * inside a link that already says where it goes, so they are not described
 * again and do not play.
 */
export function Frames({ shots, sizes, eager, className }: { shots: Shot[]; sizes: string; eager?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("frame-row", className)}>
      {shots.map((s) => (
        <span key={s.src} className="frame" style={{ ["--ratio" as string]: ratioOf(s), aspectRatio: ratioOf(s) }}>
          <Image src={s.src} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} style={s.keep ? { objectPosition: s.keep } : undefined} className="object-cover" />
        </span>
      ))}
    </span>
  );
}
