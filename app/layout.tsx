import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAFE BARBEQUE Online Order",
  applicationName: "CAFE BARBEQUE Online Order",
  manifest: "/manifest.webmanifest",
  description: "Arabic-style grills, crispy chicken and more in Kundara, Kerala. Order directly on WhatsApp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<script dangerouslySetInnerHTML={{__html: "if (typeof window !== \\"undefined\\" && \\"serviceWorker\\" in navigator) window.addEventListener(\\"load\\", () => navigator.serviceWorker.register(\\"/sw.js\\").catch(() => {}));"}} /></body></html>;
}
