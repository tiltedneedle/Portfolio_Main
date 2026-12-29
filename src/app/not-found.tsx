import type { Metadata } from "next";
import { CutLink } from "@/components/room/CutLink";
import { TopBar } from "@/components/tn/TopBar";
import { CALL } from "@/lib/home-copy";
import { feedItems } from "@/lib/tn-data";

// Next adds noindex to a 404 by itself; the title is so the tab does not
// claim to be the home page.
export const metadata: Metadata = {
  title: "Page not found | Tilted Needle",
};

export default function NotFound() {
  return (
    <>
    <TopBar feed={feedItems()} />
    <main id="main" tabIndex={-1} className="flex min-h-screen items-center">
      <div className="mx-auto w-full max-w-[1600px] px-6 py-32 md:px-14">
        <p className="mono mb-8">
          404 <span className="text-[color:var(--ink-faint)]">/</span> Missing reel
        </p>
        <h1 className="display max-w-[10ch] text-[clamp(76px,13.2vw,212px)]">
          Nothing on this <span className="em-serif">slate.</span>
        </h1>
        <p className="mt-8 max-w-[44ch] text-[17px] leading-relaxed text-[color:var(--ink-mid)]">
          The link may be old or mistyped. Here is where to go instead.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
          <CutLink href="/" className="pill pill-solid whitespace-nowrap px-7 py-3 text-[15px]">
            Back to the reel
          </CutLink>
          <CutLink href={CALL.href} className="slate-link whitespace-nowrap text-[13px]" data-track="call-404">
            {CALL.label}
          </CutLink>
        </div>
      </div>
    </main>
    </>
  );
}
