import type { Metadata } from "next";
import { CityClocks } from "@/components/room/Readouts";
import { ClientMarks } from "@/components/tn/ClientMarks";
import { WorkWithUsForm } from "@/components/tn/apply/WorkWithUsForm";
import { applyUrl } from "@/lib/apply-host";
import { pageMeta } from "@/lib/page-meta";
import { LANDING } from "@/lib/work-with-us";

/**
 * Work with us: the studio's landing page (TiltedNeedle.html, 2026-12-23),
 * under the site's own top bar, which takes the place of the landing page's
 * header. Its words are in lib/work-with-us, its styles are .wwu-* in
 * globals.css. Served at apply.tiltedneedle.com (its own address, the
 * canonical).
 *
 * On a laptop the whole of it, the client marks included, fits the first
 * screen; on a phone the form follows the headline.
 */
export const metadata: Metadata = {
  ...pageMeta({ title: LANDING.title, path: "/apply", description: LANDING.description }),
  alternates: { canonical: applyUrl() },
};

export default function Apply() {
  const { headline, lead } = LANDING;
  return (
    <div className="wwu">
      <div className="wwu-wrap">
        <div className="wwu-hero" data-track-section="apply-hero">
          <section className="wwu-intro" aria-labelledby="wwu-headline">
            <CityClocks />
            <h1 id="wwu-headline" className="wwu-h1">
              <span>{headline.first}</span>{" "}
              <em>
                {headline.second}
                <span className="wwu-period">.</span>
              </em>
            </h1>
            <p className="wwu-lead">
              {lead.before}
              <strong>{lead.strong}</strong>
              {lead.after}
            </p>
          </section>
          <WorkWithUsForm />
        </div>

        <section className="wwu-clients" aria-label="Our clients" data-track-section="apply-clients">
          <ClientMarks as="h2" />
        </section>
      </div>
    </div>
  );
}
