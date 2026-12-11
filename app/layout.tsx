import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAFE BARBEQUE Online Order",
  description: "Arabic-style grills, crispy chicken and more in Kundara, Kerala. Order directly on WhatsApp.",
  applicationName: "CAFE BARBEQUE",
  appleWebApp: {
    capable: true,
    title: "CAFE BARBEQUE",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },\n  icons: { icon: [{ url: "/admin/app-icon?size=192", sizes: "192x192", type: "image/png" }, { url: "/admin/app-icon?size=512", sizes: "512x512", type: "image/png" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/admin/app-icon?size=512" },
};

export const viewport: Viewport = {
  themeColor: "#a62932",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ("serviceWorker" in navigator) {
                let refreshing = false;
                navigator.serviceWorker.addEventListener("controllerchange", () => {
                  if (!refreshing) {
                    refreshing = true;
                    window.location.reload();
                  }
                });
                window.addEventListener("load", async () => {
                  try {
                    const registration = await navigator.serviceWorker.register("/sw.js", {
                      scope: "/",
                      updateViaCache: "none"
                    });
                    const checkForUpdate = () => registration.update().catch(() => {});
                    checkForUpdate();
                    document.addEventListener("visibilitychange", () => {
                      if (document.visibilityState === "visible") checkForUpdate();
                    });
                    registration.addEventListener("updatefound", () => {
                      const worker = registration.installing;
                      if (!worker) return;
                      worker.addEventListener("statechange", () => {
                        if (worker.state === "installed" && navigator.serviceWorker.controller) {
                          worker.postMessage({ type: "SKIP_WAITING" });
                        }
                      });
                    });
                  } catch (error) {
                    console.warn("CAFE BARBEQUE app update check failed", error);
                  }
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
