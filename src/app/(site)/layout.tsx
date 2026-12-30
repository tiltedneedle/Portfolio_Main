import { Screening } from "@/components/tn/Screening";
import { TopBar } from "@/components/tn/TopBar";
import { SiteFooter } from "@/components/tn/SiteFooter";
import { DRAFT } from "@/lib/draft";
import { READY as EDUCATION_READY } from "@/lib/education";
import { OPEN as RESULTS_OPEN } from "@/lib/results";
import { feedItems } from "@/lib/tn-data";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <TopBar feed={feedItems()} results={RESULTS_OPEN} />
      <main id="main" tabIndex={-1}>
        <Screening>{children}</Screening>
      </main>
      <SiteFooter draft={DRAFT} education={DRAFT || EDUCATION_READY} results={RESULTS_OPEN} />
    </>
  );
}
