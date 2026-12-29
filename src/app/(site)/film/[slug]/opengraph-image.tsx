import { ImageResponse } from "next/og";
import { INK, MID, RULE, STAGE, TALLY, SlateRow, Stripe, ogFonts } from "@/lib/og";
import { stories, storyBySlug } from "@/lib/stories";

/**
 * Each case study's share card, in the same slate as the home card: whose
 * story it is, their field and place, and the story in a line.
 *
 * Drawn only from the story's own record, never from the address: an unknown
 * slug gets a 404 (and dynamicParams is off, so only the ones there are get
 * built).
 */
export const alt = "A Tilted Needle case study: the client and the story in a line.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

/** Two balanced lines for a longer name; one line when it is short. */
function nameLines(name: string): string[] {
  const words = name.toUpperCase().split(" ");
  if (name.length <= 16 || words.length < 2) return [words.join(" ")];
  let best: string[] = [name.toUpperCase()];
  let bestLongest = Infinity;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const longest = Math.max(...lines.map((l) => l.length));
    if (longest < bestLongest) {
      best = lines;
      bestLongest = longest;
    }
  }
  return best;
}

export default async function StoryCard({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = storyBySlug(slug);
  if (!story) return new Response("Not found", { status: 404 });

  const lines = nameLines(story.client);
  const n = story.client.length;
  const nameSize = lines.length > 1 ? 128 : n <= 10 ? 236 : n <= 13 ? 176 : 164;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: STAGE,
          padding: "44px 72px 48px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <Stripe />
          <div style={{ display: "flex", flexDirection: "column", borderTop: `1px solid ${RULE}`, borderBottom: `1px solid ${RULE}`, padding: "14px 0" }}>
            <SlateRow left={["PROD.", "TILTED NEEDLE"]} right={["CASE STUDY", [story.field, story.place].filter(Boolean).join(", ").toUpperCase()]} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {lines.map((line) => (
            <div key={line} style={{ fontFamily: "Display", fontSize: nameSize, lineHeight: 0.86, color: INK, letterSpacing: "0.01em", display: "flex", whiteSpace: "nowrap" }}>
              {line}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 60, borderTop: `1px solid ${RULE}`, paddingTop: 22 }}>
          <div style={{ fontFamily: "Serif", fontSize: 40, lineHeight: 1.05, color: INK, display: "flex", maxWidth: 760 }}>{story.line}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: "Mono", fontSize: 18, letterSpacing: "0.12em", color: MID, whiteSpace: "nowrap" }}>
            <div style={{ width: 10, height: 10, borderRadius: 999, background: TALLY, display: "flex" }} />
            LONDON · DUBAI
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
