import type { Metadata } from "next";
import { Missing } from "@/components/tn/Missing";
import { TopBar } from "@/components/tn/TopBar";
import { feedItems } from "@/lib/tn-data";

// Next adds noindex to a 404 by itself; the title is so the tab does not
// claim to be the home page.
export const metadata: Metadata = {
  title: "Page not found | Tilted Needle",
};

/** An address that leads nowhere. It stands outside the site's own layout, so it brings the bar with it. */
export default function NotFound() {
  return (
    <>
      <TopBar feed={feedItems()} />
      <main id="main" tabIndex={-1}>
        <Missing />
      </main>
    </>
  );
}
