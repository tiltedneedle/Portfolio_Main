import Image, { type StaticImageData } from "next/image";

// The marks by their public address and their own size in pixels, so the
// image loader finds their small copies (scripts/display-copies.mjs): an
// imported file would arrive under a build-hashed address it cannot know.
const logo = (src: string, width: number, height: number): StaticImageData => ({ src, width, height });
const tjb = logo("/logos/white/tjb.png", 1188, 916);
const astonMartin = logo("/logos/white/aston-martin.png", 3762, 1488);
const koenigsegg = logo("/logos/white/koenigsegg.png", 816, 874);
const jetex = logo("/logos/white/jetex.png", 436, 148);
const youmiBeauty = logo("/logos/white/youmi-beauty.png", 167, 56);
const euroeyes = logo("/logos/white/euroeyes.png", 178, 37);
const ohana = logo("/logos/white/ohana.png", 116, 124);
const shafikGabr = logo("/logos/white/shafik-gabr.png", 176, 91);

// The same marks and heights as the live site's strip. The only brand assets
// are white PNGs cut for a dark ground, and the room is one, so they are
// shown as they are, a little dimmed until pointed at.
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

const COPIES = 4;
const mark = "max-w-[170px] object-contain opacity-70 transition-opacity duration-300 hover:opacity-100";

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="marquee-track flex shrink-0 items-center" aria-hidden={hidden || undefined} style={{ ["--marquee-duration" as string]: "36s" }}>
      {brands.map((b) => (
        <li key={b.name} className="flex h-16 items-center justify-center px-8 md:h-20 md:px-12">
          {typeof b.src === "string" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.src} alt={hidden ? "" : b.name} style={{ height: b.h, width: "auto" }} className={mark} draggable={false} />
          ) : (
            <Image src={b.src} alt={hidden ? "" : b.name} width={Math.round((b.h * b.src.width) / b.src.height)} height={b.h} loading="eager" className={mark} draggable={false} />
          )}
        </li>
      ))}
    </ul>
  );
}

/** The brand strip, sliding; it pauses under the pointer and stops under reduced motion. */
export function LogoStrip() {
  return (
    <section data-track-section="logos" aria-label="Brands" className="marquee relative overflow-hidden border-y border-[color:var(--rule)] py-2">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[color:var(--stage)] to-transparent md:w-32" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[color:var(--stage)] to-transparent md:w-32" />
      <div className="flex w-max">
        {Array.from({ length: COPIES }, (_, k) => (
          <Row key={k} hidden={k > 0} />
        ))}
      </div>
    </section>
  );
}
