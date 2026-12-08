import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One panel of the insights page: a title, a line on how to read it, the figure. */
export function Panel({
  title,
  note,
  aside,
  id,
  className,
  children,
}: {
  title: string;
  note?: ReactNode;
  aside?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("min-w-0 scroll-mt-24 rounded-[22px] bg-[#fbf6ec] p-5 shadow-[0_0_0_1px_var(--rule)] md:p-7", className)}>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="text-[17px] font-semibold leading-snug tracking-[-0.01em] text-[color:var(--ink)]">{title}</h2>
          {note && <p className="mt-1 max-w-[64ch] text-[13.5px] leading-relaxed text-[color:var(--ink-mid)]">{note}</p>}
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

/** A section heading between groups of panels. */
export function Band({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 mt-16 flex flex-wrap items-end justify-between gap-4 first:mt-0 md:mt-20">
      <div>
        <p className="mono">{kicker}</p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(26px,3vw,40px)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-[color:var(--ink)] [font-stretch:105%]">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}
