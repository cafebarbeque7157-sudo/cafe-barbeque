import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin",
    name: "TAIZZ MANDI Admin",
    short_name: "TAIZZ Admin",
    lang: "en-IN",
    description: "Private TAIZZ MANDI restaurant management app.",
    start_url: "/admin",
    scope: "/admin",
    display: "standalone",
    orientation: "portrait",
    background_color: "#061b17",
    theme_color: "#0b5b4e",
    icons: [
      { src: "/taizz-mandi-logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/taizz-mandi-logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
