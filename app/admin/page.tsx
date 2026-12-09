"use client";
import "./admin.css";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = url && key ? createClient(url, key) : null;

export default function AdminPage() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [user,setUser] = useState<any>(null);
  const [status,setStatus] = useState("");
  const [busy,setBusy] = useState(false);

  async function signIn(e:any) {
    e.preventDefault(); setBusy(true); setStatus("");
    if (!supabase) { setStatus("Add the Supabase URL and anon key to your Vercel environment variables first."); setBusy(false); return; }
    const {data,error} = await supabase.auth.signInWithPassword({email,password});
    if(error) setStatus(error.message); else {setUser(data.user);setStatus("Signed in successfully.");}
    setBusy(false);
  }
  async function uploadLogo(e:any) {
    const file=e.target.files?.[0]; if(!file || !supabase) return;
    if(!file.type.startsWith("image/")) {setStatus("Please choose an image file.");return;}
    if(file.size>3*1024*1024) {setStatus("Please choose a logo smaller than 3 MB.");return;}
    setBusy(true);setStatus("Uploading logo…");
    const {error}=await supabase.storage.from("cafe-assets").upload("public/brand-logo.png",file,{upsert:true,contentType:file.type});
    setStatus(error ? error.message : "Logo uploaded. Refresh the public website to see the change.");
    setBusy(false);
  }
  async function signOut(){await supabase?.auth.signOut();setUser(null);setStatus("Signed out.");}

  return <main className="admin-shell"><div className="admin-top"><a href="/" className="admin-back">← PUBLIC WEBSITE</a><span>CAFE BARBEQUE / CONTROL ROOM</span></div><section className="admin-card"><p className="admin-kicker">PRIVATE MANAGEMENT</p><h1>Admin <em>dashboard.</em></h1><p className="admin-sub">Manage your restaurant identity and website assets.</p>
  {!user ? <form onSubmit={signIn}><label>Email address</label><input className="admin-input" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Admin email"/><label>Password</label><input className="admin-input" type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/><button className="admin-submit" disabled={busy}>{busy?"PLEASE WAIT":"SIGN IN SECURELY →"}</button></form> : <div className="admin-tools"><div className="admin-user">SIGNED IN AS <b>{user.email}</b></div><h2>Restaurant logo</h2><p>Upload your official CAFE BARBEQUE logo. It replaces the current website logo.</p><label className="upload-box">＋ CHOOSE LOGO IMAGE<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={uploadLogo} hidden/></label><small>PNG, JPG, WEBP or SVG · Maximum 3 MB</small><button className="admin-logout" onClick={signOut}>SIGN OUT</button></div>}
  {status && <p className="admin-status">{status}</p>}<p className="admin-foot">This management page is not linked from the customer website.</p></section></main>;
}
