"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function InstallApps() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    setIsInstalled(window.matchMedia("(display-mode: standalone)").matches);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const installCustomerApp = async () => {
    if (!installPrompt) {
      setShowHelp(true);
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setIsInstalled(true);
    setInstallPrompt(null);
  };

  return (
    <section className="install-app-section wrap" id="install-app">
      <div className="install-app-heading">
        <p className="eyebrow">ORDER EASILY · ACCESS ANYTIME</p>
        <h2>Install our <em>apps.</em></h2>
        <p>Add CAFE BARBEQUE to your home screen for quick access.</p>
      </div>
      <div className="install-app-grid">
        <article className="install-app-card">
          <div className="install-app-icon" aria-hidden="true">🍗</div>
          <p className="install-app-label">FOR CUSTOMERS</p>
          <h3>CAFE BARBEQUE Online Order</h3>
          <p>Browse the menu, add your favourites to cart and place your order quickly.</p>
          <button type="button" className="gold-btn install-app-button" onClick={installCustomerApp}>
            {isInstalled ? "APP INSTALLED ✓" : "INSTALL CUSTOMER APP ↓"}
          </button>
          {showHelp && <p className="install-app-help">On Android, open this website in Chrome, tap ⋮ and choose “Install app” or “Add to Home screen”.</p>}
        </article>
        <article className="install-app-card install-admin-card">
          <div className="install-app-icon" aria-hidden="true">⚙️</div>
          <p className="install-app-label">FOR RESTAURANT ADMIN</p>
          <h3>CAFE BARBEQUE Admin</h3>
          <p>Open the admin dashboard to manage orders, menu items, offers and gallery.</p>
          <a className="gold-btn install-app-button" href="/admin">OPEN ADMIN APP ↗</a>
          <p className="install-app-help">On the Admin page, use Chrome ⋮ → “Install app” / “Add to Home screen” to add the Admin app separately.</p>
        </article>
      </div>
    </section>
  );
}
