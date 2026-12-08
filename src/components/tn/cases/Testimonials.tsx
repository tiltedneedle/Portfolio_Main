import { testimonials } from "@/lib/testimonials";

/**
 * Clients in their own words. Renders nothing until lib/testimonials.ts has
 * a real quote in it.
 */
export function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <section data-track-section="testimonials" className="border-t border-[color:var(--rule)]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
        <h2 className="mono">In their words</h2>
        <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {testimonials.map((t, i) => (
            <li
              key={t.name + i}
              className="rounded-[22px] bg-[color:var(--stage-2)] p-8 shadow-[0_0_0_1px_var(--rule),0_24px_44px_-22px_rgba(0,0,0,0.9)] md:p-10"
              style={{ transform: `rotate(${i % 2 ? 1.2 : -1.2}deg)` }}
            >
              <figure>
                <blockquote className="text-[clamp(20px,1.9vw,28px)] font-medium leading-snug text-[color:var(--ink)]">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6">
                  <span className="face block text-[20px] text-[color:var(--ink)]">{t.name}</span>
                  <span className="mono mt-1 block text-[color:var(--ink-mid)]">{t.role}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
