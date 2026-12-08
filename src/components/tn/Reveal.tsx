"use client";

import { useEffect, useRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { belowFold } from "@/lib/below-fold";
import { cn } from "@/lib/utils";

export type RevealKind = "rise" | "left" | "mask" | "wipe" | "zoom";

/**
 * A block that comes on as the reader reaches it, each kind a different
 * move (globals.css, "reveals"). It is served at rest: only a block still
 * below the fold once the page has settled is held back, and it is let go
 * a margin into view. With no script, in print, under reduced motion or in
 * a screenshot it simply reads.
 */
export function Reveal({
  kind = "rise",
  delay = 0,
  as,
  className,
  style,
  children,
  ...rest
}: {
  kind?: RevealKind;
  /** seconds */
  delay?: number;
  as?: ElementType;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, "children"> &
  Record<`data-${string}`, string | undefined>) {
  const ref = useRef<HTMLElement>(null);
  const Tag = (as ?? "div") as ElementType;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return belowFold(el, "0px 0px -12% 0px", {
      hold: () => el.classList.add("rv-wait"),
      release: () => {
        void el.getBoundingClientRect();
        el.classList.remove("rv-wait");
      },
    });
  }, []);

  return (
    <Tag ref={ref} className={cn("rv", "rv-" + kind, className)} style={{ ...style, ["--rv-delay" as string]: delay + "s" }} {...rest}>
      {children}
    </Tag>
  );
}
