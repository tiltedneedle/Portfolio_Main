import type { ReactNode } from "react";
import { HeroDust } from "@/components/room/HeroDust";
import { cn } from "@/lib/utils";

/**
 * The top of an inner page: a mono kicker, the page's line set as large as
 * the home page's, a lede, and on wide screens the page's own moving thing
 * beside it (the reel that led here, grown up). The room's dust drifts
 * behind it, as on the home page and the old site's rooms. Entrances are
 * CSS, so they start with the first paint.
 */
export function PageHead({
  kicker,
  title,
  lede,
  aside,
  children,
  className,
  titleClass = "text-[clamp(58px,11vw,200px)]",
}: {
  kicker: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** The title's size. The default suits words of up to about eight letters;
   *  a page whose title has a longer word passes a smaller scale. */
  titleClass?: string;
}) {
  return (
    <section
      data-track-section="hero"
      className={cn("relative mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-12 px-5 pb-16 pt-28 md:px-10 md:pb-24 md:pt-36 lg:grid-cols-12", className)}
    >
      <HeroDust />
      <div className={cn("relative", aside ? "lg:col-span-8" : "lg:col-span-12")}>
        <p className="enter-rise mono">{kicker}</p>
        <h1 className={cn("display mt-6 md:mt-8", titleClass)}>
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="enter-mask block" style={{ animationDelay: "0.06s" }}>
              {title}
            </span>
          </span>
        </h1>
        {lede && (
          <p className="enter-rise lede mt-8 md:mt-10" style={{ animationDelay: "0.18s" }}>
            {lede}
          </p>
        )}
        {children && (
          <div className="enter-rise mt-10" style={{ animationDelay: "0.26s" }}>
            {children}
          </div>
        )}
      </div>
      {aside && (
        <div className="enter-fade relative flex justify-center lg:col-span-4" style={{ animationDelay: "0.3s" }} aria-hidden="true">
          {aside}
        </div>
      )}
    </section>
  );
}

/** A section's own heading: mono label, then a line in the display face. */
export function SectionHead({ label, title, className }: { label: ReactNode; title: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <p className="mono">{label}</p>
      <h2 className="display text-[clamp(48px,7.4vw,128px)]">{title}</h2>
    </div>
  );
}
