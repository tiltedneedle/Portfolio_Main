"use client";

import { useEffect, useState } from "react";

/**
 * Whether this browser's own visits are counted. Off by default for no one:
 * the switch writes the same "tn-optout" mark the tracker already honours
 * (lib/track/client.ts), so testing the site from here does not pollute the
 * figures.
 */
export function CountMe() {
  const [out, setOut] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOut(!!localStorage.getItem("tn-optout"));
    } catch {
      setOut(true);
    }
  }, []);

  if (out === null) return null;
  const flip = () => {
    try {
      if (out) localStorage.removeItem("tn-optout");
      else localStorage.setItem("tn-optout", "1");
      setOut(!out);
    } catch {
      /* storage blocked: nothing is counted anyway */
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!out}
      onClick={flip}
      className="flex items-center gap-2 whitespace-nowrap rounded-full px-1 py-1 text-[12.5px] text-[color:var(--ink-mid)] transition-colors hover:text-[color:var(--ink)]"
    >
      <span aria-hidden="true" className={"relative h-[18px] w-[30px] rounded-full transition-colors " + (out ? "bg-[color:var(--rule-strong)]" : "bg-[color:var(--ink)]")}>
        <span className={"absolute top-[3px] h-3 w-3 rounded-full bg-[#fbf6ec] transition-[left] " + (out ? "left-[3px]" : "left-[15px]")} />
      </span>
      Count my visits
    </button>
  );
}
