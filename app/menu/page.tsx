"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type PriceOption={label:string;price:number};
type Dish = { id:string; name:string; category:string; description:string|null; price:number; price_options?:PriceOption[]; image_url:string|null; is_available:boolean };
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const phone = (process.env.NEXT_PUBLIC_RESTAURANT_PHONE || "08590977157").replace(/\D/g, "");
const whatsapp = phone.startsWith("91") ? phone : "91" + phone.replace(/^0/, "");

export default function Home() {
  const [dishes,setDishes]=useState<Dish[]>([]);
  const [logoUrl,setLogoUrl]=useState("");
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState("");
  const [category,setCategory]=useState("All");
  const [cart,setCart]=useState<Record<string,number>>({});
  const [customer,setCustomer]=useState({name:"",phone:"",address:""});
  const [cartOpen,setCartOpen]=useState(false);
  useEffect(()=>{let live=true;(async()=>{
    if(!supabase){setLoadError("Menu is temporarily unavailable.");setLoading(false);return;}
    const [{data,error},{data:settings}]=await Promise.all([
      supabase.from("products").select("id,name,category,description,price,price_options,image_url,is_available").eq("is_available",true).order("created_at",{ascending:true}),
      supabase.from("site_settings").select("logo_path").eq("id",1).maybeSingle()
    ]);
    if(!live)return;
    if(error)setLoadError("We could not load the menu right now. Please call the restaurant.");
    else setDishes((data||[]) as Dish[]);
    if(settings?.logo_path){const {data}=supabase.storage.from("cafe-assets").getPublicUrl(settings.logo_path);setLogoUrl(data.publicUrl);}
    setLoading(false);
  })();return()=>{live=false}},[]);
  const categories=useMemo(()=>["All",...Array.from(new Set(dishes.map(d=>d.category).filter(Boolean)))],[dishes]);
  const items=useMemo(()=>dishes.filter(d=>category==="All"||d.category===category),[dishes,category]);
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  const total=dishes.reduce((sum,d)=>sum+((d.price_options?.length?d.price_options.reduce((s,o)=>s+o.price*(cart[`${d.id}::${o.label}`]||0),0):d.price*(cart[d.id]||0))),0);
  const addToCart=(key:string)=>{setCart(v=>({...v,[key]:(v[key]||0)+1}));setCartOpen(true);};
  const order=()=>{
    if(!customer.name.trim()||!customer.phone.trim()||!customer.address.trim()||!count)return;
    const orderNo="CB"+Date.now().toString().slice(-7);
    const lines=dishes.flatMap(d=>d.price_options?.length?d.price_options.filter(o=>cart[`${d.id}::${o.label}`]).map(o=>`• ${d.name} (${o.label}) x ${cart[`${d.id}::${o.label}`]} = ₹${o.price*cart[`${d.id}::${o.label}`]}`):(cart[d.id]?[`• ${d.name} x ${cart[d.id]} = ₹${d.price*cart[d.id]}`]:[]));
    const msg=encodeURIComponent(`CAFE BARBEQUE — NEW ORDER\nOrder: ${orderNo}\n\n${lines.join("\n")}\n\nTotal: ₹${total}\n\nCustomer: ${customer.name}\nPhone: ${customer.phone}\nAddress: ${customer.address}`);
    window.open(`https://wa.me/${whatsapp}?text=${msg}`,"_blank","noopener,noreferrer");
  };
  return <main>
    <div className="announcement">CHARCOAL GRILLED • FRESHLY PREPARED • KUNDARA</div>
    <header className="nav wrap"><a className="brand" href="/menu#home">{logoUrl&&<img src={logoUrl} alt="CAFE BARBEQUE logo"/>}<span>CAFE <b>BARBEQUE</b><small>GRILL · EAT · ENJOY</small></span></a><nav><a href="#home">Home</a><a href="/menu#menu">Menu</a><a href="/menu#story">Our story</a><a href="/menu#visit">Visit us</a></nav><button className="outline-btn" onClick={()=>setCartOpen(true)}>Your order <span className="count">{count}</span></button></header>
    <section className="hero" id="home"><div className="hero-image"/><div className="hero-content wrap"><p className="eyebrow">THE ART OF THE FLAME</p><h1>FIRE-KISSED.<br/><em>FLAVOUR-LED.</em></h1><p className="hero-copy">Arabic-style grills, irresistible bites and good times. Made fresh for the people of Kundara.</p><div className="hero-actions"><a className="gold-btn" href="#menu">EXPLORE THE MENU <span>↗</span></a><a className="text-link" href={`https://wa.me/${whatsapp}`}>ORDER ON WHATSAPP ↗</a></div><div className="hero-note"><span>★ 4.3 / 5</span><i/> 370+ guest reviews <i/> Kundara, Kerala</div></div><div className="hero-stamp">GOOD FOOD<br/><b>GOOD MOOD</b><span>✦ EST. KUNDARA ✦</span></div></section>
    <section className="ticker"><span>AL FAHAM</span> ✦ <span>SHAWAI</span> ✦ <span>SHAWARMA</span> ✦ <span>BROASTED CHICKEN</span> ✦ <span>BURGERS & MORE</span></section>
    <section className="menu-section wrap" id="menu"><div className="section-top"><div><p className="eyebrow">MADE FOR THE MOMENT</p><h2>The <em>menu.</em></h2><p className="muted">Big flavour. Fresh preparation. Something for every craving.</p></div><button className="outline-btn" onClick={()=>setCartOpen(true)}>VIEW CART ({count})</button></div>
      {!loading&&dishes.length>0&&<div className="filters">{categories.map(c=><button key={c} className={category===c?"filter active":"filter"} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
      {loading?<p className="menu-message">Preparing the menu…</p>:loadError?<p className="menu-message">{loadError}</p>:dishes.length===0?<div className="menu-empty"><p className="eyebrow">FRESH FROM THE GRILL</p><h3>Our menu is being prepared.</h3><p className="muted">Please call us for today’s specials.</p><a className="text-link" href={`tel:+${whatsapp}`}>CALL +91 85909 77157</a></div>:<div className="dish-grid">{items.map(d=><article className="dish-card" key={d.id}><div className="dish-photo">{d.image_url?<img src={d.image_url} alt={d.name}/>:<div className="dish-placeholder">CAFE BARBEQUE</div>}<span>FRESHLY PREPARED</span></div><div className="dish-info"><p className="dish-category">{d.category}</p><h3>{d.name}</h3><p className="dish-desc">{d.description||"Prepared fresh at CAFE BARBEQUE."}</p><div className="dish-bottom">{d.price_options?.length?<div className="dish-size-options">{d.price_options.map(o=><button className="add-btn" key={o.label} onClick={()=>addToCart(`${d.id}::${o.label}`)}>{o.label} · ₹{o.price} ＋</button>)}</div>:<><b>₹{Number(d.price).toFixed(0)}</b><button className="add-btn" onClick={()=>addToCart(d.id)}>＋ ADD</button></>}</div></div></article>)}</div>}
    </section>
    <section className="story" id="story"><div className="story-photo"/><div className="story-copy"><p className="eyebrow">A LITTLE FIRE. A LOT OF FLAVOUR.</p><h2>Good food brings<br/><em>everyone together.</em></h2><p>From smoky Arabic-style grills to crispy favourites, CAFE BARBEQUE is your neighbourhood spot for generous portions, friendly service and memorable meals.</p><a className="text-link" href="#visit">COME FIND US ↗</a></div></section>
    <section className="visit wrap" id="visit"><p className="eyebrow">YOUR TABLE IS WAITING</p><h2>Meet us in <em>Kundara.</em></h2><div className="visit-grid"><div><span className="visit-label">FIND US</span><p>Kollam – Thirumangalam Road,<br/>Elampallor, Kundara, Kerala 691501</p></div><div><span className="visit-label">CALL / WHATSAPP</span><p>+91 85909 77157</p></div><div><span className="visit-label">OPENING HOURS</span><p>Daily · From 4:00 PM<br/><small>Hours may vary on holidays.</small></p></div></div><a className="gold-btn" href="https://www.google.com/maps/search/?api=1&query=CAFE+BARBEQUE+Kundara">GET DIRECTIONS ↗</a></section>
    <div className="sticky-cart"><div className="sticky-cart-summary"><b>{count} {count===1?"item":"items"} in cart</b><span>₹{total}</span></div><button className="gold-btn" onClick={()=>setCartOpen(true)}>VIEW CART ↗</button></div>
    <footer><div className="wrap footer-inner"><div className="brand footer-brand"><span>CAFE <b>BARBEQUE</b><small>GRILL · EAT · ENJOY</small></span></div><p>Good food. Good mood. Always.</p><small>© {new Date().getFullYear()} CAFE BARBEQUE · KUNDARA, KERALA</small></div></footer>
    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><section className="cart-panel" onClick={e=>e.stopPropagation()}><div className="cart-head"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your <em>order.</em></h2></div><button className="close-btn" onClick={()=>setCartOpen(false)}>×</button></div>{dishes.flatMap(d=>d.price_options?.length?d.price_options.filter(o=>cart[`${d.id}::${o.label}`]).map(o=><div className="cart-line" key={`${d.id}::${o.label}`}><div><b>{d.name} ({o.label})</b><small>₹{o.price} each</small></div><div className="qty"><button onClick={()=>setCart(v=>({...v,[`${d.id}::${o.label}`]:Math.max(0,(v[`${d.id}::${o.label}`]||0)-1)}))}>−</button>{cart[`${d.id}::${o.label}`]}<button onClick={()=>setCart(v=>({...v,[`${d.id}::${o.label}`]:(v[`${d.id}::${o.label}`]||0)+1}))}>＋</button></div><b>₹{o.price*cart[`${d.id}::${o.label}`]}</b></div>):(cart[d.id]?[<div className="cart-line" key={d.id}><div><b>{d.name}</b><small>₹{d.price} each</small></div><div className="qty"><button onClick={()=>setCart(v=>({...v,[d.id]:Math.max(0,(v[d.id]||0)-1)}))}>−</button>{cart[d.id]}<button onClick={()=>setCart(v=>({...v,[d.id]:(v[d.id]||0)+1}))}>＋</button></div><b>₹{d.price*cart[d.id]}</b></div>]:[]))}{!count&&<p className="muted">Your cart is waiting for something delicious.</p>}<div className="cart-total"><span>Subtotal</span><b>₹{total}</b></div><p className="eyebrow">DELIVERY DETAILS</p><input placeholder="Your name" value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})}/><input placeholder="Phone number" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})}/><textarea placeholder="Delivery address" value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})}/><button className="gold-btn full" disabled={!count||!customer.name||!customer.phone||!customer.address} onClick={order}>SEND ORDER ON WHATSAPP ↗</button><small className="muted">WhatsApp opens with your order ready. Press Send to place it with the restaurant.</small></section></div>}
  </main>;
}
