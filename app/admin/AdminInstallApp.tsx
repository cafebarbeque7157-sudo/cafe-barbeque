"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function AdminInstallApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      try { localStorage.setItem("cb-admin-app-installed", "yes"); } catch {}
    };
    try { setInstalled(localStorage.getItem("cb-admin-app-installed") === "yes"); } catch {}
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!promptEvent) {
      setHelp(true);
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
      setHelp(false);
    }
    setPromptEvent(null);
  };

  return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,flexWrap:"wrap",padding:"13px 16px",margin:"0 0 18px",border:"1px solid rgba(215,173,84,.35)",borderRadius:12,background:"rgba(215,173,84,.08)"}}>
      <div>
        <strong style={{display:"block",fontSize:13,color:"#f4ead2"}}>CAFE BARBEQUE Admin</strong>
        <span style={{fontSize:11,color:"#b9ad99"}}>Install the private admin panel on this device.</span>
        {help && <span style={{display:"block",fontSize:11,color:"#d7ad54",marginTop:6}}>In Android Chrome, tap ⋮ → “Install app” or “Add to Home screen”.</span>}
      </div>
      <button type="button" onClick={install} style={{border:0,borderRadius:7,padding:"11px 16px",background:"#d7ad54",color:"#17120a",fontSize:10,fontWeight:800,letterSpacing:1,cursor:"pointer"}}>
        {installed ? "ADMIN APP INSTALLED ✓" : "INSTALL ADMIN APP"}
      </button>
    </div>
  );
}
