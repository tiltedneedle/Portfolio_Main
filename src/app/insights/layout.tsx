import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { CountMe } from "@/components/insights/CountMe";
import { Mark } from "@/components/tn/Mark";

export const metadata: Metadata = {
  title: "Insights | Tilted Needle",
  robots: { index: false, follow: false },
};

/**
 * The insights pages are a working tool, not part of the site: they keep the
 * old site's light paper, which the charts' colours were checked against
 * (components/insights/viz.ts), by giving the site's tokens their light
 * values for everything inside.
 */
const PAPER = {
  "--stage": "#f2e8d5",
  "--stage-2": "#fbf6ec",
  "--stage-3": "#eadfc8",
  "--ink": "#1e1714",
  "--ink-soft": "rgba(30, 23, 20, 0.82)",
  "--ink-mid": "#6b5e54",
  "--ink-faint": "#9c8e7d",
  "--rule": "rgba(30, 23, 20, 0.12)",
  "--rule-strong": "rgba(30, 23, 20, 0.26)",
  "--bone": "#f2e8d5",
  "--bone-2": "#eadfc8",
  "--bone-3": "#e0d3b9",
  "--paper-pure": "#fbf6ec",
  "--tally-ink": "#b02c1a",
  "--tally-deep": "#bf2e1a",
  colorScheme: "light",
} as CSSProperties;

export default function InsightsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div style={PAPER} className="relative z-10 min-h-screen bg-[color:var(--stage)] text-[color:var(--ink-soft)]">
      <header className="sticky top-0 z-40 border-b border-[color:var(--rule)] bg-[rgba(242,232,213,0.92)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-3 px-5 md:gap-4 md:px-8">
          <div className="flex shrink-0 items-center gap-3">
            <Link href="/insights" className="flex items-center gap-2 text-[color:var(--ink)]">
              <Mark className="h-6" />
              <span className="face text-[19px] tracking-[0.04em] max-[359px]:sr-only">Insights</span>
            </Link>
            <span className="mono hidden rounded-full px-2.5 py-0.5 text-[10.5px] ring-1 ring-[color:var(--rule-strong)] sm:inline">Local only</span>
          </div>
          <div className="flex min-w-0 items-center gap-3 md:gap-5">
            <CountMe />
            <Link href="/" className="mono underline-draw whitespace-nowrap text-[color:var(--ink)]">
              <span className="max-sm:hidden">Back to the site</span>
              <span className="sm:hidden">The site</span>
            </Link>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
