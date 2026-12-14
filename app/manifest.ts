import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "TAIZZ MANDI Online Order",
    short_name: "TAIZZ MANDI",
    description: "TAIZZ MANDI Online Order — browse the menu and order directly.",
    start_url: "/menu",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#061b17",
    theme_color: "#0b5b4e",
    icons: [
      { src: "/taizz-mandi-logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/taizz-mandi-logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/taizz-mandi-logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/taizz-mandi-logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
