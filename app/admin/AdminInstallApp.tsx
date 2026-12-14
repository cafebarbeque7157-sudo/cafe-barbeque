"use client";
import { useEffect, useState } from "react";
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }> };
declare global { interface Window { __cbInstallPrompt?: InstallPromptEvent; } }
export default function AdminInstallApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    if (window.__cbInstallPrompt) setPromptEvent(window.__cbInstallPrompt);
    const onReady = () => setPromptEvent(window.__cbInstallPrompt ?? null);
    const onInstalled = () => { setInstalled(true); setPromptEvent(null); window.__cbInstallPrompt = undefined; };
    window.addEventListener("cb-install-ready", onReady);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("cb-install-ready", onReady); window.removeEventListener("appinstalled", onInstalled); };
  }, []);
  const install = async () => {
    if (!promptEvent) { setMessage("Open this admin page in the latest Chrome and refresh once to enable one-tap installation."); return; }
    try { await promptEvent.prompt(); const choice = await promptEvent.userChoice; setMessage(choice.outcome === "accepted" ? "Admin app installation started." : "Installation was cancelled."); }
    catch { setMessage("Chrome could not open the install prompt. Refresh and try again."); }
    window.__cbInstallPrompt = undefined;
    setPromptEvent(null);
  };
  return <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,flexWrap:"wrap",padding:"13px 16px",margin:"0 0 18px",border:"1px solid rgba(215,173,84,.35)",borderRadius:12,background:"rgba(215,173,84,.08)"}}>
    <div><strong style={{display:"block",fontSize:13,color:"#f4ead2"}}>CAFE BARBEQUE Admin</strong><span style={{fontSize:11,color:"#b9ad99"}}>Install the private admin panel on this device.</span>{message && <span role="status" style={{display:"block",fontSize:11,color:"#d7ad54",marginTop:6}}>{message}</span>}</div>
    <button type="button" onClick={install} disabled={installed} style={{border:0,borderRadius:7,padding:"11px 16px",background:"#d7ad54",color:"#17120a",fontSize:10,fontWeight:800,letterSpacing:1,cursor:"pointer",opacity:installed ? 0.65 : 1}}>{installed ? "ADMIN APP INSTALLED ✓" : "INSTALL ADMIN APP"}</button>
  </div>;
}
