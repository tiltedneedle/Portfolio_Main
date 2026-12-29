import { ImageResponse } from "next/og";
import { HERO } from "@/lib/home-copy";
import { INK, MID, RULE, STAGE, TALLY, SlateRow, Stripe, ogFonts } from "@/lib/og";

export const alt = "Tilted Needle. " + HERO.title.join(" ");
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// "A bigger stage.": the last word drops to the serif, as it does on the page.
const [ONE, TWO] = HERO.title;
const CUT = TWO.lastIndexOf(" ");

// The home page's line on a slate. The colours, faces, stripe and slate rows
// live in lib/og, shared with each case study's card
// (app/(site)/film/[slug]/opengraph-image).
export default async function OpengraphImage() {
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
          <div style={{ display: "flex", flexDirection: "column", gap: 10, borderTop: `1px solid ${RULE}`, borderBottom: `1px solid ${RULE}`, padding: "14px 0" }}>
            <SlateRow left={["PROD.", "TILTED NEEDLE"]} right={["REEL", "2026"]} />
            <SlateRow left={["SCENE", "01"]} right={["TAKE", "01"]} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Display", fontSize: 158, lineHeight: 0.86, color: INK, letterSpacing: "0.01em", display: "flex", whiteSpace: "nowrap" }}>{ONE.toUpperCase()}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 30 }}>
            <div style={{ fontFamily: "Display", fontSize: 158, lineHeight: 0.92, color: INK, letterSpacing: "0.01em", display: "flex", whiteSpace: "nowrap" }}>{TWO.slice(0, CUT).toUpperCase()}</div>
            <div style={{ fontFamily: "Serif", fontSize: 168, lineHeight: 0.86, color: INK, display: "flex" }}>{TWO.slice(CUT + 1)}</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderTop: `1px solid ${RULE}`, paddingTop: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontFamily: "Mono", fontSize: 20, letterSpacing: "0.12em", color: INK }}>
            <div style={{ display: "flex" }}>CONTENT &amp; PERSONAL BRANDING</div>
            <div style={{ display: "flex", color: MID }}>FOR FOUNDERS AND BRANDS</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: "Mono", fontSize: 18, letterSpacing: "0.12em", color: MID }}>
            <div style={{ width: 10, height: 10, borderRadius: 999, background: TALLY, display: "flex" }} />
            LONDON · DUBAI
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
