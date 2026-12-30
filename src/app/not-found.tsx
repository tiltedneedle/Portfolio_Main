import { Missing } from "@/components/tn/Missing";
import { TopBar } from "@/components/tn/TopBar";
import { NOT_HERE } from "@/lib/page-meta";
import { OPEN as RESULTS_OPEN } from "@/lib/results";
import { feedItems } from "@/lib/tn-data";

// Next adds noindex to a 404 by itself.
export const metadata = NOT_HERE;

/** An address that leads nowhere. It stands outside the site's own layout, so it brings the bar with it. */
export default function NotFound() {
  return (
    <>
      <TopBar feed={feedItems()} results={RESULTS_OPEN} />
      <main id="main" tabIndex={-1}>
        <Missing />
      </main>
    </>
  );
}
