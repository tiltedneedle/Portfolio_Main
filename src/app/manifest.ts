import type { MetadataRoute } from "next";
import { WHO } from "@/lib/home-copy";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tilted Needle",
    short_name: "Tilted Needle",
    description: WHO,
    start_url: "/",
    display: "standalone",
    background_color: "#0b0b0c",
    theme_color: "#0b0b0c",
    // Square, opaque marks on the stage colour. The white logo listed here
    // before is 799x1027 and white on transparent, which a launcher would
    // crop and draw on a light tile; "any" is a size for SVGs, not PNGs.
    icons: [
      { src: "/favicon.ico", sizes: "256x256", type: "image/x-icon" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
