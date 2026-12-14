import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TAIZZ MANDI Online Order",
  description: "TAIZZ MANDI — browse the menu and order online.",
  applicationName: "TAIZZ MANDI",
  appleWebApp: {
    capable: true,
    title: "TAIZZ MANDI",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  icons: { icon: [{ url: "/taizz-mandi-logo.svg", sizes: "any", type: "image/svg+xml" }, { url: "/taizz-mandi-logo.svg", sizes: "any", type: "image/svg+xml" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/taizz-mandi-logo.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0b5b4e",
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
                    console.warn("TAIZZ MANDI app update check failed", error);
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
