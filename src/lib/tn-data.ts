import { films } from "@/lib/films";
import { PLATFORM_LABEL, published } from "@/lib/published";
import { servicesList, type ServiceIconName } from "@/lib/services-data";
import { splitHighlight } from "@/lib/tn";
import type { CaseCard, ServiceFace } from "@/components/tn/home/Reels";

/**
 * The pages' data, built on the server from the site's own files, so each
 * page's script carries only the fields it draws.
 */

export type FeedItem = { thumb: string; handle: string; platform: string };

/** The eight films' published stills, as a phone's feed. */
export function feedItems(): FeedItem[] {
  return films
    .filter((f) => f.poster && f.post)
    .map((f) => ({ thumb: f.poster!, handle: f.post!.handle, platform: PLATFORM_LABEL[f.post!.platform] }));
}

export type FilmCardData = {
  slug: string;
  index: number;
  client: string;
  title: string;
  year: string;
  poster?: string;
  figure: string;
  rest: string;
  summary: string;
  categories: string[];
  metrics: { label: string; value: string }[];
};

export function filmCards(): FilmCardData[] {
  return films.map((f) => {
    const { figure, rest } = splitHighlight(f.highlight);
    return {
      slug: f.slug,
      index: f.index,
      client: f.client,
      title: f.title,
      year: f.year,
      poster: f.poster,
      figure,
      rest,
      summary: f.summary,
      categories: f.categories,
      metrics: f.metrics,
    };
  });
}

export type LibraryPost = {
  id: string;
  client: string;
  title: string;
  platform: string;
  url: string;
  thumb: string;
  vertical: boolean;
  posted: string;
};

/** Everything published, newest first, trimmed to what a tile shows. */
export function libraryPosts(): LibraryPost[] {
  return [...published]
    .sort((a, b) => (a.posted < b.posted ? 1 : a.posted > b.posted ? -1 : 0))
    .map((p) => ({
      id: p.id,
      client: p.client,
      title: p.title.replace(/\s+/g, " ").trim().slice(0, 90),
      platform: PLATFORM_LABEL[p.platform],
      url: p.url,
      thumb: p.thumb,
      vertical: p.vertical,
      posted: p.posted,
    }));
}

export type ServiceCardData = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  features: string[];
  stats: { value: string; label: string }[];
  image: string;
  icon: ServiceIconName;
};

/** The four services, as the services page's cards draw them. */
export function serviceCards(): ServiceCardData[] {
  return servicesList.map((s) => ({
    slug: s.slug,
    title: s.shortTitle,
    tagline: s.tagline,
    description: s.description,
    features: s.features,
    stats: s.stats,
    image: s.imageUrl,
    icon: s.iconName,
  }));
}

/** The four services as the turning box's faces. */
export function serviceFaces(): ServiceFace[] {
  return servicesList.map((s) => ({ slug: s.slug, title: s.shortTitle, tagline: s.tagline, icon: s.iconName }));
}

/** The eight results as the dealt deck's cards. */
export function caseCards(): CaseCard[] {
  return filmCards().map((f) => ({ slug: f.slug, client: f.client, figure: f.figure, rest: f.rest }));
}
