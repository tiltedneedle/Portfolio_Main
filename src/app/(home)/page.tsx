import type { Metadata } from "next";
import { Stage } from "@/components/tn/home/Stage";
import { feedItems } from "@/lib/tn-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * One screen, four doors. What each reel shows is the studio's own: the
 * brief's story and services (lib/site-copy), and the eight films'
 * published stills for the feed, built here on the server so the page
 * carries only what the reel draws.
 */
export default function Home() {
  return <Stage feed={feedItems()} />;
}
