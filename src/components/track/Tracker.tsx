"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { pageView, startTracking } from "@/lib/track/client";

/**
 * Starts the tracker (lib/track/client.ts) and tells it about every page
 * view: the first load, each client-side change, and Back and Forward.
 */
export function Tracker() {
  const pathname = usePathname();
  const first = useRef(true);
  // The path Back or Forward went to. Chrome also fires popstate for a jump
  // to an anchor on the same page (#who-we-are), so a flag alone would call
  // the next ordinary click a Back; the path tells the two apart.
  const popped = useRef<string | null>(null);

  useEffect(() => {
    startTracking();
    const onPop = () => (popped.current = window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const nav = first.current ? "load" : popped.current === pathname ? "pop" : "push";
    first.current = false;
    popped.current = null;
    pageView(pathname, nav);
  }, [pathname]);

  return null;
}
