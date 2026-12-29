import Image from "next/image";
import type { CSSProperties } from "react";
import { CLIENT_MARKS, LANDING } from "@/lib/work-with-us";

/** Each mark's drawn box at its tallest, so the loader picks a small copy. */
const MARK_HEIGHT = 60;

/**
 * The client strip, standing still: a few words, then nine white marks in a
 * row (three by three on a phone). It sits inside a .wwu-clients block, on
 * the studio's landing page and at the foot of the home page's first screen.
 */
export function ClientMarks({ as: Title = "p" }: { as?: "h2" | "p" }) {
  return (
    <>
      <Title className="wwu-clients-title">{LANDING.clients}</Title>
      <div className="wwu-logos">
        {CLIENT_MARKS.map((m) => {
          const style = { "--w": m.w, "--w-phone": "wPhone" in m ? m.wPhone : undefined } as CSSProperties;
          const width = Math.round((MARK_HEIGHT * m.width) / m.height);
          return m.src.endsWith(".svg") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={m.name} src={m.src} alt={m.name} width={width} height={MARK_HEIGHT} style={style} draggable={false} />
          ) : (
            <Image key={m.name} src={{ src: m.src, width: m.width, height: m.height }} alt={m.name} width={width} height={MARK_HEIGHT} style={style} draggable={false} />
          );
        })}
      </div>
    </>
  );
}
