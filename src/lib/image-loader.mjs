"use client";

import LOCAL from "./display-copies.mjs";
import { stillCopies } from "./still-copy.mjs";

/**
 * Where every next/image picture comes from: copies in public/display, never
 * Vercel's image optimizer (next.config.ts, images.loaderFile).
 *
 * The optimizer resized each picture on request, and the free plan allows only
 * so many of those a month across the account. On 2026-12-18 the account ran
 * out: every size not already cached came back "402 Payment Required".
 * scripts/display-copies.mjs has the story and makes the copies.
 *
 * - A picture under public/ over 16 KB: the smallest of its WebP copies (128,
 *   384, 640, 960, 1280, 1920, 2560 wide) that covers the size drawn.
 * - A film still from YouTube or the studio's Supabase bucket: its 256, 384 or
 *   768 copy, named for the video or file (src/lib/still-copy.mjs).
 * - Anything else is served as it is. The width goes on as a query the file
 *   ignores, because Next warns, in development, of a loader that leaves the
 *   width out.
 *
 * @param {{ src: string, width: number, quality?: number }} props
 * @returns {string}
 */
export default function imageLoader({ src, width }) {
  const copy = LOCAL[src] ?? stillCopies(src);
  if (copy) {
    const w = copy.widths.find((x) => x >= width) ?? copy.widths[copy.widths.length - 1];
    return copy.base + "-" + w + ".webp";
  }
  return src + (src.includes("?") ? "&" : "?") + "w=" + width;
}
