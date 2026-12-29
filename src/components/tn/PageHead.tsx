import type { ReactNode } from "react";
import { HeroDust } from "@/components/room/HeroDust";
import { cn } from "@/lib/utils";

/**
 * The top of an inner page: a mono kicker, the page's line set large, and a
 * lede. A page that opens on its own pictures runs the line across, with the
 * lede under one end of it and the page's links under the other (`wide`), or
 * keeps both at the end of the line so the pictures come up sooner
 * (`beside`).
 * The room's dust drifts behind it, as on the home page and the old site's
 * rooms. Entrances are CSS, so they start with the first paint.
 */
export function PageHead({
  kicker,
  title,
  lede,
  children,
  className,
  wide,
  beside,
  titleClass = beside ? "text-[clamp(84px,11.2vw,181px)]" : wide ? "text-[clamp(84px,14.4vw,250px)]" : "text-[clamp(58px,11vw,200px)]",
}: {
  kicker: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  className?: string;
  wide?: boolean;
  beside?: boolean;
  /** The title's size. The default suits words of up to about eight letters;
   *  a page whose title has a longer word passes a smaller scale. */
  titleClass?: string;
}) {
  return (
    <section
      data-track-section="hero"
      className={cn("relative mx-auto max-w-[1600px] px-5 pb-16 pt-28 md:px-10", beside ? "pb-10 md:pb-12 md:pt-32" : wide ? "pb-12 md:pb-16 md:pt-36" : "md:pb-24 md:pt-36", className)}
    >
      <HeroDust />
      <div className={cn("relative", beside && "lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-8")}>
        <p className={cn("enter-rise mono", beside && "lg:col-span-12")}>{kicker}</p>
        <h1 className={cn("display mt-6 md:mt-8", beside && "md:mt-6 lg:col-span-8", titleClass)}>
          <span className="-mb-[0.26em] block overflow-hidden">
            <span className="enter-mask block pb-[0.26em]" style={{ animationDelay: "0.06s" }}>
              {title}
            </span>
          </span>
        </h1>
        <div className={cn(wide && "flex flex-col justify-between gap-x-12 lg:flex-row lg:items-end", beside && "lg:col-span-4 lg:pb-[0.7vw]")}>
          {lede && (
            <p className={cn("enter-rise lede", wide || beside ? "mt-7 md:mt-8" : "mt-8 md:mt-10")} style={{ animationDelay: "0.18s" }}>
              {lede}
            </p>
          )}
          {children && (
            <div className={cn("enter-rise", wide ? "mt-7 lg:pb-1.5" : beside ? "mt-5" : "mt-10")} style={{ animationDelay: "0.26s" }}>
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
