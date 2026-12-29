"use client";

import { useEffect, useState } from "react";
import { CutLink } from "@/components/room/CutLink";
import { WHO } from "@/lib/home-copy";
import { DOORS, EMAIL, MORE, PLACES, SOCIALS } from "@/lib/tn";

const BUILD_YEAR = new Date().getFullYear();
const [forClients, careers] = MORE;

/**
 * The foot of every page: who the studio is, the pages, how to reach it and
 * where to follow it, and then its name, as wide as the page, which is also
 * the way home. The invitation above it is the page's own (Closing).
 * Education is listed once its page is open. In a draft it also says what the
 * labels on the page mean.
 */
export function SiteFooter({ draft, education }: { draft?: boolean; education?: boolean }) {
  const [year, setYear] = useState(BUILD_YEAR);
  useEffect(() => {
    const now = new Date().getFullYear();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (now !== BUILD_YEAR) setYear(now);
  }, []);

  const head = "mono mb-4 block text-[color:var(--ink-mid)]";
  const link = "underline-draw w-fit text-[16px] text-[color:var(--ink)]";

  return (
    <footer className="relative border-t border-[color:var(--rule)]" data-track-section="footer">
      <div className="mx-auto max-w-[1600px] px-5 pt-14 md:px-10 md:pt-20">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <p className="max-w-[36ch] text-[18px] leading-[1.55] text-[color:var(--ink)] [text-wrap:pretty] md:text-[20px]">{WHO}</p>
            <a href={"mailto:" + EMAIL} className={link + " mt-6 inline-block"} data-track="footer-email">
              {EMAIL}
            </a>
            <p className="mono mt-6">{PLACES}</p>
          </div>

          <nav aria-label="Footer" className="md:col-span-2 md:col-start-7">
            <span className={head}>Pages</span>
            <ul className="flex flex-col gap-3 pointer-coarse:gap-5">
              {[...DOORS, forClients].map((d) => (
                <li key={d.key}>
                  <CutLink href={d.href} className={link} data-track={"footer-" + d.key}>
                    {d.label}
                  </CutLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <span className={head}>Studio</span>
            <ul className="flex flex-col gap-3 pointer-coarse:gap-5">
              {[...(education ? [{ key: "education", href: "/education", label: "Education" }] : []), careers].map((l) => (
                <li key={l.key}>
                  <CutLink href={l.href} className={link} data-track={"footer-" + l.key}>
                    {l.label}
                  </CutLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <span className={head}>Follow</span>
            <ul className="flex flex-col gap-3 pointer-coarse:gap-5">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={link} data-track={"footer-social-" + s.label.toLowerCase()}>
                    {s.label} <span aria-hidden="true">&#8599;</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 [container-type:inline-size] md:mt-24">
          <CutLink href="/" aria-label="Tilted Needle, home" className="wordmark" data-track="footer-logo">
            Tilted Needle
          </CutLink>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[color:var(--rule)] py-6 md:mt-10 md:flex-row md:items-center">
          <p className="mono">&copy; {year} Tilted Needle</p>
          {draft && (
            <p className="held max-w-none">
              <span className="held-tag">Draft</span>
              Anything labelled like this is waiting on the studio, and does not show on the live site.
            </p>
          )}
          <div className="flex gap-6">
            <CutLink href="/privacy" className="mono underline-draw">
              Privacy
            </CutLink>
            <CutLink href="/terms" className="mono underline-draw">
              Terms
            </CutLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
