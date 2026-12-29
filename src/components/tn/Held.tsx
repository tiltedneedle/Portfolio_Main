import { cn } from "@/lib/utils";

/**
 * The draft's label on something that is not ready: what it is waiting for.
 * Every note comes from a `waiting` field, and lib/draft drops anything with
 * one before the live site is built, so on the live site this has nothing to
 * say and draws nothing.
 */
export function Held({ note, className }: { note?: string; className?: string }) {
  if (!note) return null;
  return (
    <span className={cn("held", className)}>
      <span className="held-tag">Draft</span>
      <span className="held-note">{note}</span>
    </span>
  );
}
