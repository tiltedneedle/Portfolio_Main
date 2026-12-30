import type { ReactNode } from "react";
import { HeroDust } from "@/components/room/HeroDust";
import { cn } from "@/lib/utils";

/**
 * The top of an inner page: what the page is, its line, and at the end of it
 * a sentence and the page's links. A page that opens on one picture has that
 * beside the line instead (`picture`); one that opens on several has them
 * under it (`below`). The room's dust drifts behind, as on the home page.
 * Entrances are CSS, so they start with the first paint.
 */
export function PageHead({
  kicker,
  title,
  lede,
  children,
  picture,
  below,
  titleClass = "text-[length:var(--t-page)]",
}: {
  kicker: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  picture?: ReactNode;
  below?: ReactNode;
  /** The title's size. A page whose title has a long word passes a smaller one. */
  titleClass?: string;
}) {
  const words = (
    <>
      {lede && (
        <p className="enter-rise lede" style={{ animationDelay: "0.18s" }}>
          {lede}
        </p>
      )}
      {children && (
        <div className="enter-rise mt-6" style={{ animationDelay: "0.26s" }}>
          {children}
        </div>
      )}
    </>
  );
  return (
    <section data-track-section="hero" className="relative">
      <HeroDust />
      <div className={cn("page-col relative grid grid-cols-1 gap-x-12 gap-y-7 pb-10 pt-28 md:pb-12 md:pt-32 lg:grid-cols-12", picture ? "gap-y-9 lg:items-center" : "lg:items-end")}>
        <div className={picture ? "lg:col-span-5" : "lg:col-span-8"}>
          <p className="enter-rise mono">{kicker}</p>
          <h1 className={cn("display mt-5 md:mt-6", titleClass)}>
            <span className="-mb-[0.26em] block overflow-hidden">
              <span className="enter-mask block pb-[0.26em]" style={{ animationDelay: "0.06s" }}>
                {title}
              </span>
            </span>
          </h1>
          {picture && <div className="mt-7">{words}</div>}
        </div>
        {picture ? (
          <div className="enter-rise lg:col-span-7" style={{ animationDelay: "0.22s" }}>
            {picture}
          </div>
        ) : (
          <div className="lg:col-span-4 lg:pb-[0.7vw]">{words}</div>
        )}
      </div>
      {below && (
        <div className="enter-rise relative" style={{ animationDelay: "0.3s" }}>
          {below}
        </div>
      )}
    </section>
  );
}
