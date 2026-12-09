import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAFE BARBEQUE | Grill. Eat. Enjoy.",
  description: "Arabic-style grills, crispy chicken and more in Kundara, Kerala. Order directly on WhatsApp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
