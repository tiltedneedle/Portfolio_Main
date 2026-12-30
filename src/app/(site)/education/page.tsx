import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CutLink } from "@/components/room/CutLink";
import { Held } from "@/components/tn/Held";
import { LastWord } from "@/components/tn/Needle";
import { PageHead } from "@/components/tn/PageHead";
import { Reveal } from "@/components/tn/Reveal";
import { DRAFT } from "@/lib/draft";
import { EDUCATION, READY } from "@/lib/education";
import { CALL } from "@/lib/home-copy";
import { NOT_HERE, pageMeta } from "@/lib/page-meta";
import { EMAIL } from "@/lib/tn";

const OPEN = DRAFT || READY;

export function generateMetadata(): Metadata {
  if (!OPEN) return NOT_HERE;
  return {
    ...pageMeta({ title: "Education | Tilted Needle", path: "/education", description: EDUCATION.lede }),
    // Out of search until the offer is confirmed, wherever the draft is seen.
    ...(READY ? {} : { robots: { index: false } }),
  };
}

/**
 * The education offer, kept apart from the agency: what each one is, side by
 * side, and whose job the work is. Its way in is a question by email, not the
 * strategy call. Not on the live site until lib/education says it is ready.
 */
export default function Education() {
  if (!OPEN) notFound();
  const { split, offer, duty, ask } = EDUCATION;
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(ask.subject)}`;
  return (
    <>
      <PageHead kicker={EDUCATION.label} title={<LastWord text={EDUCATION.title} />} lede={EDUCATION.lede}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <a href={mail} data-track="education-ask" className="pill pill-solid px-7 py-[17px]">
            {ask.label}
          </a>
          {!READY && <Held note="This page stays off the live site until the offer is confirmed" />}
        </div>
      </PageHead>

      <section data-track-section="education-split" className="border-t border-[color:var(--rule)]">
        <div className="page-col py-[var(--band)]">
          <Reveal kind="rise">
            <h2 id="two-ways" className="display text-[length:var(--t-title)]">
              Two ways to work <span className="em-serif">with us.</span>
            </h2>
          </Reveal>
          <table aria-labelledby="two-ways" className="mt-8 w-full border-collapse text-left md:mt-11">
            <thead className="max-md:sr-only">
              <tr className="align-baseline">
                <th scope="col" className="w-[22%] pb-5">
                  <span className="sr-only">Part of the work</span>
                </th>
                <th scope="col" className="face w-[39%] pb-4 pr-8 text-[clamp(26px,1.9vw,32px)] font-normal text-[color:var(--ink-mid)]">
                  Agency
                </th>
                <th scope="col" className="face w-[39%] pb-4 text-[clamp(26px,1.9vw,32px)] font-normal text-[color:var(--ink)]">
                  Education
                </th>
              </tr>
            </thead>
            <tbody>
              {split.rows.map((r) => (
                <tr key={r.part} className="border-t border-[color:var(--rule)] align-baseline max-md:grid max-md:grid-cols-[6.4rem_1fr] max-md:gap-y-2 max-md:py-5 md:[&>*]:py-[18px]">
                  <th scope="row" className="mono text-[color:var(--ink)] max-md:col-span-2 max-md:pb-1">
                    {r.part}
                  </th>
                  <td className="text-[17px] leading-[1.5] text-[color:var(--ink-mid)] max-md:col-span-2 md:pr-8">
                    <span className="mr-3 text-[color:var(--ink-soft)] md:hidden">Agency:</span>
                    {r.agency}
                  </td>
                  <td className="text-[17px] leading-[1.5] text-[color:var(--ink)] max-md:col-span-2">
                    <span className="mr-3 text-[color:var(--ink-soft)] md:hidden">Education:</span>
                    {r.education}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section data-track-section="education-offer" className="border-t border-[color:var(--rule)] bg-[color:var(--stage-2)]">
        <div className="page-col grid grid-cols-1 gap-x-12 gap-y-7 py-[var(--band)] lg:grid-cols-12">
          <h2 className="display text-[length:var(--t-title)] lg:col-span-4">
            The <span className="em-serif">offer.</span>
          </h2>
          <ul className="border-b border-[color:var(--rule)] lg:col-span-8">
            {offer.map((o) => (
              <li key={o.title} className="grid grid-cols-1 items-baseline gap-x-8 gap-y-4 border-t border-[color:var(--rule)] py-5 md:grid-cols-12 md:py-6">
                <h3 className="face text-[clamp(26px,1.9vw,32px)] leading-none text-[color:var(--ink)] md:col-span-5">{o.title}</h3>
                <div className="md:col-span-7">
                  <Held note={o.waiting} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-track-section="education-duty" className="border-t border-[color:var(--rule)]">
        <div className="page-col grid grid-cols-1 gap-x-12 gap-y-6 py-[var(--band)] lg:grid-cols-12">
          <h2 className="display text-[length:var(--t-title)] lg:col-span-4">
            <LastWord text={duty.title} />
          </h2>
          <div className="lg:col-span-8">
            <p className="max-w-[56ch] text-[clamp(19px,1.5vw,24px)] leading-[1.45] text-[color:var(--ink)] [text-wrap:pretty]">{duty.body}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
              <a href={mail} data-track="education-ask-end" className="pill pill-solid px-7 py-[17px]">
                {ask.label}
              </a>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-3 text-[17px] text-[color:var(--ink-soft)]">
                Rather have us do it?
                <CutLink href={CALL.href} data-track="education-agency" className="slate-link text-[13px]">
                  {CALL.label}
                </CutLink>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
