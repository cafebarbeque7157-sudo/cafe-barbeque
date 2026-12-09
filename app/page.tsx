"use client";
"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {createClient} from "@supabase/supabase-js";
const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL||"";
const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"";
const supabase=supabaseUrl&&supabaseKey?createClient(supabaseUrl,supabaseKey):null;
export default function Home(){
 const [galleryItems,setGalleryItems]=useState<{id:string;name:string;image_url:string}[]>([]);
 useEffect(()=>{let live=true;if(!supabase)return;supabase.from("products").select("id,name,image_url").eq("is_available",true).not("image_url","is",null).order("created_at",{ascending:false}).limit(8).then(({data})=>{if(live)setGalleryItems((data||[]) as {id:string;name:string;image_url:string}[])});return()=>{live=false}},[]);
 return <main>
  <div className="announcement">CHARCOAL GRILLED • FRESHLY PREPARED • KUNDARA</div>
  <header className="nav wrap"><a className="brand" href="/"><span>CAFE <b>BARBEQUE</b><small>GRILL · EAT · ENJOY</small></span></a><nav><a href="/">Home</a><Link href="/menu">Menu</Link><a href="/menu#story">Our story</a><a href="/menu#visit">Visit us</a></nav><Link className="outline-btn" href="/menu">EXPLORE MENU ↗</Link></header>
  <section className="hero" id="home"><div className="hero-image"/><div className="hero-content wrap"><p className="eyebrow">THE ART OF THE FLAME</p><h1>FIRE-KISSED.<br/><em>FLAVOUR-LED.</em></h1><p className="hero-copy">Arabic-style grills, irresistible bites and good times. Made fresh for the people of Kundara.</p><div className="hero-actions"><Link className="gold-btn" href="/menu">EXPLORE THE MENU <span>↗</span></Link><a className="text-link" href="https://wa.me/918590977157">CONTACT ON WHATSAPP ↗</a></div><div className="hero-note"><span>★ 4.3 / 5</span><i/> 370+ guest reviews <i/> Kundara, Kerala</div></div><div className="hero-stamp">GOOD FOOD<br/><b>GOOD MOOD</b><span>✦ EST. KUNDARA ✦</span></div></section>
  <section className="ticker"><span>AL FAHAM</span> ✦ <span>SHAWAI</span> ✦ <span>SHAWARMA</span> ✦ <span>BROASTED CHICKEN</span> ✦ <span>BURGERS & MORE</span></section>
  {galleryItems.length>0&&<section className="gallery-section wrap"><div className="gallery-heading"><div><p className="eyebrow">A LOOK INSIDE OUR MENU</p><h2>Fresh from <em>our kitchen.</em></h2><p>Explore a few favourites from CAFE BARBEQUE.</p></div><Link className="text-link" href="/menu">VIEW FULL MENU ↗</Link></div><div className="gallery-grid">{galleryItems.map((item,i)=><a className={"gallery-tile gallery-tile-"+(i%4)} href={item.image_url} target="_blank" rel="noreferrer" key={item.id}><img src={item.image_url} alt={item.name}/><span>{item.name}</span></a>)}</div></section>}
  <section className="visit wrap"><p className="eyebrow">YOUR TABLE IS WAITING</p><h2>Meet us in <em>Kundara.</em></h2><p>Kollam – Thirumangalam Road, Elampallor, Kundara, Kerala 691501</p><p>+91 85909 77157</p><Link className="gold-btn" href="/menu">VIEW FOOD MENU ↗</Link></section>
  <footer><div className="wrap footer-inner"><div className="brand footer-brand"><span>CAFE <b>BARBEQUE</b><small>GRILL · EAT · ENJOY</small></span></div><p>Good food. Good mood. Always.</p><small>© {new Date().getFullYear()} CAFE BARBEQUE · KUNDARA, KERALA</small></div></footer>
 </main>;
}