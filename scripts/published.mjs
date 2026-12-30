// Export the studio's published index from the ops database into
// src/lib/published.json (the library on /work). Read-only against the
// database.
//
//   node scripts/published.mjs
//
// Needs the ops app's .env.local (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY)
// at ../Tilted Needle/.env.local, or the same two variables in the environment.
// Keeps only durable stills: YouTube's own, or the studio's cached copy in the
// post-thumbnails bucket. Signed Instagram and TikTok CDN links expire.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const here = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const site = resolve(here, "../src/lib");
const opsEnv = resolve(here, "../../Tilted Needle/.env.local");

function env(name) {
  if (process.env[name]) return process.env[name];
  const line = readFileSync(opsEnv, "utf8").split("\n").find((l) => l.startsWith(name + "="));
  return line ? line.slice(name.length + 1).trim().replace(/^["']|["']$/g, "") : "";
}

const url = env("NEXT_PUBLIC_SUPABASE_URL");
const key = env("SUPABASE_SECRET_KEY");
const headers = { apikey: key, Authorization: "Bearer " + key };

const CLIENT = {
  "The Jet Business": "The Jet Business",
  "Ameerh Naran": "Ameerh Naran",
  "Euro Eyes London (LEC)": "EuroEyes",
  "EuroEyes Deutschland": "EuroEyes",
  "Frankie Mardell - Trilogy Jewellers": "Frankie Mardell",
  "Tilted Needle": "Tilted Needle",
  "Tilted Needle Team": "Tilted Needle",
  "Entree Bakery and Cafe": "Entree",
  yusufnik8: "Yusuf Nik",
  "Alex Evagora": "Alex Evagora",
  Delfinomayfair: "Delfino Mayfair",
  "Ohana Development": "Ohana Developments",
  "Ahmed Amwell": "Ahmed Amwell",
};

const ytId = (u) => {
  const m = u.match(/shorts\/([A-Za-z0-9_-]{11})/) || u.match(/[?&]v=([A-Za-z0-9_-]{11})/) || u.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
};
const durable = (u) => !!u && (u.includes("supabase.co/storage") || u.includes("i.ytimg.com"));

const res = await fetch(
  url + "/rest/v1/content_items?select=id,title,subject,produced_at,platform_posts(url,posted_at,thumbnail_url,accounts(platform_slug,handle,clients(name)))&limit=2000",
  { headers }
);
const items = await res.json();
if (!Array.isArray(items)) throw new Error(JSON.stringify(items).slice(0, 300));

const out = [];
for (const i of items) {
  for (const p of i.platform_posts || []) {
    const platform = p.accounts?.platform_slug;
    const client = CLIENT[p.accounts?.clients?.name] || p.accounts?.clients?.name || "";
    const videoId = platform === "youtube" || platform === "youtube_shorts" ? ytId(p.url) : null;
    let thumb = null;
    if (videoId && platform === "youtube_shorts") thumb = "https://i.ytimg.com/vi/" + videoId + "/oardefault.jpg";
    else if (durable(p.thumbnail_url)) thumb = p.thumbnail_url;
    else if (videoId) thumb = "https://i.ytimg.com/vi/" + videoId + "/maxresdefault.jpg";
    if (!thumb) continue;
    out.push({
      id: i.id.slice(0, 8) + "-" + platform,
      client,
      title: (i.title || "").trim(),
      subject: (i.subject || "").trim(),
      platform,
      handle: p.accounts?.handle || "",
      url: p.url,
      videoId,
      thumb,
      vertical: platform !== "youtube",
      posted: (p.posted_at || i.produced_at || "").slice(0, 10),
    });
  }
}
// An ordinary YouTube film can be upright too. YouTube then keeps a still in
// the film's own shape (oardefault), and its 16:9 one is the film between two
// dark sides. A wide film has only 16:9 ones, the sharpest of them
// maxresdefault, which not every film has. That one also stands in for a
// Short with no upright still: a tile shows the middle of it. A wide film
// without it has sddefault, half as wide, between two dark bands that
// scripts/display-copies.mjs takes off.
const answers = (u) => fetch(u, { method: "HEAD", signal: AbortSignal.timeout(15000) }).then((r) => r.ok, () => false);
const onYouTube = out.filter((p) => p.videoId);
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let p = onYouTube.shift(); p; p = onYouTube.shift()) {
      const at = "https://i.ytimg.com/vi/" + p.videoId + "/";
      if (await answers(at + "oardefault.jpg")) Object.assign(p, { vertical: true, thumb: at + "oardefault.jpg" });
      else if (await answers(at + "maxresdefault.jpg")) p.thumb = at + "maxresdefault.jpg";
      else if (await answers(at + "sddefault.jpg")) p.thumb = at + "sddefault.jpg";
    }
  })
);

// Drop entries whose still no longer answers. A Short that was deleted or
// made private keeps its row in the ops database, but YouTube stops serving
// its still (404) and refuses to embed it, so on the board it was an empty
// tile that opened a dead player (two of them, found 2026-10-09).
const alive = new Map();
const queue = [...new Set(out.map((p) => p.thumb))];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let u = queue.shift(); u; u = queue.shift()) {
      try {
        alive.set(u, (await fetch(u, { method: "HEAD", signal: AbortSignal.timeout(15000) })).ok);
      } catch {
        alive.set(u, true); // a network hiccup is not proof it is gone
      }
    }
  })
);
const gone = out.filter((p) => !alive.get(p.thumb));
for (const p of gone) console.log("dropped, still gone:", p.client, "|", p.title.slice(0, 50), "|", p.url);
out.splice(0, out.length, ...out.filter((p) => alive.get(p.thumb)));

out.sort((a, b) => (b.posted || "").localeCompare(a.posted || ""));
writeFileSync(resolve(site, "published.json"), JSON.stringify(out, null, 1) + "\n");

console.log("published:", out.length, "| library:", out.filter((p) => p.vertical).length);

// The stills' display copies: the site serves every still from one, and the
// build stops while any still has none.
execFileSync(process.execPath, [resolve(here, "display-copies.mjs")], { stdio: "inherit" });
