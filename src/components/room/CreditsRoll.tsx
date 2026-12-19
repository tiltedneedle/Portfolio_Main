import Image, { type StaticImageData } from "next/image";

// The marks by their public address and their own size in pixels, so the
// image loader finds their small copies (scripts/display-copies.mjs): an
// imported file would arrive under a build-hashed address it cannot know.
const mark = (src: string, width: number, height: number): StaticImageData => ({ src, width, height });
const tjb = mark("/logos/white/tjb.png", 1188, 916);
const astonMartin = mark("/logos/white/aston-martin.png", 3762, 1488);
const koenigsegg = mark("/logos/white/koenigsegg.png", 816, 874);
const jetex = mark("/logos/white/jetex.png", 436, 148);
const youmiBeauty = mark("/logos/white/youmi-beauty.png", 167, 56);
const euroeyes = mark("/logos/white/euroeyes.png", 178, 37);
const ohana = mark("/logos/white/ohana.png", 116, 124);
const shafikGabr = mark("/logos/white/shafik-gabr.png", 176, 91);

// The only brand assets are white PNGs, cut for a dark ground. Here they are
// finally on one. Heights are set explicitly and the width follows the
// image's own ratio: the Toyota mark is nearly square and the Jetex mark is
// a wide strip, and a fixed box would crop one or starve the other.
//
// Each PNG's real dimensions are given above, and the loader serves each
// from a small copy. Three of them are full-resolution artwork (Aston
// Martin's is 3762px wide, 109 KB) shown at 22 to 36px tall; as files they
// were most of the strip's weight. The Toyota mark is an SVG and stays as it is.
const brands: { name: string; src: StaticImageData | string; h: number }[] = [
  { name: "The Jet Business", src: tjb, h: 36 },
  { name: "Aston Martin", src: astonMartin, h: 28 },
  { name: "Toyota", src: "/logos/white/toyota.svg", h: 26 },
  { name: "Koenigsegg", src: koenigsegg, h: 36 },
  { name: "Jetex", src: jetex, h: 24 },
  { name: "Youmi Beauty", src: youmiBeauty, h: 26 },
  { name: "EuroEyes", src: euroeyes, h: 22 },
  { name: "Ohana Developments", src: ohana, h: 36 },
  { name: "Shafik Gabr Foundation", src: shafikGabr, h: 32 },
];

const markClass = "max-w-[170px] object-contain opacity-60 transition-opacity duration-300 hover:opacity-100";

function Row({ ariaHidden }: { ariaHidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center" aria-hidden={ariaHidden}>
      {brands.map((b) => (
        <div key={b.name} className="flex h-14 items-center justify-center px-8 md:h-16 md:px-12">
          {typeof b.src === "string" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.src} alt={ariaHidden ? "" : b.name} style={{ height: b.h, width: "auto" }} className={markClass} draggable={false} />
          ) : (
            // Eager: the strip slides, and a lazy mark clipped by the section
            // would pop in as it arrives. Each is a few KB at this size.
            <Image
              src={b.src}
              alt={ariaHidden ? "" : b.name}
              width={Math.round((b.h * b.src.width) / b.src.height)}
              height={b.h}
              loading="eager"
              className={markClass}
              draggable={false}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * The brand strip: A clean, seamless full-bleed ribbon of partner brand marks.
 */
// Copies of the row side by side, each sliding its own width. At every point
// of the loop the copies to the right of the first must still reach past the
// screen's edge, so together they need to be wider than the screen: two
// (1,524px each on a desktop) ran out on anything wider than one row, and
// from about 1,540px the end of the strip crossed the screen, leaving empty
// black for up to two thirds of the loop. Four cover screens to ~4,500px.
const COPIES = 4;

// A server component: the strip scrolls by CSS (globals.css, .marquee),
// which also pauses it on hover and stops it under reduced motion, so there
// is nothing here to hydrate.
export function CreditsRoll() {
  const duration = { "--marquee-duration": "32s" } as React.CSSProperties;
  return (
    <section className="marquee relative overflow-hidden border-y border-[color:var(--rule)] bg-black py-2 md:py-3">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-black to-transparent md:w-36" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-black to-transparent md:w-36" />
      <div className="flex overflow-hidden">
        {Array.from({ length: COPIES }, (_, i) => (
          <div key={i} className="marquee-track flex shrink-0" style={duration}>
            <Row ariaHidden={i > 0} />
          </div>
        ))}
      </div>
    </section>
  );
}
