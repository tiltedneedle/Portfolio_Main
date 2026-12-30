import { Missing } from "@/components/tn/Missing";
import { NOT_HERE } from "@/lib/page-meta";

export const metadata = NOT_HERE;

/** A page of the site's own that is not open: the layout already has the bar, the main and the foot. */
export default function NotFound() {
  return <Missing />;
}
