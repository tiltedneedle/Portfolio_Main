import type { Metadata } from "next";
import { Missing } from "@/components/tn/Missing";

export const metadata: Metadata = {
  title: "Page not found | Tilted Needle",
};

/** A page of the site's own that is not open: the layout already has the bar, the main and the foot. */
export default function NotFound() {
  return <Missing />;
}
