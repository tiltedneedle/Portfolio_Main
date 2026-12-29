/**
 * Where a visitor came from, kept in their own tab for the length of the
 * visit (sessionStorage), so that an enquiry can say which link brought it:
 * the page they landed on, the site before it, and the link's campaign tags.
 * It leaves the browser only with a form they send. Not kept for anyone who
 * has asked not to be tracked (lib/track/client, `trackingAllowed`).
 */
const KEY = "tn-source";
const TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type VisitSource = { landed: string; from?: string } & Partial<Record<(typeof TAGS)[number], string>>;

/** Called on the first page of a visit; later pages leave it as it is. */
export function rememberSource() {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const s: VisitSource = { landed: location.pathname };
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin !== location.origin) s.from = ref.host;
    const q = new URLSearchParams(location.search);
    for (const t of TAGS) {
      const v = q.get(t);
      if (v) s[t] = v.slice(0, 100);
    }
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* no storage: the enquiry goes without it */
  }
}

export function visitSource(): VisitSource | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as VisitSource) : null;
  } catch {
    return null;
  }
}

/** "instagram.com, landed on /work, campaign: autumn", for the studio's email. */
export function sourceLine(s: VisitSource | null): string {
  if (!s) return "";
  return [
    s.from ?? "Direct",
    "landed on " + s.landed,
    ...TAGS.map((t) => (s[t] ? t.slice(4) + ": " + s[t] : "")),
  ]
    .filter(Boolean)
    .join(", ");
}
