import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TAIZZ MANDI Admin",
  applicationName: "TAIZZ MANDI Admin",
  manifest: "/admin/manifest.webmanifest",
  themeColor: "#0b5b4e",
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}<script dangerouslySetInnerHTML={{__html: "if (\u0027serviceWorker\u0027 in navigator) { window.addEventListener(\u0027load\u0027, function () { navigator.serviceWorker.register(\u0027/admin/sw.js\u0027, { scope: \u0027/admin\u0027 }).then(function (registration) { registration.update(); }); }); }"}} /></>;
}
