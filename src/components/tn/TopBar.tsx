"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CutLink } from "@/components/room/CutLink";
import { MenuPanel } from "@/components/tn/MenuPanel";
import type { FeedItem } from "@/components/tn/home/Reels";
import { useOnApplyHost } from "@/lib/use-on-apply-host";
import { DOORS, type DoorKey } from "@/lib/tn";
import { cn } from "@/lib/utils";

/** Which of the four doors a page sits behind: the door itself or a page under it. */
export function doorOf(path: string, onApply = false): DoorKey | null {
  if (onApply || path.startsWith("/apply")) return "apply";
  if (path.startsWith("/story")) return "story";
  if (path.startsWith("/services")) return "services";
  if (path === "/work" || path.startsWith("/film/") || path === "/case-studies") return "work";
  return null;
}

/**
 * The bar. The brief's four pages are always in view on a wide screen, the
 * page you are on lit by the lamp; on a phone they are behind Menu. Clear
 * over the page at the top; once the page has scrolled, the room's dark
 * slides in behind it.
 */
export function TopBar({ feed }: { feed: FeedItem[] }) {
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

  return (
    <>
      <header
        data-site-bar=""
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500",
          scrolled ? "bg-[rgba(11,11,12,0.84)] shadow-[0_1px_0_var(--rule)] backdrop-blur-md" : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-6 px-5 md:h-[76px] md:px-8">
          <CutLink href="/" aria-label="Tilted Needle, home" className="flex shrink-0 items-center gap-2.5 text-[color:var(--ink)]" data-track="logo">
            <span className="mark h-7 md:h-8" aria-hidden="true" />
            <span className="face text-[20px] tracking-[0.05em] md:text-[22px]">Tilted Needle</span>
          </CutLink>

          <nav aria-label="Main" className="max-lg:hidden">
            <ul className="flex items-center gap-1">
              {DOORS.map((d) => {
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

          <div className="flex shrink-0 items-center gap-2">
            <CutLink href="/book-demo" data-track="bar-book-demo" className="pill pill-outline px-4 py-2.5 text-[11.5px] max-sm:hidden">
              Book a demo
            </CutLink>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              data-track="menu-open"
              className="group -mr-2 flex items-center gap-2.5 rounded-full px-3 py-2.5 font-[family-name:var(--font-mono)] text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[color:var(--ink)] transition-colors hover:bg-[color:var(--stage-3)]"
            >
              <span aria-hidden="true" className="flex w-[18px] flex-col items-end gap-[5px]">
                <span className="h-[1.5px] w-full bg-current" />
                <span className="h-[1.5px] w-2/3 bg-current transition-[width] duration-300 group-hover:w-full" />
              </span>
              Menu
            </button>
          </div>
        </div>
      </header>
      <MenuPanel open={open} onClose={() => setOpen(false)} here={here} feed={feed} />
    </>
  );
}
