import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarList } from "@/components/insights/BarList";
import { FlowSankey } from "@/components/insights/FlowSankey";
import { Funnel } from "@/components/insights/Funnel";
import { Heatmap } from "@/components/insights/Heatmap";
import { nameTarget, safePath } from "@/components/insights/names";
import { PagesTable } from "@/components/insights/PagesTable";
import { Band, Panel } from "@/components/insights/Panel";
import { Sessions } from "@/components/insights/Sessions";
import { Tiles } from "@/components/insights/Tiles";
import { TrendChart } from "@/components/insights/TrendChart";
import { fmtDur, fmtInt, fmtPct } from "@/lib/track/format";
import { storeWritable } from "@/lib/track/kept";
import { analyse, heatFor, type InsightOpts } from "@/lib/track/store";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insights | Tilted Needle",
  robots: { index: false, follow: false },
};

const RANGES = [
  { key: "7", label: "7 days", days: 7 },
  { key: "30", label: "30 days", days: 30 },
  { key: "90", label: "90 days", days: 90 },
  { key: "all", label: "Everything", days: null },
] as const;

const VISITS = [
  { key: "all", label: "All visits", sim: "include" },
  { key: "real", label: "Real only", sim: "exclude" },
  { key: "sim", label: "Simulated only", sim: "only" },
] as const;

type Search = Promise<Record<string, string | string[] | undefined>>;

function Chips<T extends { key: string; label: string }>({ name, items, on, base }: { name: string; items: readonly T[]; on: string; base: URLSearchParams }) {
  return (
    <div role="group" aria-label={name} className="flex flex-wrap gap-1 rounded-full bg-[color:var(--stage-3)] p-1">
      {items.map((it) => {
        const q = new URLSearchParams(base);
        q.set(name, it.key);
        const active = it.key === on;
        return (
          <Link
            key={it.key}
            href={"/insights?" + q.toString()}
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[13px] transition-colors",
              active ? "bg-[color:var(--ink)] text-[#fbf6ec]" : "text-[color:var(--ink-mid)] hover:bg-[color:var(--stage-2)] hover:text-[color:var(--ink)]"
            )}
          >
            {it.label}
          </Link>
        );
      })}
    </div>
  );
}

/**
 * How people move through the site: the figures from the site's own tracker
 * (lib/track), read from the local store. A local tool: on a deployment,
 * where nothing is stored, the page is not there at all.
 */
export default async function Insights({ searchParams }: { searchParams: Search }) {
  if (!storeWritable()) notFound();
  const sp = await searchParams;
  const one = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };

  const range = RANGES.find((r) => r.key === one("range")) ?? RANGES[1];
  const visits = VISITS.find((v) => v.key === one("visits")) ?? VISITS[0];
  const opts: InsightOpts = { days: range.days, sim: visits.sim };
  const data = await analyse(opts);

  const heatPage = safePath(one("page")) ?? data.heatPages[0] ?? "/";
  const dev = one("dev") === "mobile" ? "mobile" : "desktop";
  const heat = await heatFor(heatPage, dev, opts);

  const base = new URLSearchParams({ range: range.key, visits: visits.key });
  const query = new URLSearchParams({ range: range.key, visits: visits.key, page: heatPage, dev }).toString();
  const total = data.counts.sessions;
  const simShown = visits.sim !== "exclude" && data.simTotal > 0;

  return (
    <main id="main" className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-8 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mono">The site&rsquo;s own tracker &middot; anonymous</p>
          <h1 className="face mt-3 text-[clamp(40px,5vw,72px)] text-[color:var(--ink)]">How people move through the site</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Chips name="range" items={RANGES} on={range.key} base={base} />
          <Chips name="visits" items={VISITS} on={visits.key} base={base} />
        </div>
      </div>

      {simShown && (
        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] bg-[color:var(--stage-3)] px-4 py-3 text-[14px] text-[color:var(--ink)]">
          <span className="font-semibold">
            {visits.sim === "only" ? "Showing simulated visits only," : fmtInt(data.simTotal) + " of the visits kept are simulated"}
          </span>
          <span className="text-[color:var(--ink-mid)]">
            made by <code className="text-[13px]">npm run simulate</code> to show what the figures look like; {fmtInt(data.realTotal)} are real.
          </span>
          {visits.sim !== "only" && (
            <Link href={"/insights?" + new URLSearchParams({ range: range.key, visits: "real" }).toString()} className="underline underline-offset-2">
              Real only
            </Link>
          )}
        </p>
      )}

      {total === 0 ? (
        <div className="mt-10 rounded-[22px] bg-[color:var(--stage-2)] p-8 shadow-[0_0_0_1px_var(--rule)] md:p-12">
          <h2 className="text-[20px] font-semibold text-[color:var(--ink)]">Nothing recorded in this range yet.</h2>
          <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-[color:var(--ink-mid)]">
            Every visit to the local site is recorded here, unless this browser has &ldquo;Count my visits&rdquo; off. Browse the site in another tab, or run{" "}
            <code>npm run simulate</code> for a few hundred simulated visits, then come back.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-10">
            <Tiles data={data} />
          </div>

          <Band kicker="Over time" title="Visits per day" />
          <Panel title="Visits per day" note="Each visit is one person's time on the site, ended by thirty minutes of quiet.">
            <TrendChart data={data.daily} />
          </Panel>

          <Band kicker="Arrivals" title="Where they come from" />
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Came from" note="The site that sent them, or a campaign's own tag; Direct is a typed address or a bookmark.">
              <BarList rows={data.sources.map((s) => ({ key: s.label, label: s.label, title: s.label, count: s.count }))} total={total} />
            </Panel>
            <Panel title="Device" note="By screen: a phone is under 768px wide or a touch screen.">
              <BarList rows={data.devices.map((s) => ({ key: s.label, label: s.label, title: s.label, count: s.count }))} total={total} />
            </Panel>
          </div>

          <Band kicker="The way through" title="How they navigate" />
          <Panel title="From page to page" note="The first five pages of each visit. The thicker the band, the more visits took that step." id="flow">
            <FlowSankey nodes={data.flow.nodes} links={data.flow.links} steps={data.flow.steps} total={total} />
          </Panel>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Panel title="The commonest ways through" note="Whole visits, page by page, the ten most frequent.">
              <BarList
                rows={data.journeys.map((j) => ({
                  key: j.path.join("|"),
                  title: j.path.join(" → "),
                  label: (
                    <span className="inline-flex flex-wrap items-center gap-1">
                      {j.path.map((g, i) => (
                        <span key={i} className="inline-flex items-center gap-1">
                          {i > 0 && <span className="text-[color:var(--ink-mid)]">&rarr;</span>}
                          <span>{g}</span>
                        </span>
                      ))}
                    </span>
                  ),
                  count: j.count,
                }))}
                total={total}
              />
            </Panel>
            <div className="grid gap-5">
              <Panel title="The home page's four doors" note={"Opened, as a share of the home page's " + fmtInt(data.homeViews) + " views. Point at a row for how long people lingered."}>
                <BarList
                  rows={data.doors.map((d) => ({
                    key: d.key,
                    label: d.label,
                    title: d.label,
                    count: d.clicks,
                    sub: fmtInt(d.hovers) + " lingered on it" + (d.hovers ? ", for " + fmtDur(d.medianHoverMs) + " (median)" : "") + " · opened by " + fmtPct(d.rate) + " of home views",
                  }))}
                  total={Math.max(1, data.homeViews)}
                  of="of home views"
                  empty="No home page views in this range."
                />
              </Panel>
              <Panel
                title="The menu"
                note={
                  data.menu.opens
                    ? "Opened " + (data.menu.opens === 1 ? "once" : fmtInt(data.menu.opens) + " times") + ". What was picked from it:"
                    : "Not opened in this range."
                }
              >
                <BarList
                  rows={data.menu.picks.map((p) => ({ key: p.target, label: nameTarget(p.target), title: nameTarget(p.target), count: p.count }))}
                  total={Math.max(1, data.menu.opens)}
                  of="of menu opens"
                  empty="The menu was not used in this range."
                />
              </Panel>
            </div>
          </div>

          <Band kicker="On the page" title="Where they look and click" />
          <Panel title="Heatmap" note="Pointer movement as a heat field, clicks as dots, over the page itself. Pick a page and a device." id="heatmap">
            <Heatmap heat={heat} pages={data.heatPages.length ? data.heatPages : [heatPage]} query={query} />
          </Panel>

          <Band kicker="Pages" title="Every page" />
          <Panel title="Pages" note="Sorted by views; click a heading to sort by it. The four small columns show how far down the page people read.">
            <PagesTable pages={data.pages} />
          </Panel>

          <Band kicker="Enquiries" title="From visit to booked call" />
          <Panel title="Booking a call" note="Each step counts visits that reached it; the share is of the step before. Booked is counted only once the calendar has confirmed it.">
            <Funnel stages={data.funnel} />
          </Panel>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Panel title="Where the button was pressed" note="Every press of the button to a call, by its place on the site.">
              <BarList
                rows={data.callPresses.map((c) => ({ key: c.target, label: nameTarget(c.target), title: nameTarget(c.target), count: c.count }))}
                total={Math.max(1, data.callPresses.reduce((a, c) => a + c.count, 0))}
                of="of presses"
                empty="Not pressed in this range."
              />
            </Panel>
            <Panel title="Work with us" note="The landing page at apply.tiltedneedle.com. Its last step is the press that opens Calendly.">
              <Funnel stages={data.applyFunnel} />
            </Panel>
          </div>

          <Band kicker="Visits" title="One by one" />
          <Panel title="Recent visits" note="The latest eighty, newest first. Replay one to watch the pointer, the scrolling and the clicks, page by page.">
            <Sessions rows={data.recent} now={data.generatedAt} query={query} />
          </Panel>
        </>
      )}
    </main>
  );
}
