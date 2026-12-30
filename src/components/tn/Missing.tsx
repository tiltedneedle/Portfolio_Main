import { CutLink } from "@/components/room/CutLink";
import { CALL } from "@/lib/home-copy";

/** What a page that is not there says, and where to go instead. */
export function Missing() {
  return (
    <div className="flex min-h-screen items-center">
      <div className="page-col py-32">
        <p className="mono mb-8">
          404 <span className="text-[color:var(--ink-faint)]">/</span> Missing reel
        </p>
        <h1 className="display max-w-[10ch] text-[length:var(--t-page)]">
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
    </div>
  );
}
