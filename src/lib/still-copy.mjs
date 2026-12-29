// Where a film still's display copies live, worked out from its address alone,
// so the loader needs no list of the site's 600-odd stills.
//
// Shared by src/lib/image-loader.mjs (which serves them) and
// scripts/display-copies.mjs (which makes them), so the two cannot drift.

const STILL =
  /^https:\/\/(?:i\.ytimg\.com\/vi\/([\w-]{11})\/(oar|maxres|mq)default\.jpg|tkmvuxjnfzbdpditvdbo\.supabase\.co\/storage\/v1\/object\/public\/post-thumbnails\/([\w-]+)\.(?:jpg|png))$/;

/** Every still address the site can name, for the script's sweep of src/. */
export const STILL_ADDRESS =
  /https:\/\/(?:i\.ytimg\.com\/vi\/[\w-]{11}\/(?:oar|maxres|mq)default\.jpg|tkmvuxjnfzbdpditvdbo\.supabase\.co\/storage\/v1\/object\/public\/post-thumbnails\/[\w-]+\.(?:jpg|png))/g;

/**
 * The copies of one still: `${base}-${width}.webp` for each width, or null
 * when the address is not a still we copy. 256 and 384 cover the stills drawn
 * small (the library's tiles, the hero's wall), 768 the ones drawn large (a
 * film's poster, the library's open frame). A wide film's maxresdefault is
 * never drawn small, and YouTube's mqdefault is 320 wide at most, so it has
 * only the one copy.
 *
 * @param {string} src
 * @returns {{ base: string, widths: number[] } | null}
 */
export function stillCopies(src) {
  const m = STILL.exec(src);
  if (!m) return null;
  if (m[1]) {
    return { base: "/display/stills/yt-" + m[1] + "-" + m[2], widths: { oar: [256, 384, 768], maxres: [384, 768], mq: [384] }[m[2]] };
  }
  return { base: "/display/stills/pt-" + m[3], widths: [256, 384, 768] };
}
