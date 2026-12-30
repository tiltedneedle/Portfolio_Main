"use client";

import { useState, useSyncExternalStore } from "react";
import { DIAL_CODES, HOME_CODE, localCode } from "@/lib/phone";

const never = () => () => undefined;

/** One line a code: the United States and Canada share theirs. */
const CODES = [...new Set(DIAL_CODES.map((c) => c.code))].map((code) => ({
  code,
  countries: DIAL_CODES.filter((c) => c.code === code)
    .map((c) => c.country)
    .join(" and "),
}));

/**
 * A dialling code and a number (styled by .ask-* in globals.css). Closed, the
 * list shows the code alone; open, it names the countries. It starts on the
 * code of wherever the visitor's clock is set, until they pick another.
 */
export function Phone({ id, wrong, describedBy }: { id: string; wrong?: boolean; describedBy?: string }) {
  const here = useSyncExternalStore(never, localCode, () => HOME_CODE);
  const [picked, setPicked] = useState<string | null>(null);
  const code = picked ?? here;

  return (
    <div className="flex gap-2.5">
      <div className="relative w-[108px] shrink-0">
        <select name="code" value={code} onChange={(e) => setPicked(e.target.value)} autoComplete="tel-country-code" aria-label="Country code" className="ask-input ask-code">
          {CODES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.countries} ({c.code})
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[18px] flex items-center text-[17px] text-[color:var(--ink)] forced-colors:hidden">
          {code}
        </span>
      </div>
      <input id={id} name="phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={40} aria-invalid={wrong || undefined} aria-describedby={describedBy} className="ask-input min-w-0" />
    </div>
  );
}
