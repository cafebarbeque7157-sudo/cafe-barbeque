import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CAFE BARBEQUE Ordering",
    short_name: "CAFE BARBEQUE",
    description: "Order food directly from CAFE BARBEQUE, Kundara.",
    start_url: "/menu",
    scope: "/",
    display: "standalone",
    background_color: "#090909",
    theme_color: "#090909",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
