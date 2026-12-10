import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin",
    name: "CAFE BARBEQUE Admin",
    short_name: "CB Admin",
    lang: "en-IN",
    description: "Private CAFE BARBEQUE restaurant management app.",
    start_url: "/admin",
    scope: "/admin",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B0B0B",
    theme_color: "#FFC107",
    icons: [
      { src: "/admin/app-icon?size=192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/admin/app-icon?size=512", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
