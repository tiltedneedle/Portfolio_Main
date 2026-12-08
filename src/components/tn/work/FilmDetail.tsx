"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { EmbedModal } from "@/components/room/EmbedModal";
import type { FilmCardData } from "@/lib/tn-data";
import { trackEvent } from "@/lib/track/client";

const pad2 = (n: number) => (n < 10 ? "0" + n : String(n));

/**
 * One film: the reel on the left (it plays, where there is a public cut to
 * play), what came true on the right, and the next film at the foot.
 */
export function FilmDetail({
  film,
  next,
  embedId,
  post,
}: {
  film: FilmCardData;
  next: FilmCardData;
  embedId?: string;
  /** Where the published cut lives, for a film with no cut to play here. */
  post?: { url: string; platform: string };
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <section data-track-section="film" className="mx-auto grid max-w-[1600px] grid-cols-1 gap-14 px-5 pb-20 pt-28 md:px-10 md:pb-28 md:pt-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <CutLink href="/work" className="mono underline-draw" data-track="film-back">
            &larr; Our work
          </CutLink>
          <div className="enter-rise mx-auto mt-10 w-[min(400px,86vw)] lg:mx-0">
            <button
              type="button"
              disabled={!embedId}
              onClick={() => {
                setOpen(true);
                trackEvent("film-play");
              }}
              data-track="film-play"
              aria-label={embedId ? "Play the film" : film.title}
              className="reel group block w-full -rotate-[2.5deg] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] enabled:hover:rotate-0 enabled:hover:scale-[1.015] disabled:cursor-default"
            >
              {film.poster ? (
                <Image src={film.poster} alt="" fill loading="eager" fetchPriority="high" sizes="(max-width: 1024px) 86vw, 400px" className="object-cover" />
              ) : (
                <span className="absolute inset-0 bg-[color:var(--stage-3)]" />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.6)] to-transparent" />
              {embedId && (
                <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[color:var(--ink)] text-[color:var(--stage)] shadow-[0_14px_30px_-12px_rgba(0,0,0,0.9),0_0_40px_-8px_rgba(242,239,233,0.4)] transition-transform duration-500 group-hover:scale-110">
                  <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
                    <path d="M7 4.5v15a.6.6 0 0 0 .9.5l12-7.5a.6.6 0 0 0 0-1L7.9 4a.6.6 0 0 0-.9.5Z" />
                  </svg>
                </span>
              )}
              <span className="mono absolute bottom-4 left-4 text-[color:var(--ink)]">{embedId ? "Play the film" : film.year}</span>
            </button>
            {!embedId && post && (
              <p className="mono mt-6 flex items-center justify-between gap-4">
                <span className="text-[color:var(--ink-mid)]">Published cut</span>
                <a href={post.url} target="_blank" rel="noopener noreferrer" className="slate-link" data-track="film-open-post">
                  Open on {post.platform} &#8599;
                </a>
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-14">
          <p className="enter-rise mono">
            Film {pad2(film.index)} &middot; {film.year} &middot; {film.categories.join(" · ")}
          </p>
          <h1 className="display mt-6 text-[clamp(46px,12.2vw,128px)] lg:text-[clamp(68px,6.9vw,128px)]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="enter-mask block" style={{ animationDelay: "0.06s" }}>
                {film.client}
              </span>
            </span>
          </h1>
          <p className="enter-rise mono-lg mt-5 text-[color:var(--ink-mid)]" style={{ animationDelay: "0.12s" }}>
            {film.title}
          </p>

          <div className="enter-rise mt-12 border-t border-[color:var(--rule)] pt-10" style={{ animationDelay: "0.2s" }}>
            <p className="mono">What came true</p>
            <p className="face mt-4 text-[clamp(64px,9.6vw,168px)] leading-[0.86] text-[color:var(--ink)]">{film.figure || film.rest}</p>
            {film.figure && <p className="mt-4 text-[clamp(20px,2vw,30px)] leading-snug text-[color:var(--ink)]">{film.rest}</p>}
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-x-8 border-t border-[color:var(--rule)] pt-8">
            {film.metrics.map((m) => (
              <div key={m.label}>
                <dt className="mono text-[color:var(--ink-mid)]">{m.label}</dt>
                <dd className="face tabular mt-2 text-[clamp(34px,4.4vw,72px)] leading-none text-[color:var(--ink)]">{m.value}</dd>
              </div>
            ))}
          </dl>

          <p className="lede mt-12">{film.summary}</p>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            {embedId && (
              <button type="button" onClick={() => setOpen(true)} data-track="film-play-button" className="pill pill-solid px-7 py-4">
                Play the film
              </button>
            )}
            <CutLink href="/apply" className="pill pill-outline px-7 py-4" data-track="film-work-with-us">
              Work with us
            </CutLink>
          </div>
        </div>
      </section>

      <section data-track-section="next-film" className="border-t border-[color:var(--rule)]">
        <CutLink href={"/film/" + next.slug} label={next.client} data-track="film-next" className="group mx-auto flex max-w-[1600px] items-center justify-between gap-8 px-5 py-14 md:px-10 md:py-20">
          <span>
            <span className="mono block">Next film</span>
            <span className="display mt-4 block text-[clamp(40px,7vw,120px)] transition-transform duration-500 group-hover:translate-x-2">{next.client}</span>
            <span className="mono mt-4 block text-[color:var(--ink-mid)]">
              {next.figure} {next.rest}
            </span>
          </span>
          {next.poster && (
            <span className="reel relative hidden w-[150px] shrink-0 rotate-[5deg] transition-transform duration-700 group-hover:rotate-0 sm:block md:w-[190px]">
              <Image src={next.poster} alt="" fill sizes="190px" className="object-cover" />
            </span>
          )}
        </CutLink>
      </section>

      <EmbedModal videoId={embedId ?? null} title={film.title} open={open} onClose={close} />
    </>
  );
}
