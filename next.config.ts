import type { NextConfig } from "next";
import { SITE_URL, VERCEL_ALIAS } from "./src/lib/site";
import { APPLY_HOST, APPLY_URL } from "./src/lib/apply-host";

// Applied to every response. No CSP here: the calendar on /book-a-call and
// the remote video/image hosts would need a broad policy to work, and a broad
// CSP gives a false sense of safety. Add one deliberately if the embed is ever
// replaced.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    // browsing-topics, not interest-cohort: FLoC was withdrawn, and Chrome
    // logs an "unrecognized feature" error for it on every page.
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

// The old Squarespace site's addresses (its sitemap, 2026-10-09), sent to
// where that content lives now, so links and search results that point at
// tiltedneedle.com keep working once the domain moves to this site. Its
// /careers and / already match. Permanent: search engines carry the old
// pages' standing over to the new ones.
const OLD_SITE: Array<[string, string]> = [
  ["/home", "/"],
  ["/what-we-do", "/services"],
  ["/our-work", "/work"],
  ["/new-page", "/apply"], // "Work with us"
  ["/form", "/careers#apply"], // "Join our team": the application form
  ["/positions", "/careers#roles"],
  // one page per open role on the old site; the roles are listed on /careers
  ["/contentcreator", "/careers#roles"],
  ["/hrmanager", "/careers#roles"],
  ["/productionassistant", "/careers#roles"],
  ["/sales", "/careers#roles"],
  ["/scriptwriter", "/careers#roles"],
  ["/videographer", "/careers#roles"],
  ["/videographer-2", "/careers#roles"],
  // this site's own library page, folded into Our work
  ["/portfolio", "/work#library"],
];

// Pages of this site that have moved: each was folded into the page it now
// points at (December 2026).
const MOVED: Array<[string, string]> = [
  ["/book-demo", "/book-a-call"],
  ["/case-studies", "/work"],
  ["/story", "/about"],
];

// The vercel.app address served the whole site before the domain moved, so
// links to it are out there (Google had indexed none of it, 2026-10-12). Each
// of its pages already names its www twin as canonical; this makes it one
// site outright, path and query kept, and sends people with an old link to
// the real address. Only once the production address is somewhere else, or
// the alias would redirect to itself.
const ONE_HOST =
  new URL(SITE_URL).host === VERCEL_ALIAS
    ? []
    : [
        {
          source: "/:path*",
          has: [{ type: "host" as const, value: VERCEL_ALIAS }],
          destination: SITE_URL + "/:path*",
          permanent: true,
        },
      ];

// apply.tiltedneedle.com was a separate WordPress site (the budget question,
// an enquiry form, a referral form); it is now the funnel here, served ON
// that subdomain: the question at its root, the forms at /enquiry and
// /referral. The pages are /apply, /apply/enquiry and /apply/referral,
// reached by rewrites so the address bar stays on the subdomain; on www the
// same paths send people to it, so the funnel has one address (the one in
// the studio's bios, and the one Google sees). The old WordPress address of
// the enquiry form (/apply) lands on it; any other path on the subdomain,
// the question. Permanent, as with the old site's addresses.
//
// Redirects are checked before rewrites (the rewrites docs' order), so the
// subdomain's catch-all must leave the three funnel paths alone, or it
// would send /enquiry to the question before the rewrite could serve it.
// It leaves /_next and the site's files alone too: a page on the
// subdomain loads its scripts, fonts and images from the same host. A file
// is any path that ends in an extension, at any depth: since the pictures
// moved into folders (/display, /logos, 2026-12-19), a rule that let only
// top-level files through sent every picture on the subdomain to the page.
const ON_APPLY = { has: [{ type: "host" as const, value: APPLY_HOST }] };
const ON_WWW = { has: [{ type: "host" as const, value: new URL(SITE_URL).host }] };
const APPLY_REWRITES = [
  { source: "/", destination: "/apply", ...ON_APPLY },
  { source: "/enquiry", destination: "/apply/enquiry", ...ON_APPLY },
  { source: "/referral", destination: "/apply/referral", ...ON_APPLY },
];
const APPLY_REDIRECTS = [
  { source: "/apply", destination: APPLY_URL + "/enquiry", permanent: true, ...ON_APPLY },
  {
    source: "/:path((?!enquiry$|referral$|_next/|api/|.*\\.[a-z0-9]+$).+)",
    destination: APPLY_URL,
    permanent: true,
    ...ON_APPLY,
  },
  // Only on the production address: on localhost and on a preview build the
  // funnel is served where it is, so trying it never lands on production.
  { source: "/apply", destination: APPLY_URL, permanent: true, ...ON_WWW },
  { source: "/apply/enquiry", destination: APPLY_URL + "/enquiry", permanent: true, ...ON_WWW },
  { source: "/apply/referral", destination: APPLY_URL + "/referral", permanent: true, ...ON_WWW },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async rewrites() {
    return { beforeFiles: APPLY_REWRITES, afterFiles: [], fallback: [] };
  },
  async redirects() {
    // The hosts first, so an old path on an old host is one hop to www and
    // then the old-site rule there, not a relative hop on the old host first.
    return [...ONE_HOST, ...APPLY_REDIRECTS, ...[...OLD_SITE, ...MOVED].map(([source, destination]) => ({ source, destination, permanent: true }))];
  },
  images: {
    // No picture goes through Vercel's image optimizer. Its monthly allowance
    // of transformations is counted across the whole account, and on
    // 2026-12-18 the account ran out: every size not already cached came back
    // 402 for the rest of the cycle. The loader serves every picture from
    // copies made in the repo (scripts/display-copies.mjs).
    loader: "custom",
    loaderFile: "./src/lib/image-loader.mjs",
    // Nothing asks the optimizer for anything now; these keep its address
    // closed to all but the shapes the site uses, with the query string fixed,
    // should anything ever call it directly.
    remotePatterns: [
      // stills for the published work: YouTube's, and the studio's own cache
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/*/oardefault.jpg", search: "" },
      // what scripts/published.mjs falls back to for long-form videos
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/*/maxresdefault.jpg", search: "" },
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/*/sddefault.jpg", search: "" },
      {
        protocol: "https",
        hostname: "tkmvuxjnfzbdpditvdbo.supabase.co",
        pathname: "/storage/v1/object/public/post-thumbnails/*",
        search: "",
      },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/(clips|logos|covers|display)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
