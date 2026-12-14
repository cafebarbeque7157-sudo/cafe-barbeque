"use client";
import { useEffect, useState } from "react";
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }> };
declare global { interface Window { __cbInstallPrompt?: InstallPromptEvent; } }
export default function InstallApps() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    setIsInstalled(window.matchMedia("(display-mode: standalone)").matches || (window.navigator as Navigator & { standalone?: boolean }).standalone === true);
    if (window.__cbInstallPrompt) setInstallPrompt(window.__cbInstallPrompt);
    const onReady = () => setInstallPrompt(window.__cbInstallPrompt ?? null);
    const onInstalled = () => { setIsInstalled(true); setInstallPrompt(null); window.__cbInstallPrompt = undefined; setMessage("CAFE BARBEQUE is installed on your home screen."); };
    window.addEventListener("cb-install-ready", onReady);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("cb-install-ready", onReady); window.removeEventListener("appinstalled", onInstalled); };
  }, []);
  const install = async () => {
    if (!installPrompt) { setMessage("One-tap installation is not available in this browser yet. Open this website in the latest Chrome and refresh once."); return; }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setMessage(choice.outcome === "accepted" ? "Installation started. Follow the confirmation shown by Chrome." : "Installation was cancelled.");
    } catch { setMessage("Chrome could not open the install prompt. Please refresh and try again."); }
    window.__cbInstallPrompt = undefined;
    setInstallPrompt(null);
  };
  return (
    <section className="install-app-section wrap" id="install-app">
      <div className="install-app-heading"><p className="eyebrow">QUICK ACCESS</p><h2>Install <em>CAFE BARBEQUE.</em></h2><p>Add our online ordering app to your home screen, just like your favourite food apps.</p></div>
      <div className="install-app-grid install-customer-only"><article className="install-app-card">
        <div className="install-app-icon" aria-hidden="true">🍗</div><h3>CAFE BARBEQUE Online Order</h3>
        <p>Open our menu, choose your favourites and order directly from your phone.</p>
        <button type="button" className="gold-btn install-app-button" onClick={install} disabled={isInstalled}>{isInstalled ? "INSTALLED ✓" : "INSTALL"}</button>
        {message && <p className="install-app-help" role="status">{message}</p>}
      </article></div>
    </section>
  );
}
