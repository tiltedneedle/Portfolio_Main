"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CutLink } from "@/components/room/CutLink";
import { useOnApplyHost } from "@/lib/use-on-apply-host";
import { DOORS, EMAIL, FOOTER_LINE, MORE, PLACES, SOCIALS } from "@/lib/tn";

const BUILD_YEAR = new Date().getFullYear();

/**
 * The foot of every inner page: the invitation as large as a headline, then
 * the studio's line and the small links in mono.
 */
export function SiteFooter() {
  const [year, setYear] = useState(BUILD_YEAR);
  // On the funnel's own pages the invitation would only lead back to them.
  // (On apply.tiltedneedle.com the funnel is served at "/", so the host says.)
  const onApply = useOnApplyHost();
  const inFunnel = usePathname().startsWith("/apply") || onApply;
  useEffect(() => {
    const now = new Date().getFullYear();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (now !== BUILD_YEAR) setYear(now);
  }, []);

  const head = "mono mb-4 block text-[color:var(--ink-mid)]";
  const link = "underline-draw w-fit text-[15px] text-[color:var(--ink)]";

  return (
    <footer className="relative mt-10 border-t border-[color:var(--rule)]" data-track-section="footer">
      <div className="mx-auto max-w-[1600px] px-5 pt-16 md:px-10 md:pt-24">
        {!inFunnel && (
          <CutLink href="/apply" className="group mb-16 block w-fit md:mb-24" data-track="footer-your-film-next">
            <span className="mono block">Work with us</span>
            <span className="display mt-4 block text-[clamp(64px,13vw,224px)] transition-[text-shadow] duration-500 group-hover:[text-shadow:0_0_48px_rgba(242,239,233,0.38)] group-focus-visible:[text-shadow:0_0_48px_rgba(242,239,233,0.38)]">
              Your film next.
              <span aria-hidden="true" className="ml-3 inline-block align-top text-[0.5em] transition-transform duration-500 group-hover:-translate-y-2 group-hover:translate-x-2">
                &#8599;
              </span>
            </span>
          </CutLink>
        )}

        <div className="grid grid-cols-2 gap-x-8 gap-y-12 border-t border-[color:var(--rule)] pt-12 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <CutLink href="/" className="flex w-fit items-center gap-2.5 text-[color:var(--ink)]" data-track="footer-logo">
              <span className="mark h-9" aria-hidden="true" />
              <span className="face text-[24px] tracking-[0.05em]">Tilted Needle</span>
            </CutLink>
            <p className="mt-6 max-w-[38ch] text-[15px] leading-relaxed text-[color:var(--ink-soft)]">{FOOTER_LINE}</p>
            <p className="mono mt-6">{PLACES}</p>
          </div>

          <nav aria-label="Footer" className="md:col-span-2 md:col-start-7">
            <span className={head}>Pages</span>
            <ul className="flex flex-col gap-2.5">
              {DOORS.map((d) => (
                <li key={d.href}>
                  <CutLink href={d.href} className={link} data-track={"footer-" + d.key}>
                    {d.label}
                  </CutLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <span className={head}>Studio</span>
            <ul className="flex flex-col gap-2.5">
              {MORE.map((l) => (
                <li key={l.key}>
                  <CutLink href={l.href} className={link} data-track={"footer-" + l.key}>
                    {l.label}
                  </CutLink>
                </li>
              ))}
              <li>
                <a href={"mailto:" + EMAIL} className={link + " [overflow-wrap:anywhere]"} data-track="footer-email">
                  {EMAIL}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <span className={head}>Follow</span>
            <ul className="flex flex-col gap-2.5">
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

        <div className="mt-16 flex flex-col justify-between gap-3 border-t border-[color:var(--rule)] py-6 md:flex-row md:items-center">
          <p className="mono">&copy; {year} Tilted Needle</p>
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
