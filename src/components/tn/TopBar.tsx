"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CutLink } from "@/components/room/CutLink";
import { Mark } from "@/components/tn/Mark";
import { MenuPanel } from "@/components/tn/MenuPanel";
import type { FeedItem } from "@/components/tn/home/Reels";
import { CALL } from "@/lib/home-copy";
import { useOnApplyHost } from "@/lib/use-on-apply-host";
import { pages, type PageKey } from "@/lib/tn";
import { cn } from "@/lib/utils";

/** Which of the main pages a path sits under: the page itself or one behind it. */
export function doorOf(path: string, onApply = false): PageKey | null {
  if (onApply) return null; // the landing page, at the root of its own address
  if (path === "/work" || path.startsWith("/film/")) return "work";
  if (path === "/results") return "results";
  if (path.startsWith("/services")) return "services";
  if (path.startsWith("/about")) return "about";
  if (path.startsWith("/book-a-call")) return "call";
  return null;
}

/**
 * The bar: Work, Results once it is open, Services, About, and the call as
 * its one button. On a wide screen all of them are in view, the page you are
 * on lit by the lamp; on a phone the button stays and the pages are behind the
 * menu. Clear over the
 * page at the top; once the page has scrolled, the room's dark slides in
 * behind it. Before it, for a keyboard, the way past it.
 */
export function TopBar({ feed, results }: { feed: FeedItem[]; results?: boolean }) {
  const pathname = usePathname();
  const onApply = useOnApplyHost();
  const here = doorOf(pathname, onApply);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // A page change closes the menu.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  // So does coming Back from another site (the apply pages are one): the
  // browser may show this page as it was left, with the menu still open.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setOpen(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  return (
    <>
      <a href="#main" className="skip-link pill pill-solid h-11 px-5">
        Skip to the page
      </a>
      <header
        data-site-bar=""
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500",
          scrolled ? "bg-[rgba(11,11,12,0.93)] shadow-[0_1px_0_var(--rule)] backdrop-blur-md" : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-5 md:h-[76px] md:gap-6 md:px-8">
          <CutLink href="/" aria-label="Tilted Needle, home" className="flex h-11 shrink-0 items-center gap-2.5 text-[color:var(--ink)]" data-track="logo">
            <Mark className="h-7 md:h-8" />
            <span className="face text-[20px] tracking-[0.05em] max-[349px]:hidden md:text-[22px]">Tilted Needle</span>
          </CutLink>

          <nav aria-label="Main" className="ml-auto max-lg:hidden">
            <ul className="flex items-center gap-1">
              {pages(results).filter((d) => d.key !== "call").map((d) => {
                const on = here === d.key;
                return (
                  <li key={d.key}>
                    <CutLink
                      href={d.href}
                      aria-current={on ? "page" : undefined}
                      data-track={"bar-" + d.key}
                      className={cn(
                        "group flex items-center gap-2 rounded-full px-4 py-2.5 font-[family-name:var(--font-mono)] text-[12.5px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300",
                        on ? "text-[color:var(--ink)]" : "text-[color:var(--ink-mid)] hover:text-[color:var(--ink)]"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-[6px] w-[6px] rounded-full transition-[background-color,box-shadow] duration-300",
                          on ? "bg-[color:var(--tally)] shadow-[0_0_8px_var(--tally-glow)]" : "bg-[color:var(--rule-strong)] group-hover:bg-[color:var(--ink)]"
                        )}
                      />
                      {d.label}
                    </CutLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <CutLink
              href={CALL.href}
              aria-current={here === "call" ? "page" : undefined}
              data-track="call-bar"
              className={cn("pill h-11 px-4 text-[11.5px] md:px-5", here === "call" ? "pill-outline" : "pill-solid")}
            >
              {CALL.short}
            </CutLink>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              data-track="menu-open"
              className="group -mr-3 flex h-11 min-w-11 items-center justify-center gap-2.5 rounded-full px-3 font-[family-name:var(--font-mono)] text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[color:var(--ink)] transition-colors hover:bg-[color:var(--stage-3)]"
            >
              <span aria-hidden="true" className="flex w-[20px] flex-col items-end gap-[6px] sm:w-[18px] sm:gap-[5px]">
                <span className="h-[1.5px] w-full bg-current" />
                <span className="h-[1.5px] w-2/3 bg-current transition-[width] duration-300 group-hover:w-full" />
              </span>
              <span className="max-sm:sr-only">Menu</span>
            </button>
          </div>
        </div>
      </header>
      <MenuPanel open={open} onClose={() => setOpen(false)} here={here} feed={feed} results={results} />
    </>
  );
}
