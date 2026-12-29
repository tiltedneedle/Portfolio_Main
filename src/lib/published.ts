import { longDate } from "@/lib/clip";
import data from "@/lib/published.json";

/**
 * The studio's own index of published work, exported read-only from the ops
 * database (see RECOVERY.md). Every entry has a durable still: YouTube's own
 * 9:16 thumbnail for Shorts, or the studio's cached copy for the rest. Signed
 * Instagram and TikTok CDN stills were dropped at export because they expire.
 */
export type Published = {
  id: string;
  client: string;
  title: string;
  subject: string;
  platform: "youtube" | "youtube_shorts" | "instagram" | "tiktok";
  handle: string;
  url: string;
  videoId: string | null;
  thumb: string;
  /** false for a 16:9 film: some of YouTube's, and none of the other platforms'. */
  vertical: boolean;
  posted: string;
};

export const published = data as Published[];

const onYouTube = new Map(published.flatMap((p) => (p.videoId ? [[p.videoId, p] as const] : [])));

/** Where a film on YouTube went out, and when: "YouTube Shorts, 13 August 2026". */
export function wentOut(videoId: string): string | undefined {
  const p = onYouTube.get(videoId);
  return p && PLATFORM_LABEL[p.platform] + ", " + longDate(p.posted);
}

export const PLATFORM_LABEL: Record<Published["platform"], string> = {
  youtube: "YouTube",
  youtube_shorts: "YouTube Shorts",
  instagram: "Instagram",
  tiktok: "TikTok",
};
