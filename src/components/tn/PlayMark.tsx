import { cn } from "@/lib/utils";

/** The round play button on a still; an arrow when the film opens elsewhere. */
export function PlayMark({ away, className }: { away?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[color:var(--ink)] text-[color:var(--stage)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110",
        className
      )}
    >
      {away ? (
        <span className="text-[18px] leading-none">&#8599;</span>
      ) : (
        <svg viewBox="0 0 24 24" className="ml-[3px] h-[18px] w-[18px]" fill="currentColor">
          <path d="M7 4.5v15a.6.6 0 0 0 .9.5l12-7.5a.6.6 0 0 0 0-1L7.9 4a.6.6 0 0 0-.9.5Z" />
        </svg>
      )}
    </span>
  );
}
