import { TopBar } from "@/components/tn/TopBar";
import { SiteFooter } from "@/components/tn/SiteFooter";
import { feedItems } from "@/lib/tn-data";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <TopBar feed={feedItems()} />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
