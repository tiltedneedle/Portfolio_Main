"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Kicker, LastWord } from "@/components/tn/Needle";
import { PlayMark } from "@/components/tn/PlayMark";
import { usePlay } from "@/components/tn/Screening";
import { bill, longDate, type Film } from "@/lib/clip";
import type { LibraryFilm } from "@/lib/tn-data";
import { cn } from "@/lib/utils";

const ALL = "All clients";
/** How many at first, and how many more each time: whole rows on a wide screen. */
const PAGE = { tall: 18, wide: 9 };

/** As the player takes it. */
const filmOf = (f: LibraryFilm): Film | undefined =>
  f.videoId ? { id: f.videoId, title: f.title, wide: f.wide, still: f.thumb, client: f.client, story: f.story, out: f.platform + ", " + longDate(f.posted) } : undefined;

/** The client the address asks for, by the slug of their story: how a case study links to the rest of their films. */
const askedFor = () => new URLSearchParams(window.location.search).get("client");
const never = () => () => {};

/**
 * The films, client by client: pick a shape and whose they are, and press one
 * to watch it here, or where it was published when it cannot play here.
 */
export function Library({ films }: { films: LibraryFilm[] }) {
  const [wide, setWide] = useState(false);
  const asked = useSyncExternalStore(never, askedFor, () => null);
  const [picked, setPicked] = useState<string | null>(null);
  const client = picked ?? films.find((f) => asked && f.story === asked)?.client ?? ALL;
  const [pages, setPages] = useState(1);
  const play = usePlay();

  const inShape = useMemo(() => films.filter((f) => f.wide === wide), [films, wide]);
  const clients = useMemo(() => {
    const count = new Map<string, number>();
    for (const f of inShape) count.set(f.client, (count.get(f.client) ?? 0) + 1);
    return [...count];
  }, [inShape]);

  // a client with nothing in the other shape gives way to all of them
  const whose = clients.some(([name]) => name === client) ? client : ALL;
  const list = whose === ALL ? inShape : inShape.filter((f) => f.client === whose);
  const page = wide ? PAGE.wide : PAGE.tall;
  const visible = list.slice(0, pages * page);

  return (
    <section id="library" data-track-section="library" className="scroll-mt-3 border-t border-[color:var(--rule)]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <div className="grid grid-cols-1 items-end gap-x-8 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Kicker>Client by client</Kicker>
            <h2 className="display mt-7 text-[clamp(56px,7.6vw,136px)]">
              <LastWord text="The library." />
            </h2>
          </div>
          <p className="max-w-[36ch] text-[18px] leading-[1.55] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[20px] lg:col-span-4 lg:col-start-9 lg:pb-3">
            Films we have published for clients, each one listed once. Choose a client, or press a film to watch it.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 md:mt-14 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
          <Choices
            label="Filter by client"
            track="library-filter"
            options={[[ALL, inShape.length], ...clients]}
            value={whose}
            onChange={(name) => {
              setPicked(name);
              setPages(1);
            }}
          />
          <Choices
            label="Shape of film"
            track="library-shape"
            options={[["Vertical"], ["Landscape"]]}
            value={wide ? "Landscape" : "Vertical"}
            onChange={(name) => {
              setWide(name === "Landscape");
              setPages(1);
            }}
            className="shrink-0"
          />
        </div>
        <p role="status" className="sr-only">
          Showing {visible.length} of {list.length} films
        </p>

        <ul className={cn("mt-9 grid gap-x-3 gap-y-8 md:mt-12 md:gap-x-5 md:gap-y-12", wide ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6", pages === 1 && (wide ? "max-sm:[&>li:nth-child(n+6)]:hidden" : "max-sm:[&>li:nth-child(n+11)]:hidden"))}>
          {visible.map((f) => (
            <li key={f.id}>
              <Tile
                film={f}
                onPlay={() => {
                  const film = filmOf(f);
                  // on through whatever is chosen, not just what is showing
                  if (film) play(film, bill(list.map(filmOf)));
                }}
              />
            </li>
          ))}
        </ul>

        {visible.length < list.length && (
          <div className="mt-12 flex justify-center md:mt-16">
            <button type="button" onClick={() => setPages((n) => n + 1)} data-track="library-more" className="pill pill-outline px-7 py-4">
              Show more films
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/** A row of choices, one of them on. On a phone it slides. */
function Choices({ label, track, options, value, onChange, className }: { label: string; track: string; options: (readonly [string, number?])[]; value: string; onChange: (name: string) => void; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("flex gap-2 max-md:-mx-5 max-md:overflow-x-auto max-md:px-5 max-md:py-1 max-md:[scrollbar-width:none] md:flex-wrap max-md:[&::-webkit-scrollbar]:hidden", className)}>
      {options.map(([name, n]) => (
        <button
          key={name}
          type="button"
          aria-pressed={value === name}
          data-track={track}
          onClick={() => onChange(name)}
          className={cn("pill shrink-0 whitespace-nowrap px-4 py-2.5 text-[11px] pointer-coarse:px-[18px] pointer-coarse:py-4", value === name ? "pill-solid" : "pill-outline")}
        >
          {name} {n != null && <span className="tabular opacity-70">{n}</span>}
        </button>
      ))}
    </div>
  );
}

function Tile({ film, onPlay }: { film: LibraryFilm; onPlay: () => void }) {
  // some went out with nothing but hashtags: those go by the client's name
  const name = film.title ? `${film.title}, ${film.client}` : `A film for ${film.client}`;
  const inside = (
    <>
      <span className={cn("block", film.wide ? "still !aspect-video" : "reel")}>
        <Thumb film={film} />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.5)] via-[rgba(0,0,0,0)_38%] to-transparent" />
        <PlayMark away={!film.videoId} className="absolute bottom-3 left-3 h-9 w-9 [&_svg]:h-[14px] [&_svg]:w-[14px]" />
      </span>
      <span className="mt-3.5 line-clamp-3 break-words text-[15px] font-medium leading-[1.3] text-[color:var(--ink)] [text-wrap:pretty] md:text-[16px]">{film.title || film.client}</span>
      {film.title && <span className="mono mt-1.5 block text-[10.5px]">{film.client}</span>}
    </>
  );
  return film.videoId ? (
    <button type="button" onClick={onPlay} data-track="library-post" aria-label={`Play: ${name}`} className="group block w-full text-left">
      {inside}
    </button>
  ) : (
    <a href={film.url} target="_blank" rel="noopener noreferrer" data-track="library-post" aria-label={`${name}, on ${film.platform} (opens in a new tab)`} className="group block">
      {inside}
    </a>
  );
}

/** A film's picture, or a plain tile with the client's name should it fail. */
function Thumb({ film }: { film: LibraryFilm }) {
  const [dead, setDead] = useState(false);
  if (dead)
    return (
      <span className="absolute inset-0 grid place-items-center p-3 text-center">
        <span className="mono text-[color:var(--ink-mid)]">{film.client}</span>
      </span>
    );
  return (
    <Image
      src={film.thumb}
      alt=""
      fill
      onError={() => setDead(true)}
      sizes={film.wide ? "(max-width: 767px) 48vw, 31vw" : "(max-width: 767px) 28vw, (max-width: 1023px) 32vw, 16vw"}
      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
    />
  );
}
