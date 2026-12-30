import type { Source } from "@/lib/stories";

/** Where a figure or a quote comes from: a link to it, in a tab of its own. */
export function From({ source }: { source: Source }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      data-track="story-source"
      className="text-[0.84em] text-[color:var(--ink-mid)] underline sm:whitespace-nowrap decoration-[color:var(--rule-strong)] underline-offset-4 transition-colors hover:text-[color:var(--ink)] pointer-coarse:-my-[13px] pointer-coarse:inline-block pointer-coarse:py-[13px]"
    >
      {source.label} <span aria-hidden="true">&#8599;</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
