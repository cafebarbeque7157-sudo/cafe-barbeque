import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CAFE BARBEQUE Online Order",
    short_name: "CAFE BARBEQUE Order",
    description: "CAFE BARBEQUE Online Order — browse the menu and order directly.",
    start_url: "/menu",
    scope: "/",
    display: "standalone",
    background_color: "#090909",
    theme_color: "#090909",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
