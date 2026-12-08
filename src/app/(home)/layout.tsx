import { TopBar } from "@/components/tn/TopBar";
import { feedItems } from "@/lib/tn-data";

/** The home page: the bar and the stage, no footer below it (the stage has its own small print). */
export default function HomeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <TopBar feed={feedItems()} />
      <main id="main">{children}</main>
    </>
  );
}
