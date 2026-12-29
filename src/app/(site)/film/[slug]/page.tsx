import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { StoryPage } from "@/components/tn/work/StoryPage";
import { pageMeta } from "@/lib/page-meta";
import { nextStory, stories, storyBySlug } from "@/lib/stories";
import { breadcrumbSchema } from "@/lib/structured-data";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const story = storyBySlug(slug);
  if (!story) return {};
  // The card's picture is this segment's own opengraph-image.
  return pageMeta({
    title: story.client + " | Case study | Tilted Needle",
    description: story.line + " " + story.context,
    path: "/film/" + story.slug,
    homeCard: false,
  });
}

/** A case study (components/tn/work/StoryPage). It keeps the address the film pages had. */
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = storyBySlug(slug);
  if (!story) notFound();
  return (
    <>
      <StoryPage story={story} next={nextStory(story)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Work", path: "/work" },
          { name: story.client, path: `/film/${story.slug}` },
        ])}
      />
    </>
  );
}
