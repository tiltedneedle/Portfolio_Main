"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { LibraryPost } from "@/lib/tn-data";
import { cn } from "@/lib/utils";

const PAGE = 36;

/**
 * Everything published, as one board: filter by who it was made for, and a
 * tile opens the post where it lives.
 */
export function Library({ posts }: { posts: LibraryPost[] }) {
  const [client, setClient] = useState<string>("All");
  const [shown, setShown] = useState(PAGE);

  const clients = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of posts) count.set(p.client, (count.get(p.client) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1]);
  }, [posts]);

  const list = client === "All" ? posts : posts.filter((p) => p.client === client);
  const visible = list.slice(0, shown);

  return (
    <section id="library" data-track-section="library" className="scroll-mt-24 border-t border-[color:var(--rule)]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="mono">Everything published</p>
            <h2 className="display mt-5 text-[clamp(48px,7.4vw,128px)]">The library.</h2>
            <p className="lede mt-6">The contact sheet. Everything Tilted Needle has published, laid out on one board.</p>
          </div>
          <p className="mono tabular text-[color:var(--ink-mid)]">
            {list.length} of {posts.length} posts
          </p>
        </div>

        <div role="group" aria-label="Filter by client" className="mt-10 flex flex-wrap gap-2">
          {[["All", posts.length] as const, ...clients].map(([name, n]) => (
            <button
              key={name}
              type="button"
              aria-pressed={client === name}
              data-track={"library-filter"}
              onClick={() => {
                setClient(name);
                setShown(PAGE);
              }}
              className={cn(
                "pill px-4 py-2.5 text-[11px]",
                client === name ? "pill-solid" : "pill-outline"
              )}
            >
              {name} <span className="tabular opacity-70">{n}</span>
            </button>
          ))}
        </div>

        <ul className="mt-10 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:gap-3.5 lg:grid-cols-6">
          {visible.map((p) => (
            <li key={p.id}>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                data-track="library-post"
                className="panel group relative block aspect-[9/16] overflow-hidden rounded-[12px]"
              >
                <Thumb post={p} />
                <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[rgba(0,0,0,0.88)] via-transparent to-transparent p-2.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="line-clamp-3 text-[12px] font-medium leading-snug text-[color:var(--ink)]">{p.title}</span>
                  <span className="mt-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.08em] text-[color:var(--ink-soft)]">
                    {p.client} &middot; {p.platform}
                  </span>
                </span>
                <span className="sr-only">
                  {p.title}, {p.client} on {p.platform} (opens in a new tab)
                </span>
              </a>
            </li>
          ))}
        </ul>

        {shown < list.length && (
          <div className="mt-12 flex justify-center">
            <button type="button" onClick={() => setShown((n) => n + PAGE)} data-track="library-more" className="pill pill-outline px-7 py-3.5">
              Show more <span className="tabular opacity-70">{list.length - shown}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * A tile's picture. YouTube drops some Shorts' 9:16 still ("oardefault"); the
 * 16:9 one always exists, so a tile falls back to it, laid over a blurred copy,
 * and to a plain slate with the client's name if that fails too.
 */
function Thumb({ post }: { post: LibraryPost }) {
  const [src, setSrc] = useState(post.thumb);
  const [vertical, setVertical] = useState(post.vertical);
  const [dead, setDead] = useState(false);
  const fail = () => {
    if (src.includes("i.ytimg.com/vi/") && !src.endsWith("/mqdefault.jpg")) {
      setSrc(src.replace(/\/[a-z0-9_]+\.(jpg|webp)$/i, "/mqdefault.jpg"));
      setVertical(false);
    } else setDead(true);
  };
  if (dead)
    return (
      <span className="absolute inset-0 grid place-items-center p-3 text-center">
        <span className="mono text-[color:var(--ink-mid)]">{post.client}</span>
      </span>
    );
  return vertical ? (
    <Image src={src} alt="" fill onError={fail} sizes="(max-width: 640px) 32vw, (max-width: 1024px) 24vw, 15vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
  ) : (
    <>
      <Image src={src} alt="" fill onError={fail} sizes="15vw" className="scale-125 object-cover opacity-60 blur-md" />
      <Image src={src} alt="" fill onError={fail} sizes="(max-width: 640px) 32vw, 15vw" className="object-contain" />
    </>
  );
}
