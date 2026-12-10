import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CAFE BARBEQUE Admin",
  applicationName: "CAFE BARBEQUE Admin",
  manifest: "/admin/manifest.webmanifest",
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
