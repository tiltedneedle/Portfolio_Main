import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(changed: () => void) {
  const q = window.matchMedia(QUERY);
  q.addEventListener("change", changed);
  return () => q.removeEventListener("change", changed);
}

/**
 * Whether the visitor has asked for less motion.
 *
 * Use this, not framer-motion's useReducedMotion, wherever the answer changes
 * what is drawn. The server cannot know it, so a page is always sent as if
 * the answer were no. Framer's hook says yes on the very first render in the
 * browser, the two do not match, and React throws the page away and draws it
 * again. This one gives the server's answer first and the real one straight
 * after.
 */
export function useReduced(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
