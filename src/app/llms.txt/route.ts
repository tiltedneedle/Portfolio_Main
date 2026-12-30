import { applyUrl } from "@/lib/apply-host";
import { EDUCATION, READY as EDUCATION_READY } from "@/lib/education";
import { CALL, CAPABILITIES, RESULTS_COPY } from "@/lib/home-copy";
import { READY as RESULTS_READY } from "@/lib/results";
import { servicesList } from "@/lib/services-data";
import { SITE_URL } from "@/lib/site";
import { stories } from "@/lib/stories";
import { organizationSchema } from "@/lib/structured-data";
import { LANDING } from "@/lib/work-with-us";

/**
 * /llms.txt: the site in plain text for language-model crawlers, in the
 * llmstxt.org shape (a name, a one-line summary, then sections of links with
 * a line each). Every line is the site's own copy, read from the same data
 * the pages render, so it cannot drift from them. Whether the engines read
 * it is their business; it costs nothing to serve.
 */
export const dynamic = "force-static";

const page = (path: string) => SITE_URL + path;

export function GET() {
  const org = organizationSchema;
  const lines = [
    `# ${org.name}`,
    "",
    `> ${org.description}`,
    "",
    org.slogan,
    "",
    `Studios in ${org.address.map((a) => a.addressLocality).join(" and ")}; work for clients worldwide. Contact: ${org.email}.`,
    "",
    "## What we do",
    "",
    ...CAPABILITIES.map((c) => `- ${c.title}: ${c.line} ${c.body}`),
    "",
    "## Services",
    "",
    ...servicesList.map((s) => `- [${s.title}](${page("/services/" + s.slug)}): ${s.description}`),
    "",
    "## Case studies",
    "",
    ...stories.map((s) => `- [${s.client}](${page("/film/" + s.slug)}): ${s.line} ${s.context}`),
    "",
    "## Pages",
    "",
    `- [Home](${page("/")})`,
    `- [Work](${page("/work")}): the case studies, then everything the studio has published, on one board`,
    ...(RESULTS_READY ? [`- [Results](${page("/results")}): ${RESULTS_COPY.description}`] : []),
    `- [Services](${page("/services")}): strategy, production and distribution, part by part`,
    `- [About](${page("/about")}): how the studio thinks, where it began and the people in it`,
    `- [${CALL.label}](${page(CALL.href)}): a few questions, then a time in the calendar`,
    ...(EDUCATION_READY ? [`- [Education](${page("/education")}): ${EDUCATION.lede}`] : []),
    `- [Careers](${page("/careers")})`,
    `- [Privacy policy](${page("/privacy")})`,
    `- [Terms](${page("/terms")})`,
    "",
    "## Work with us",
    "",
    `- [Work with us](${applyUrl()}): ${LANDING.description}`,
    "",
    "## Profiles",
    "",
    ...org.sameAs.map((u) => `- ${u}`),
  ];
  return new Response(lines.join("\n") + "\n", {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
