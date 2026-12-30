import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { Held } from "@/components/tn/Held";
import { Reveal } from "@/components/tn/Reveal";
import { longDate } from "@/lib/clip";
import { took, type End, type Pair as Two } from "@/lib/results";
import { cn } from "@/lib/utils";

/**
 * One account at two moments: the day the work began in the dark, and now
 * with the lights up, each with its date, its count and a picture of the page
 * itself. The needle's lean parts them. The light opens after the dark, so
 * they are read in the order they happened (globals.css, "before and after").
 */
export function Pair({ pair, from, className }: { pair: Two; from: string; className?: string }) {
  const { before, after, counted } = pair;
  const time = took(pair);
  return (
    <div className={cn("ba", className)}>
      <Reveal kind="rise" className={cn("ba-then", before?.shot && "ba-then-shot")}>
        <div className="ba-says">
          <p className="mono">Before</p>
          <p className="ba-count display">{before ? before.count : "?"}</p>
          <p className="ba-what">{counted}</p>
          <p className="ba-when">
            {before ? longDate(before.on) : "The month we started"}
            {before?.says && <span className="block">{before.says}</span>}
          </p>
        </div>
        <Page end={before} like={after.shot?.ratio} from={from} />
      </Reveal>

      <Reveal kind="wipe" delay={0.18} className="ba-now-room">
        <div className="ba-now lit">
          <div className="ba-says">
            <p className="mono">After</p>
            <p className="ba-count display">{after.count}</p>
            <p className="ba-what">{counted}</p>
            <p className="ba-when">
              {longDate(after.on)}
              {time && <span className="block">{time} later</span>}
            </p>
            {pair.also && (
              <dl className="ba-also">
                {pair.also.map((a) => (
                  <div key={a.label}>
                    <dt>{a.label}</dt>
                    <dd className="face">{a.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <Page end={after} from={from} />
        </div>
      </Reveal>
    </div>
  );
}

/** The top of the account's page that day, and the way to it; an empty one where there was none yet. */
function Page({ end, like = 1.6, from }: { end?: End; like?: number; from: string }) {
  if (!end?.shot)
    return (
      <div className="ba-page">
        <Empty ratio={like} />
        <p className="ba-source">{end ? "An empty page" : "Screenshot to come"}</p>
      </div>
    );
  return (
    <figure className="ba-page">
      <span className="ba-shot" style={{ aspectRatio: end.shot.ratio }}>
        <Image src={end.shot.src} alt={end.shot.alt} fill sizes="(max-width: 767px) 84vw, 400px" className="object-cover" />
      </span>
      <figcaption className="ba-source">
        <a href={end.source.url} target="_blank" rel="noopener noreferrer" data-track={from + "-source"}>
          {end.source.label} <span aria-hidden="true">&#8599;</span>
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}

/** A page with nothing on it: the shape the other one has now, before there was anything in it. */
function Empty({ ratio }: { ratio: number }) {
  const h = Math.round(390 / ratio);
  const banner = ratio < 1.5;
  const y = banner ? 92 : 16;
  return (
    <svg viewBox={`0 0 390 ${h}`} aria-hidden="true" className="ba-empty">
      <rect x="0.75" y="0.75" width="388.5" height={h - 1.5} rx="15" />
      {banner && <rect x="16" y="16" width="358" height="58" rx="9" />}
      <circle cx="52" cy={y + 36} r="36" />
      <g className="ba-bars">
        <rect x="106" y={y + 8} width="112" height="18" rx="4" />
        <rect x="106" y={y + 38} width="86" height="9" rx="4" />
        <rect x="106" y={y + 57} width="152" height="9" rx="4" />
        <rect x="16" y={y + 90} width="250" height="9" rx="4" />
      </g>
      <rect x="16" y={h - 56} width="358" height="40" rx="20" />
    </svg>
  );
}

/** The two counts alone, in a line: beside the form that asks for the call. */
export function PairLine({ pair }: { pair: Two }) {
  const { before, after, counted } = pair;
  if (!before) return null;
  return (
    <figure className="ba-line-room">
      <div className="ba-line">
        <p className="ba-line-then">
          <span className="sr-only">Before: </span>
          <span className="face">{before.count}</span>
        </p>
        <p className="ba-line-now lit">
          <span className="sr-only">After: </span>
          <span className="face">{after.count}</span>
          <span className="ba-line-what">
            {counted}
            <br />
            {took(pair)} later
          </span>
        </p>
      </div>
      <figcaption className="mt-3 text-[15px] leading-[1.45] text-[color:var(--ink-mid)]">
        <span className="font-medium text-[color:var(--ink)]">{pair.client}</span>. {pair.line}
      </figcaption>
      <Held note={pair.waiting} className="mt-3" />
    </figure>
  );
}

/** The same with its client's name over it, what was done in between, and the way to the whole story. */
export function NamedPair({ pair, from }: { pair: Two; from: string }) {
  return (
    <article>
      <Reveal kind="rise" className="flex flex-col justify-between gap-x-12 gap-y-3 md:flex-row md:items-end">
        <h2 className="display text-[length:var(--t-name)]">{pair.client}</h2>
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3 md:justify-end">
          <p className="max-w-[44ch] text-[17px] leading-[1.45] text-[color:var(--ink-soft)] [text-wrap:pretty]">{pair.line}</p>
          <CutLink href={"/film/" + pair.story} data-track={from + "-story"} className="slate-link text-[12.5px]">
            Read the story
            <span className="sr-only">: {pair.client}</span>
          </CutLink>
        </div>
      </Reveal>
      <Pair pair={pair} from={from} className="mt-6 md:mt-7" />
      <Held note={pair.waiting} className="mt-4" />
    </article>
  );
}
