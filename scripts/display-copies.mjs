// Display copies of the site's pictures, so none goes through Vercel's image
// optimizer.
//
// Why: next/image used to send every picture through Vercel's optimizer, one
// transformation per picture, width and format. The free plan allows only so
// many a month, counted across the whole account; the client portal on the
// same account used them up on 2026-12-18, and from then on every size not
// already in Vercel's cache came back "402 Payment Required"
// (OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED), here as there.
//
// So src/lib/image-loader.mjs serves every picture from copies made here, once:
//
// - A picture under public/ over 16 KB (the frames from the films, and the
//   logos): WebP, 128, 384, 640, 960, 1280, 1920 and 2560 wide, no wider than
//   the picture, named for its content so a changed picture gets new names,
//   listed in src/lib/display-copies.mjs. Smaller ones are served as they are.
// - Every film still named anywhere in src/ (YouTube's oardefault,
//   maxresdefault and sddefault, the studio's post-thumbnails in Supabase):
//   fetched once, WebP 256, 384 and 768 wide, under public/display/stills/,
//   named for the video or file (src/lib/still-copy.mjs). The originals run 60
//   to 390 KB.
//
//   node scripts/display-copies.mjs           make what is missing, drop what is stale
//   node scripts/display-copies.mjs --check   change nothing, fetch nothing; fail if
//                                             any address the loader can give is missing
//
// `npm run build` runs --check first (prebuild), so a still without copies
// stops a deploy instead of showing a broken frame. A still YouTube or
// Supabase answers 404 for (the video was deleted or made private) has no
// copies and is listed as gone in src/lib/display-copies.mjs; its frame stays
// as broken as the original would be, and the check lets it pass. scripts/published.mjs runs
// this after each export of the library; run it yourself after adding or
// changing a picture under public/ or a still address in src/.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { STILL_ADDRESS, stillCopies } from "../src/lib/still-copy.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(root, "public");
const OUT = join(PUBLIC, "display");
const SRC = join(root, "src");
const MANIFEST = join(SRC, "lib", "display-copies.mjs");
const HEAVY = 16 * 1024;
const TIERS = [128, 384, 640, 960, 1280, 1920, 2560];
const RASTER = /\.(png|jpe?g|webp)$/i;
// Every width next/image can ask a loader for (the default device and image
// sizes; next.config.ts sets neither).
const ASKED = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const check = process.argv.includes("--check");

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (p === OUT || name === "node_modules") continue;
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

const sharp = check ? null : (await import("sharp")).default;
const fileOf = (address) => join(PUBLIC, ...address.split("/").filter(Boolean));
const wanted = new Set();
let made = 0;

// Pictures under public/.
// (asked for under another address, so that the loader reads the new list below)
const previous = existsSync(MANIFEST) ? await import(pathToFileURL(MANIFEST).href + "?before") : {};
const before = previous.default ?? {};
const wasGone = new Set(previous.gone ?? []);
const manifest = {};
for (const file of walk(PUBLIC)) {
  if (!RASTER.test(file) || statSync(file).size <= HEAVY) continue;
  const buf = readFileSync(file);
  const hash = createHash("sha1").update(buf).digest("hex").slice(0, 8);
  const rel = relative(PUBLIC, file).split(sep).join("/");
  const base = "/display/" + rel.replace(RASTER, "") + "-" + hash;
  let widths = before["/" + rel]?.base === base ? before["/" + rel].widths : null;
  if (!widths) {
    if (check) {
      console.log("no copies listed for /" + rel);
      made++;
      continue;
    }
    const { width } = await sharp(buf).metadata();
    widths = TIERS.filter((w, i) => i === 0 || width > TIERS[i - 1]);
  }
  manifest["/" + rel] = { base, widths };
  for (const w of widths) {
    const out = fileOf(base + "-" + w + ".webp");
    wanted.add(out);
    if (existsSync(out)) continue;
    made++;
    if (check) continue;
    mkdirSync(dirname(out), { recursive: true });
    await sharp(buf).resize({ width: w, withoutEnlargement: true }).webp({ quality: 84, smartSubsample: true, effort: 5 }).toFile(out);
  }
}

// Film stills named in src/.
const stills = new Set();
for (const file of walk(SRC)) {
  // not the list this script writes: a still in it that nothing uses any more
  // would be named by the list alone, for good
  if (!/\.(ts|tsx|js|mjs|json)$/.test(file) || file === MANIFEST) continue;
  for (const m of readFileSync(file, "utf8").matchAll(STILL_ADDRESS)) stills.add(m[0]);
}
// Windows folds case and YouTube ids do not: two ids differing only in case
// would share one file here and not on Vercel.
const folded = new Map();
for (const url of stills) {
  const { base } = stillCopies(url);
  const other = folded.get(base.toLowerCase());
  if (other && other !== base) throw new Error(`two stills fold to one file name: ${other}, ${base}`);
  folded.set(base.toLowerCase(), base);
}
const todo = [];
for (const url of [...stills].sort()) {
  const { base, widths } = stillCopies(url);
  const missing = widths.filter((w) => {
    const out = fileOf(base + "-" + w + ".webp");
    wanted.add(out);
    return !existsSync(out);
  });
  if (missing.length) todo.push({ url, base, missing });
}
const failed = [];
const gone = [];
if (check) {
  for (const t of todo) {
    if (wasGone.has(t.url)) {
      gone.push(t.url);
      continue;
    }
    made += t.missing.length;
    if (made <= 10) console.log("no copies for " + t.url);
  }
} else {
  // A few at a time: YouTube's and Supabase's own servers, once per still.
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const t = todo[next++];
      let buf = null;
      let status = 0;
      for (let attempt = 0; attempt < 3 && !buf && status !== 404; attempt++) {
        try {
          const res = await fetch(t.url);
          status = res.status;
          if (res.ok) buf = Buffer.from(await res.arrayBuffer());
        } catch {
          // try again
        }
      }
      if (!buf) {
        (status === 404 ? gone : failed).push(t.url);
        continue;
      }
      // a wide film's sddefault is 640 by 480: the picture between two dark bands
      if (t.url.endsWith("/sddefault.jpg")) buf = await sharp(buf).extract({ left: 0, top: 60, width: 640, height: 360 }).toBuffer();
      for (const w of t.missing) {
        const out = fileOf(t.base + "-" + w + ".webp");
        mkdirSync(dirname(out), { recursive: true });
        await sharp(buf).resize({ width: w, withoutEnlargement: true }).webp({ quality: 70 }).toFile(out);
        made++;
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

// Copies nothing wants any more: a picture changed or went, a film left the library.
const stale = existsSync(OUT) ? [...walk(OUT)].filter((f) => !wanted.has(f)) : [];
const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
const text =
  "// Made by scripts/display-copies.mjs: the display copies of the heavy pictures\n" +
  "// under public/, by address. Do not edit; run the script.\n" +
  "const copies = " + JSON.stringify(sorted, null, 2) + ";\n\nexport default copies;\n\n" +
  "// Stills their hosts answer 404 for: no copies, and the check lets them pass.\n" +
  "export const gone = " + JSON.stringify(gone.sort(), null, 2) + ";\n";
const current = existsSync(MANIFEST) ? readFileSync(MANIFEST, "utf8").replace(/\r\n/g, "\n") : "";

if (!check) {
  for (const f of stale) rmSync(f);
  const prune = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) prune(p);
    }
    if (d !== OUT && readdirSync(d).length === 0) rmSync(d, { recursive: true });
  };
  if (existsSync(OUT)) prune(OUT);
  if (current !== text) writeFileSync(MANIFEST, text);
}

// The proof: every address the loader can give, for every picture the site
// names and every width next/image can ask for, is a file.
const loader = (await import(pathToFileURL(join(SRC, "lib", "image-loader.mjs")).href + "?" + Date.now())).default;
const broken = new Set();
for (const src of [...Object.keys(sorted), ...stills]) {
  for (const width of ASKED) {
    const address = loader({ src, width });
    if (address.startsWith("/display/") && !existsSync(fileOf(address)) && !gone.includes(src)) broken.add(src);
  }
}
const summary = `${Object.keys(sorted).length} pictures and ${stills.size} stills (${gone.length} gone), ${[...wanted].filter((f) => existsSync(f)).length} copies`;
if (check) {
  const bad = made || stale.length || current !== text || broken.size;
  console.log(
    bad
      ? `out of date: ${made} copies missing, ${stale.length} stale, list ${current === text ? "current" : "to rewrite"}; run node scripts/display-copies.mjs`
      : `display copies current: ${summary}`,
  );
  process.exitCode = bad ? 1 : 0;
} else {
  console.log(`${summary}: ${made} made, ${stale.length} removed`);
  if (gone.length) console.log(`gone (404), so no copies:\n  ` + gone.join("\n  "));
  if (failed.length) {
    console.log(`could not fetch ${failed.length}; run it again:\n  ` + failed.join("\n  "));
    process.exitCode = 1;
  }
  if (broken.size) {
    console.log(`${broken.size} pictures still have no copy the loader can give`);
    process.exitCode = 1;
  }
}
