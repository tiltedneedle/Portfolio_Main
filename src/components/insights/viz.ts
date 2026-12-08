/**
 * The insights pages' chart colours, drawn from the site's own palette.
 *
 * One series is the brand red; context is a warm gray; the funnel's ordered
 * stages are a one-hue red ramp, checked with the dataviz validator against
 * the card surface (ordinal: monotone lightness, light end 2.05:1). Text never
 * takes a series colour: labels and values use the site's inks.
 */
export const VIZ = {
  surface: "#fbf6ec",
  accent: "#e2422b",
  accentWash: "rgba(226, 66, 43, 0.10)",
  context: "#c9bba5",
  grid: "#ece3d3",
  axis: "#cbbda6",
  ink: "#1e1714",
  inkMid: "#6b5e54",
  ordinal: ["#eb9a86", "#e46a52", "#d8432b", "#a92f1b", "#6f1f12"],
  up: "#1f6f35",
  down: "#b02c1a",
} as const;

/** Clean axis ticks: 0 and up to five round steps covering max. */
export function ticks(max: number, count = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const top = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}
