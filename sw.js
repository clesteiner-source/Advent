// Minimaler Service Worker, damit sich der Kalender als App installieren lässt.
// Er speichert absichtlich nichts zwischen: neue Türchen sind sofort sichtbar.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
