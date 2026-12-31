import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CutOverlay } from "@/components/room/CutOverlay";
import { Tracker } from "@/components/track/Tracker";
import { storeWritable } from "@/lib/track/kept";
import { MotionProvider } from "@/components/MotionProvider";
import { JsonLd } from "@/components/JsonLd";
import { WHO } from "@/lib/home-copy";
import { organizationSchema, websiteSchema } from "@/lib/structured-data";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Four faces, all vendored as woff2 so the build needs no network, all SIL OFL,
// the same four the studio's site has always used, in the same roles:
// condensed display, quiet body, serif italic accent, mono readouts.
//
// Each declares a `--font-*-face` variable; globals.css maps those into the
// Tailwind theme (`--font-display` etc). The two names are deliberately
// different so the theme variable never references itself.
const display = localFont({
  src: "./fonts/big-shoulders-display-var.woff2",
  weight: "300 900",
  style: "normal",
  variable: "--font-display-face",
  display: "swap",
  adjustFontFallback: "Arial",
});

const sans = localFont({
  src: "./fonts/instrument-sans-var.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-sans-face",
  display: "swap",
  adjustFontFallback: "Arial",
});

const serif = localFont({
  src: "./fonts/instrument-serif-italic.woff2",
  weight: "400",
  style: "italic",
  variable: "--font-serif-face",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const mono = localFont({
  src: "./fonts/jetbrains-mono-var.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-mono-face",
  display: "swap",
  adjustFontFallback: "Arial",
});

// The brand's own title. The description is the studio in a sentence, as the
// footer says it (lib/home-copy).
const TITLE = "Tilted Needle | Cut for the scroll";
const DESCRIPTION = WHO;

export const metadata: Metadata = {
  // The same address robots.txt, the sitemap and the structured data use.
  // Hardcoding tiltedneedle.com sent every canonical link and share card to
  // the old Squarespace site while the domain still pointed there, so link
  // previews had no image. On Vercel this follows the project's production
  // domain by itself, which is now www.tiltedneedle.com.
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  authors: [{ name: "Tilted Needle" }],
  keywords: [
    "viral content",
    "short-form video",
    "video editing studio",
    "social media marketing",
    "TikTok agency",
    "content creation",
    "brand growth",
    "video production",
  ],
  // Indexing is the default, so no "index, follow": every page inherits this,
  // and on the 404 it sat beside Next's own noindex as a contradiction. What
  // is left lets results show the films' large stills and full snippets.
  robots: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "Tilted Needle",
    locale: "en_GB",
    type: "website",
    // images come from src/app/opengraph-image.tsx
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  // This list replaces the icon file conventions rather than adding to them,
  // so app/apple-icon.png has to be named here or it is never linked.
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "256x256", type: "image/x-icon" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0b0b0c",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the page-change wipe (lib/cut.ts) sets
    // data-wipe on <html>, and a wipe can still be running as React hydrates.
    // en-GB, as the share cards and structured data already say: a screen
    // reader picks its voice and spellings from this.
    // data-scroll-behavior: globals.css makes scrolling smooth (for the
    // in-page links), and since Next 16 the router leaves that on through
    // route changes unless told otherwise, so Back put a visitor at the top
    // and then scrolled them down to where they had been, a second and a half
    // of travel through the whole page. With it, the router's own scrolling
    // is instant again; in-page links stay smooth.
    <html
      lang="en-GB"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable} ${serif.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <div className="paper" aria-hidden="true" />
        <MotionProvider>{children}</MotionProvider>
        <CutOverlay />
        <Tracker kept={storeWritable()} />
        <JsonLd data={[organizationSchema, websiteSchema]} />
      </body>
    </html>
  );
}
