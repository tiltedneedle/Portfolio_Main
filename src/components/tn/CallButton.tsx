import { CutLink } from "@/components/room/CutLink";
import { CALL } from "@/lib/home-copy";
import { cn } from "@/lib/utils";

/**
 * The one thing the site asks for, said the same way everywhere. `from` says
 * where it was pressed: every press is counted as "call-" and that name.
 */
export function CallButton({ from, className }: { from: string; className?: string }) {
  return (
    <CutLink href={CALL.href} data-track={"call-" + from} className={cn("pill pill-solid group px-7 py-[17px]", className)}>
      {CALL.label}
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
        &rarr;
      </span>
    </CutLink>
  );
}
