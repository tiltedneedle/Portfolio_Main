"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { rememberSource } from "@/lib/source";
import { pageView, startTracking, trackingAllowed } from "@/lib/track/client";

/**
 * Starts the tracker (lib/track/client.ts) and tells it about every page
 * view: the first load, each client-side change, and Back and Forward. Where
 * nothing would be kept (`kept`, from lib/track/kept) it is never started.
 *
 * Either way it notes where the visit came from, for the enquiry form
 * (lib/source): that stays in the tab, and is sent only with an enquiry.
 */
export function Tracker({ kept }: { kept: boolean }) {
  const pathname = usePathname();
  const first = useRef(true);
  // The path Back or Forward went to. Chrome also fires popstate for a jump
  // to an anchor on the same page (#who-we-are), so a flag alone would call
  // the next ordinary click a Back; the path tells the two apart.
  const popped = useRef<string | null>(null);

  useEffect(() => {
    if (kept) startTracking();
    if (trackingAllowed()) rememberSource();
    const onPop = () => (popped.current = window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [kept]);

  useEffect(() => {
    const nav = first.current ? "load" : popped.current === pathname ? "pop" : "push";
    first.current = false;
    popped.current = null;
    pageView(pathname, nav);
  }, [pathname]);

  return null;
}
