import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReplayPlayer } from "@/components/insights/ReplayPlayer";
import { storeWritable } from "@/lib/track/kept";
import { replay } from "@/lib/track/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "A visit, replayed | Insights",
  robots: { index: false, follow: false },
};

// The tracker's session ids: a UUID, or its base-36 fallback.
const SID = /^[A-Za-z0-9-]{8,64}$/;
// The insights page's own filters, carried back by the link.
const KEEP = ["range", "visits", "page", "dev"];

export default async function Replay({
  params,
  searchParams,
}: {
  params: Promise<{ sid: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!storeWritable()) notFound();
  const { sid } = await params;
  if (!SID.test(sid)) notFound();
  const r = await replay(sid);
  if (!r) notFound();

  const sp = await searchParams;
  const back = new URLSearchParams();
  for (const k of KEEP) {
    const v = sp[k];
    const s = Array.isArray(v) ? v[0] : v;
    if (s && /^[A-Za-z0-9/\-._]{1,120}$/.test(s)) back.set(k, s);
  }

  return (
    <main id="main" className="mx-auto max-w-[1500px] px-5 pb-24 pt-8 md:px-8 md:pt-10">
      <Link href={"/insights" + (back.size ? "?" + back.toString() : "")} className="mono underline-draw text-[color:var(--ink)]">
        &larr; All visits
      </Link>
      <h1 className="face mt-5 text-[clamp(36px,4.4vw,64px)] text-[color:var(--ink)]">A visit, replayed</h1>
      <div className="mt-8">
        <ReplayPlayer replay={r} />
      </div>
    </main>
  );
}
