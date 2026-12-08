import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilmDetail } from "@/components/tn/work/FilmDetail";
import { JsonLd } from "@/components/JsonLd";
import { filmBySlug, films, nextFilm } from "@/lib/films";
import { PLATFORM_LABEL } from "@/lib/published";
import { filmCards } from "@/lib/tn-data";
import { pageMeta } from "@/lib/page-meta";
import { breadcrumbSchema } from "@/lib/structured-data";

export function generateStaticParams() {
  return films.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const film = filmBySlug(slug);
  if (!film) return {};
  const title = film.title + " | " + film.client + " | Tilted Needle";
  // The card's picture is this segment's own opengraph-image (the film's slate).
  return pageMeta({ title, description: film.summary, path: "/film/" + film.slug, type: "video.other", homeCard: false });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const film = filmBySlug(slug);
  if (!film) notFound();
  const cards = filmCards();
  const card = cards.find((c) => c.slug === film.slug)!;
  const next = cards.find((c) => c.slug === nextFilm(film).slug)!;
  return (
    <>
      <FilmDetail
        film={card}
        next={next}
        embedId={film.embedId}
        post={film.post ? { url: film.post.url, platform: PLATFORM_LABEL[film.post.platform] } : undefined}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Our work", path: "/work" },
          { name: film.title, path: `/film/${film.slug}` },
        ])}
      />
    </>
  );
}
