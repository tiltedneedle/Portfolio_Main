"use client";

import { useId, useState } from "react";
import { m } from "framer-motion";
import { Held } from "@/components/tn/Held";
import { trackEvent } from "@/lib/track/client";
import { cn } from "@/lib/utils";

/**
 * Questions that open in place. One open at a time; a closed answer is inert,
 * so a screen reader does not read it, and each answer is a region named by
 * its question.
 */
export function Faq({ items, track = "faq" }: { items: { question: string; answer: string; waiting?: string }[]; track?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return (
    <div className="border-b border-[color:var(--rule)]">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.question} className="border-t border-[color:var(--rule)]">
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                data-track={track}
                onClick={() => {
                  setOpen(isOpen ? null : i);
                  if (!isOpen) trackEvent(track + "-open");
                }}
                className="group flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
              >
                <span className="text-[18px] font-medium leading-snug text-[color:var(--ink)] md:text-[22px]">{item.question}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid h-10 w-10 shrink-0 place-items-center rounded-full border text-[20px] leading-none transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isOpen
                      ? "rotate-45 border-[color:var(--ink)] bg-[color:var(--ink)] text-[color:var(--stage)]"
                      : "border-[color:var(--rule-strong)] text-[color:var(--ink)] group-hover:border-[color:var(--ink)] group-hover:bg-[color:var(--stage-3)]"
                  )}
                >
                  +
                </span>
              </button>
            </h3>
            <m.section
              id={`${id}-a${i}`}
              aria-labelledby={`${id}-q${i}`}
              inert={!isOpen}
              initial={false}
              animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <p className="max-w-[60ch] text-[16px] leading-relaxed text-[color:var(--ink-soft)] md:text-[18px]">{item.answer}</p>
              <Held note={item.waiting} className="mt-5" />
              <div className="h-8" />
            </m.section>
          </div>
        );
      })}
    </div>
  );
}
