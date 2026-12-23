import type { Metadata } from "next";
import Image from "next/image";
import { CityClocks } from "@/components/room/Readouts";
import { WorkWithUsForm } from "@/components/tn/apply/WorkWithUsForm";
import { applyUrl } from "@/lib/apply-host";
import { pageMeta } from "@/lib/page-meta";
import { CLIENT_MARKS, LANDING } from "@/lib/work-with-us";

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

/** Each mark's drawn box at its tallest, so the loader picks a small copy. */
const MARK_HEIGHT = 60;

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
          <h2>{LANDING.clients}</h2>
          <div className="wwu-logos">
            {CLIENT_MARKS.map((m) => {
              const style = { "--w": m.w, "--w-phone": "wPhone" in m ? m.wPhone : undefined } as React.CSSProperties;
              const width = Math.round((MARK_HEIGHT * m.width) / m.height);
              return m.src.endsWith(".svg") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m.name} src={m.src} alt={m.name} width={width} height={MARK_HEIGHT} style={style} draggable={false} />
              ) : (
                <Image key={m.name} src={{ src: m.src, width: m.width, height: m.height }} alt={m.name} width={width} height={MARK_HEIGHT} style={style} draggable={false} />
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
