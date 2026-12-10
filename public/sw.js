// CAFE BARBEQUE PWA service worker.
// Keep requests network-first: menu, admin, login and orders must always use live data.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Deliberately do not intercept fetch requests. This avoids stale Next.js chunks,
// cached admin screens, and outdated order data on Android and iOS browsers.
