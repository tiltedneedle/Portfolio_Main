"use client";

import type { CSSProperties } from "react";
import imageLoader from "@/lib/image-loader.mjs";
import { cn } from "@/lib/utils";

/**
 * The studio's mark, drawn in whatever colour the text is: the logo file is a
 * black figure on nothing, used as a mask (globals.css, ".mark"). `width` is
 * the copy it is cut from, which should be over twice the size it is drawn.
 */
export function Mark({ className, width = 128 }: { className?: string; width?: number }) {
  return <span aria-hidden="true" className={cn("mark", className)} style={{ "--mark": `url(${imageLoader({ src: "/black-logo.png", width })})` } as CSSProperties} />;
}
