import type { Metadata } from "next";
import { ClientMarks } from "@/components/tn/ClientMarks";
import { Closing } from "@/components/tn/Closing";
import { BeforeAfter } from "@/components/tn/home/BeforeAfter";
import { Films } from "@/components/tn/home/Films";
import { Hero } from "@/components/tn/home/Hero";
import { SelectedWork } from "@/components/tn/home/SelectedWork";
import { WhatWeDo } from "@/components/tn/home/WhatWeDo";
import { People } from "@/components/tn/People";
import { Questions } from "@/components/tn/Questions";
import { Words } from "@/components/tn/Words";
import { Working } from "@/components/tn/Working";
import { AT_WORK } from "@/lib/people";
import { filmRow, leadStories, RESERVED } from "@/lib/stories";
import { feedItems } from "@/lib/tn-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * The home page, in the order the studio asked for: the line and the clients,
 * with a row of their films under it, selected work and what it came to, what
 * we do, how working with us feels, what clients say, the people, the
 * questions, and the invitation. The words are in lib/home-copy,
 * the stories in lib/stories; each section's own list says what it is still
 * waiting for, and the live site leaves that out (lib/draft).
 */
export default function Home() {
  return (
    <>
      <Hero
        feed={feedItems()}
        marks={
          <div className="wwu-clients">
            <ClientMarks />
          </div>
        }
      />
      <Films films={filmRow} />
      <SelectedWork stories={leadStories} reserved={RESERVED} />
      <BeforeAfter />
      <WhatWeDo />
      <Working />
      <Words ask />
      <People shots={AT_WORK.home} />
      <Questions />
      <Closing />
    </>
  );
}
