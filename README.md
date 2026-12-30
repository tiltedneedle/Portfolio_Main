# Tilted Needle

Next.js 16 (App Router, Turbopack) · React 19 · Tailwind v4 · Framer Motion

The studio's website. `PROGRESS.md` is the log of how it got here.

## Running

```bash
npm install
npm run dev
```

```bash
npm run build
npx next start -p 3400
```

If `next start` fails with `EADDRINUSE`, an older instance still holds the
port and you would be verifying a stale build. Stop that one first.

## Pages, and where their words are

Every word a visitor reads is in `src/lib`, apart from the layout. Change the
file, and every place that shows it follows.

| Page | Words |
|---|---|
| `/` | `home-copy.ts`, with `stories.ts`, `results.ts`, `examples.ts`, `testimonials.ts`, `people.ts` and `questions.ts` |
| `/work` | `stories.ts` (the case studies) and `published.json` (everything published) |
| `/film/[slug]` | `stories.ts`: one case study a page, each with its own share card |
| `/results` | `results.ts` and `testimonials.ts`: before and after. With no pair ready to show, the live site answers 404 and nothing links to it |
| `/services` | `home-copy.ts` (the three capabilities) and `services-copy.ts` |
| `/services/[slug]` | `services-data.ts` |
| `/about` | `about-copy.ts` and `people.ts` |
| `/book-a-call` | `enquiry.ts` (the questions' choices) and the page itself |
| `/education` | `education.ts`: the footer and one of the questions lead to it, the bar does not. `READY` set to false takes it off the live site |
| `/careers` | `CareersPage.tsx` |
| `/apply` | `work-with-us.ts`: the landing page at apply.tiltedneedle.com |
| `/apply/enquiry`, `/apply/referral` | `apply-data.ts` |
| `/privacy`, `/terms` | `legal-data.ts` |

The pages in the bar, the menu and the footer come from `tn.ts`; Results is in
them, on the home page and in the sitemap for as long as it is open. The one main
button ("Book a strategy call") is `CallButton`, and its label and address are
`CALL` in `home-copy.ts`.

Pages that have moved (`/book-demo`, `/case-studies`, `/story`) and the old
Squarespace addresses redirect permanently: `MOVED` and `OLD_SITE` in
`next.config.ts`.

## Draft and live

Something that is not ready to publish carries a `waiting` note in its data
file. A draft shows it in place with a label saying what it waits for; the
live site leaves it out, and leaves out a section with nothing else in it. To
publish it, finish the text and delete the note.

A build is a draft in development, on Vercel's previews, and where
`SITE_DRAFT=1` is set (`src/lib/draft.ts`). Check both before a release:

```bash
SITE_DRAFT=1 npm run build
npm run build
```

`draft.ts` is server only, and so is every file that reads it. A client
component may import their types, never their values.

## Case studies

`stories.ts` holds one entry a client. The page is made from whatever the
entry has: starting situation, objective, role, approach, films, results,
what the press said, feedback. The three marked `lead` are shown in full on the
home page, each with the first of its `results`.

**Figures.** A figure has a date, says what was counted and, where there is a
page to check it on, links to it. The ones here are the counts on each
account's own public page on 30 December 2026: to bring one up to date, read
the page again and change the count and the date together. Views won by clipping
are kept apart from views on a client's own accounts. `counts` marks a story
with an account that was there before the work was, so its page heads them "By
the numbers", not "The results". A figure that the client's before and after
already shows is not said twice.

A story's `shots` are frames out of its films, and they are what the site
shows large (`clip.ts` has the shapes). They are in `public/work`; run
`npm run copies` after adding one. Three rules:

- **Wide, and clear of the captions.** Most films are upright with words
  across the middle, so a frame is the top of one, above its words: 1080 by
  720, `ratio: CUT`. A widescreen film gives a whole frame, 1280 by 720,
  `ratio: FULL`. Nothing is painted out. An upright frame (no `ratio`) is
  1080 by 1920.
- **Whole.** Frames stand in a row at one height, each at its own shape, so
  none is trimmed. With three wide ones or more the story opens on a strip of
  them that runs on past the edge (`FilmStrip`), with fewer on a row
  (`FrameRow`). The order is the order they are seen in.
- **Give a frame its `film`** and it plays when pressed.

A story also names two short lists out of its `shots`: `home` for the home
page, and `face` for everywhere else it is listed. On the live site a story
whose frames are still `waiting` is listed in words alone. Frames that belong
to no story are in `examples.ts` (the three capabilities, the crew on set) and
`people.ts` (the studio's own films).

One more is named on its own: `feature`, the film that stands beside the idea
on a story's page, with what to keep of it if it has to be cut (an
`object-position`). `ROW`, at the end of `stories.ts`, is the row of five films
under the home page's headline, one a client.

Under a story go its own `clips`, made up to three or four out of the library.
`/work?client=<slug>#library` opens the library on that client.

## Before and after

`results.ts` holds one entry an account: how many followed it when the work
began, and how many do now, each with its date. The page at `/results` shows
them all, the first also stands on the home page and beside the booking form,
and each one stands on its client's case study.

To add one:

1. Take a screenshot of the top of the account's page today, cropped to the
   name, the picture and the counts (a phone's width reads best). Find one from
   the month the work began; if nobody kept one, web.archive.org may have a
   dated copy of the page. An account that did not exist yet needs none: it
   starts at 0, on the day it was opened.
2. Put them in `public/results` as `<client>-<platform>-<date>.png` and run
   `npm run copies`.
3. Add the entry: `before` and `after` with the count as the page shows it, the
   date the screenshot was taken, and where the count can be checked.
4. Leave a `waiting` note on it for as long as it is not to be shown.

A count without a date, or a screenshot that has been altered, does not go in.
Bringing one up to date means a new screenshot, its count and its date together.

## Testimonials

`testimonials.ts` holds what clients have said, on the home page and on
`/results`. The section is made for films: upright, 30 to 60 seconds, with
captions. Put the film on YouTube (unlisted will do), a still from it in
`public`, and give the entry the film's id, the still, how long it runs and the
best line in it, word for word. A client who would rather write goes in with a
quote and no film. One alone has its words beside it; more stand three to a
row. With nobody in the list there is no such section. Nobody is named who is
not named in the film or has not said they may be. Under them stands a line
from the press (`inThePress`).

## The people

`people.ts` holds who is introduced by name on the home page and on About: a
photograph in `public/people` (then `npm run copies`), a title and a sentence or
two on their part in the work. The photographs are shown in black and white, so
ones from different cameras sit together. They go on the live site together:
until everyone in the list has a photograph, only a draft shows them.

## Playing a film

One player serves the site (`tn/Screening.tsx`), and nothing of YouTube's loads
until it opens. `usePlay()` gives a component the way to open it. Films that
stand together are wrapped in `<Together films={…}>`, and the player goes from
one to the next; the outermost wrapper wins, so a whole case study is one
programme. An Instagram or TikTok post has no player here and opens where it
was published.

## Booking a call

`/book-a-call` asks two short steps of questions, then opens the calendar with
the visitor's details filled in. The answers go to `/api/contact` as the
calendar opens. The page says they have arrived, or that a call is booked,
only once the system concerned says so. If the calendar does not open, it
offers the calendar in its own tab and an email with the answers in it.

**The calendar** is one address, `CALENDAR` in `src/lib/calendar.ts` (or
`NEXT_PUBLIC_CALENDAR`, for trying another). A Calendly link and a GoHighLevel
one (`https://api.leadconnectorhq.com/widget/booking/...`) both work. Calendly
also takes the answers, in its one question; GoHighLevel's asks for a name, an
email and a phone, and has the answers from the enquiry. A GoHighLevel
calendar must end on a thank-you message: set to send people to another page,
it takes the whole window with it.

**A phone number** is optional, and goes out in the international form
(`src/lib/phone.ts`). The list of codes starts on the country the visitor's
clock is set to.

`POST /api/contact` serves every form on the site. It sends an email through
Resend and hands each sales enquiry to GoHighLevel:

```
RESEND_API_KEY=...
CONTACT_FROM=noreply@yourdomain.com
CONTACT_TO=info@tiltedneedle.com   # optional, this is the default
GHL_TOKEN=...                      # optional: the GoHighLevel key
GHL_SETUP=...                      # which pipeline, stage and fields (below)
```

The visitor goes on as soon as either has their words. With neither, the route
answers `{ fallback: true, to, subject }`, and the form says so rather than
claiming delivery. Per-IP rate limit (5/min, in memory), 16 KB body cap,
per-field caps, type checks, email validation, 8s upstream timeout. A post whose `Origin` is another site is refused (403), and
the forms carry a hidden honeypot field (`src/lib/honeypot.ts`): a submission
with it filled is answered `{ ok: true }` and dropped.

These variables belong to the Vercel project. Never test a form by sending:
run a local server with them unset instead.

### GoHighLevel

`src/lib/ghl.ts` puts a sales enquiry (the strategy call, Work with us and the
apply page) in the CRM, in this order:

1. **The person.** Looked up by email, then by phone. Someone it knows keeps
   everything they have and gets the new answers; anyone else is added.
2. **A note** with everything they wrote.
3. **A place in the pipeline**, unless they have an open one there already.
4. **The tag** `website-enquiry`, last. Start the team's alert on this tag and
   it finds the rest in place. On someone who has the tag already it comes off
   and goes on again, so a second enquiry is noticed too.

A step that fails is tried once more. Whatever still does not get there is
emailed to the studio, to be added by hand; if those emails keep coming, the
key has run out or been switched off.

`GHL_TOKEN` is a private integration's key from the sub-account (Settings,
Private Integrations) with view and edit for contacts, notes and
opportunities, and nothing else. Mark it sensitive in Vercel. It never goes in
the repo, and never under a name that starts with `NEXT_PUBLIC_`.

`GHL_SETUP` holds IDs, which are not secret, on one line in any order:

```
pipeline=... stage=... help=... objective=... timing=... budget=... profile=... source=...
```

The last six are contact fields, single line of text. Without their IDs they
are found by name (Website help needed, Website objective, Website timing,
Website budget, Website profile, Website source). Without a pipeline, the
third step is left out.

## The site's own visit figures

`src/lib/track` records page views, how far they were read, what was pressed
(`data-track` labels) and a few named moments (`trackEvent`): the booking form
started and finished, a call booked, a film played. It never reads what is
typed, sets no cookie, and stays off for Do Not Track and Global Privacy
Control. `/insights` shows the figures. It works on this computer only: on a
deployment nothing is stored and the page is not there.

`npm run simulate` makes pretend visits to a local site so the page has
something to show; `npm run simulate -- --clear` removes them.

## The look

`src/app/globals.css` holds the tokens and shared classes.

1. Display type is the condensed face (Big Shoulders Display), heavy,
   uppercase, tight leading. The last word of a headline drops to the serif
   italic (Instrument Serif), lowercase.
2. The needle, a fine tilted line, is the site's own mark: before a label,
   along a list of steps, beside a photograph.
3. The red, `--tally`, means **state** (playing, error, draft). It never sits
   on a button.
4. Labels are mono (JetBrains Mono), uppercase, tracked: `.mono`.
5. The room is dark, and a band of a page can be lit: `.lit` turns the same
   tokens round, dark on ivory. It marks a change of subject, so no two stand
   together. Write colours as tokens and a part works in both.
6. Every page opens on the work: `FilmStrip` (frames that play, running on as
   the page is scrolled), `FrameRow` and `Frames` (frames side by side, to play
   and to look at) and `FilmWall` (what has been published, going by). They move
   only as the page is scrolled, and not at all under reduced motion.
7. Only the home page's headline is oversized. Everything under it stands in
   one column (`.page-col`) and takes its size from one short scale at the top
   of `globals.css` (`--t-page`, `--t-title`, `--t-name`, `--t-figure`,
   `--band`). No picture fills the window after the opening. Smaller is not
   plainer: the light bands, the pictures with words set into them and the
   lean of the needle (`.spread`) are what keep it from being a page of cards.
8. One set of fields for every form: `.ask-label`, `.ask-hint`, `.ask-input`.
   The landing page at `/apply` keeps its own (`.wwu-*`).

Tokens: `--stage` / `--stage-2` / `--stage-3` for the ground, `--ink` /
`--ink-soft` / `--ink-mid` for text, `--ink-faint` for decoration only (it
fails contrast below 24px), `--rule` / `--rule-strong` for hairlines.

`CutLink` and `CutOverlay` (`src/lib/cut.ts`) make a change of page a cut: a
black frame drops, holds 140ms after the new page commits, then lifts. A
safety timer lifts it after 2.5s regardless. Reduced motion skips it.

Fonts are vendored in `src/app/fonts/` (all SIL OFL). The site uses the
variable woff2 files; the `.woff` copies exist only for the share cards,
because Satori cannot read woff2 or variable fonts.

## The published index

`node scripts/published.mjs` exports the studio's published work, read-only,
from the ops database into `src/lib/published.json`: every clip with a still
that lasts (YouTube's own for Shorts, the studio's cached copy for the rest).
The library on `/work` shows it, and plays YouTube films in place; Instagram
and TikTok posts open where they were published. A post whose still has gone is
left out. The export ends by making the stills' display copies (below).

A film counts as upright when its own still is, not by where it was filed:
YouTube lists many an upright film as an ordinary video. `tn-data.ts` puts the
library in order, client by client in turn: `LEADS` are the films chosen to
come first, `LAST` the ones that wait at the end, `LEFT_OUT` the ones not
shown, and `ACCOUNTS` the names behind the handles in their titles.

The original video files were lost with the previous hosting account; see
`RECOVERY.md`.

## Site address and share cards

`src/lib/site.ts` resolves the address every absolute URL is built on
(canonical links, share cards, robots.txt, the sitemap, structured data):
`NEXT_PUBLIC_SITE_URL`, else Vercel's production domain, else
tiltedneedle.com. Pages build their metadata with `pageMeta()`
(`src/lib/page-meta.ts`), because a page that sets `openGraph` replaces the
root's card instead of merging into it.

## Images and video

No picture goes through Vercel's image optimizer. Its monthly allowance of
transformations is counted across the whole account, and on 2026-12-18 the
account ran out: every size not already cached came back 402. So
`next/image` uses `src/lib/image-loader.mjs`, which serves copies made in
the repo by `node scripts/display-copies.mjs` (`npm run copies`):

- every picture under `public/` over 16 KB: WebP, 128 to 1920 wide, named for
  its content, listed in `src/lib/display-copies.mjs`;
- every film still named in `src/` (YouTube's oardefault, maxresdefault and
  mqdefault, the studio's post-thumbnails): fetched once, WebP 256, 384 and
  768 wide under `public/display/stills/`, named for the video or file
  (`src/lib/still-copy.mjs`), so the loader carries no list of them.

On a phone no frame asks for more than `48vw` in its `sizes`, and no still for
more than `28vw` (the library's landscape tiles, `48vw`), however wide it is
drawn: that is the 640 and the 384 copy on every phone, still over two dots to
the point, and about half the weight of the next one up.

`npm run build` checks first (prebuild) that every address the loader can give
is a file, and stops if not. A still its host answers 404 for (a deleted or
private video) is listed as gone and passes; its frame is as broken as the
original. After adding a picture or a still by hand, run the script.

## Verifying

```bash
npm run lint
npx tsc --noEmit
npm run seo      # against a local build on port 3400
```

Visual checks run through Playwright against a local server, with screenshots
kept out of the repo. Answer `/api/contact`, the calendar and GoHighLevel from
the test itself, so nothing is ever sent.

## Motion and reduced motion

The `prefers-reduced-motion` block in `globals.css` stops CSS animations
only. Framer Motion ignores it, so every animated element guards itself
with `useReducedMotion()`: reveals set `initial={false}` or a zero offset,
and nothing is ever parked at `opacity: 0` waiting on an observer that a
reduced-motion user will not trigger. Fades are allowed; movement is not.

Framer Motion is used through `m.*` components under `LazyMotion` with
`domAnimation` (`components/MotionProvider.tsx`, in the root layout). Write
`m.div`, not `motion.div`: the full `motion.*` brings every feature into the
page and layout-projection bookkeeping for each element, for layout and drag
animations the site never uses. In development a stray `motion.*` throws.

The menu's strip is a CSS marquee (`.marquee` / `.marquee-track` in
globals.css): it runs on the compositor, pauses on hover, and stops under
reduced motion. A new animation class goes into the `prefers-reduced-motion`
list at the end of globals.css. Avoid `Intl` in anything that
runs while the page hydrates: its first call loads ICU data, about 400ms on
a slow phone (the studio clocks compute London and Dubai time by hand).

Anything on a page's first screen enters in CSS instead (`.enter-rise`,
`.enter-fade`, `.enter-mask`, delay via `style={{ animationDelay }}`): a
Framer `initial` is server-rendered as `opacity: 0` and stays there until
the JavaScript has loaded and hydrated, which on a slow phone left the
headline invisible for seconds after the page had painted. The CSS
entrances start with the first paint, and reduced motion drops them.
