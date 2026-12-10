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
      try { localStorage.setItem("cb-customer-app-installed", "yes"); } catch {}
    };
    try { setIsInstalled(localStorage.getItem("cb-customer-app-installed") === "yes"); } catch {}
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!installPrompt) {
      setShowHelp(true);
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setIsInstalled(true);
      setShowHelp(false);
    }
    setInstallPrompt(null);
  };

  return (
    <section className="install-app-section wrap" id="install-app">
      <div className="install-app-heading">
        <p className="eyebrow">QUICK ACCESS</p>
        <h2>Install <em>CAFE BARBEQUE.</em></h2>
        <p>Add our online ordering app to your home screen, just like your favourite food apps.</p>
      </div>
      <div className="install-app-grid install-customer-only">
        <article className="install-app-card">
          <div className="install-app-icon" aria-hidden="true">🍗</div>
          <h3>CAFE BARBEQUE Online Order</h3>
          <p>Open our menu, choose your favourites and order directly from your phone.</p>
          <button type="button" className="gold-btn install-app-button" onClick={install}>
            {isInstalled ? "INSTALLED ✓" : "INSTALL"}
          </button>
          {showHelp && <p className="install-app-help">On Android Chrome, tap ⋮ and choose “Install app” or “Add to Home screen”.</p>}
        </article>
      </div>
    </section>
  );
}
