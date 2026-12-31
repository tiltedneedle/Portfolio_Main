"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { beginCut, wipeLabel } from "@/lib/cut";
import { siteHref } from "@/lib/apply-host";
import { useOnApplyHost } from "@/lib/use-on-apply-host";

type Props = ComponentProps<typeof Link> & {
  /**
   * A link between the apply funnel's own pages: on the subdomain its path
   * is a page there and the cut stays. Without this, a path on the subdomain
   * is sent to www as an ordinary link (lib/apply-host).
   */
  own?: boolean;
  /** What the sheet says on the way (lib/cut.ts); the page's name by default. */
  label?: string;
};

/**
 * A next/link that wipes. Plain clicks raise the red sheet and push the
 * route; modified clicks (new tab), hash links and external URLs behave like
 * any link. Under reduced motion the wipe is skipped: the sheet is a motion.
 *
 * A link to the page already showing does not cut either: the pathname would
 * never change, so nothing would lift the frame until the safety timer. It
 * goes to the top, or to the place on the page that it names.
 */
export function CutLink({ href, onClick, onPointerEnter, own, label, ...rest }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const onApply = useOnApplyHost();
  const given = typeof href === "string" ? href : (href.pathname ?? "");
  const target = own ? given : siteHref(given, onApply);
  const cuts = target.startsWith("/") && !target.startsWith("/#") && !rest.target;
  // The apply pages live on their own subdomain (lib/apply-host). From www
  // their path is a redirect to another site, which the router can neither
  // fetch ahead nor open (the browser blocks both), so a link there is an
  // ordinary page load, under the same sheet.
  const elsewhere = !onApply && /^\/apply(\/|$|[?#])/.test(target);

  // The black frame is held until the next route commits, so the route must
  // be ready before the click. Viewport prefetch usually has it; hovering
  // makes sure, since a cut that waits on the network is a stall, not a cut.
  const warm = (e: React.PointerEvent<HTMLAnchorElement>) => {
    onPointerEnter?.(e);
    if (cuts && !elsewhere) router.prefetch(target);
  };

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !cuts || (reduced && !elsewhere)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const [path] = target.split(/[?#]/);
    if (path === pathname) {
      if (target !== path) return;
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    e.preventDefault();
    if (elsewhere) {
      const open = () => window.location.assign(target);
      if (reduced) open();
      else beginCut(label ?? wipeLabel(target), open);
      return;
    }
    // The route loads while the sheet rises, and changes under it.
    router.prefetch(target);
    beginCut(label ?? wipeLabel(target), () => router.push(target));
  };

  return <Link href={target === given ? href : target} onClick={handle} onPointerEnter={warm} {...(elsewhere && { prefetch: false })} {...rest} />;
}
