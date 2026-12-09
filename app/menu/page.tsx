"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type PriceOption={label:string;price:number};
type Dish = { id:string; name:string; category:string; description:string|null; price:number; price_options?:PriceOption[]; image_url:string|null; is_available:boolean };
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const phone = (process.env.NEXT_PUBLIC_RESTAURANT_PHONE || "08590977157").replace(/\D/g, "");


export default function Home() {
  const [dishes,setDishes]=useState<Dish[]>([]);
  const [logoUrl,setLogoUrl]=useState("");
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState("");
  const [category,setCategory]=useState("All");
  const [cart,setCart]=useState<Record<string,number>>({});
  const [customer,setCustomer]=useState({name:"",phone:"",address:""});
  const [customerNotes,setCustomerNotes]=useState("");
  const [placedOrderNumber,setPlacedOrderNumber]=useState("");
  const [cartOpen,setCartOpen]=useState(false);
  const [orderStatus,setOrderStatus]=useState("");
  const [placingOrder,setPlacingOrder]=useState(false);
  const [locationLink,setLocationLink]=useState("");
  const [locationStatus,setLocationStatus]=useState("");
  const [locationAccuracy,setLocationAccuracy]=useState<number|null>(null);
  const [copyStatus,setCopyStatus]=useState("");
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
  const useCurrentLocation=()=>{if(!navigator.geolocation){setLocationStatus("GPS is not supported. Enter your address or paste a Google Maps pin link below.");return;}setLocationStatus("Requesting GPS permission. If prompted, tap Allow.");setLocationAccuracy(null);navigator.geolocation.getCurrentPosition(position=>{const accuracy=Math.round(position.coords.accuracy);const link=`https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;setLocationLink(link);setLocationAccuracy(accuracy);setLocationStatus("GPS location added (accuracy ±"+accuracy+" m).");},error=>{setLocationStatus(error.code===1?"Location permission is blocked. Android: Settings → Apps → Chrome (or the browser you use) → Permissions → Location → Allow. Also turn on phone Location, then reload this page. Or paste a Google Maps pin link below.":error.code===2?"GPS signal unavailable. Turn on phone Location and Google Location Accuracy, then try again. Or paste a map pin link below.":"GPS timed out. Turn on Location and try again, or paste a Google Maps pin link below.");},{enableHighAccuracy:true,timeout:45000,maximumAge:0});};
  const copyOrderCode=async()=>{const value=placedOrderNumber;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);}else{const el=document.createElement("textarea");el.value=value;el.style.position="fixed";el.style.opacity="0";document.body.appendChild(el);el.select();document.execCommand("copy");el.remove();}setCopyStatus("Order code copied successfully.");}catch{setCopyStatus("Copy failed. Long-press the order code above and choose Copy.");}};
  const order=async()=>{
    if(!supabase||!customer.name.trim()||!customer.phone.trim()||!customer.address.trim()||!count||placingOrder)return;
    setPlacingOrder(true);setOrderStatus("Saving your order…");
    const orderNo="CB"+crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase();
    const orderItems=dishes.flatMap(d=>d.price_options?.length
      ?d.price_options.filter(o=>cart[`${d.id}::${o.label}`]).map(o=>({product_id:d.id,name:d.name,variant:o.label,quantity:cart[`${d.id}::${o.label}`],unit_price:o.price,line_total:o.price*cart[`${d.id}::${o.label}`]}))
      :(cart[d.id]?[{product_id:d.id,name:d.name,variant:null,quantity:cart[d.id],unit_price:d.price,line_total:d.price*cart[d.id]}]:[]));
    const {error}=await supabase.from("orders").insert({order_number:orderNo,customer_name:customer.name.trim(),customer_phone:customer.phone.trim(),delivery_address:customer.address.trim()+(locationLink?"\nLocation: "+locationLink:""),customer_notes:customerNotes.trim()||null,items:orderItems,total,status:"new"});
    if(error){setOrderStatus("We could not save your order. Please try again or call the restaurant.");setPlacingOrder(false);return;}
    setPlacedOrderNumber(orderNo);
    setOrderStatus("Your order has been placed successfully.");
    setCart({});setCustomer({name:"",phone:"",address:""});setCustomerNotes("");setLocationLink("");setLocationStatus("");setLocationAccuracy(null);setCopyStatus("");setPlacingOrder(false);
    setCartOpen(false);
  };
  return <main>
    {placedOrderNumber&&<div className="overlay" onClick={()=>setPlacedOrderNumber("")}><section className="cart-panel" onClick={e=>e.stopPropagation()}><div className="cart-head"><div><p className="eyebrow">ORDER PLACED</p><h2>Thank <em>you.</em></h2></div><button className="close-btn" onClick={()=>setPlacedOrderNumber("")}>×</button></div><p>Your order has been sent to CAFE BARBEQUE.</p><div style={{background:"#201d17",border:"1px solid #80652f",borderRadius:6,padding:14,margin:"12px 0"}}><p className="eyebrow" style={{marginBottom:6}}>YOUR ORDER CODE</p><h2 style={{margin:"0 0 14px",fontSize:26,letterSpacing:1}}>{placedOrderNumber}</h2><button type="button" className="gold-btn full" style={{width:"100%",margin:"0"}} onClick={copyOrderCode}>COPY ORDER CODE</button>{copyStatus&&<small className="muted" style={{display:"block",marginTop:9}}>{copyStatus}</small>}</div><p className="muted">Save this order number and your phone number to track your order.</p><a className="gold-btn full" href="/track">TRACK MY ORDER ↗</a></section></div>}
    <header className="nav wrap"><a className="brand" href="/">{logoUrl&&<img src={logoUrl} alt="CAFE BARBEQUE logo"/>}<span>CAFE <b>BARBEQUE</b><small>MENU</small></span></a><div style={{display:"flex",gap:"10px",alignItems:"center"}}><a className="outline-btn" href="/track">TRACK ORDER</a><button className="outline-btn" onClick={()=>setCartOpen(true)}>Your order <span className="count">{count}</span></button></div></header>

    <section className="menu-section wrap" id="menu"><div className="section-top"><div><p className="eyebrow">CAFE BARBEQUE · KUNDARA</p><h2>Our <em>Menu.</em></h2><p className="muted">Food, options and prices.</p><a className="text-link" href="/track">TRACK YOUR ORDER ↗</a></div><button className="outline-btn" onClick={()=>setCartOpen(true)}>VIEW CART ({count})</button></div>
      {!loading&&dishes.length>0&&<div className="filters">{categories.map(c=><button key={c} className={category===c?"filter active":"filter"} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
      {loading?<p className="menu-message">Preparing the menu…</p>:loadError?<p className="menu-message">{loadError}</p>:dishes.length===0?<div className="menu-empty"><p className="eyebrow">FRESH FROM THE GRILL</p><h3>Our menu is being prepared.</h3><p className="muted">Please call us for today’s specials.</p><a className="text-link" href="tel:+918590977157">CALL +91 85909 77157</a></div>:<div className="dish-grid">{items.map(d=><article className="dish-card" key={d.id}><div className="dish-photo">{d.image_url?<img src={d.image_url} alt={d.name}/>:<div className="dish-placeholder">CAFE BARBEQUE</div>}<span>FRESHLY PREPARED</span></div><div className="dish-info"><p className="dish-category">{d.category}</p><h3>{d.name}</h3><p className="dish-desc">{d.description||"Prepared fresh at CAFE BARBEQUE."}</p><div className="dish-bottom">{d.price_options?.length?<div className="dish-size-options">{d.price_options.map(o=><button className="add-btn" key={o.label} onClick={()=>addToCart(`${d.id}::${o.label}`)}>{o.label} · ₹{o.price} ＋</button>)}</div>:<><b>₹{Number(d.price).toFixed(0)}</b><button className="add-btn" onClick={()=>addToCart(d.id)}>＋ ADD</button></>}</div></div></article>)}</div>}
    </section>
    <div className="sticky-cart"><div className="sticky-cart-summary"><b>{count} {count===1?"item":"items"} in cart</b><span>₹{total}</span></div><button className="gold-btn" onClick={()=>setCartOpen(true)}>VIEW CART ↗</button></div>

    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><section className="cart-panel" onClick={e=>e.stopPropagation()}><div className="cart-head"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your <em>order.</em></h2></div><button className="close-btn" onClick={()=>setCartOpen(false)}>×</button></div>{dishes.flatMap(d=>d.price_options?.length?d.price_options.filter(o=>cart[`${d.id}::${o.label}`]).map(o=><div className="cart-line" key={`${d.id}::${o.label}`}><div><b>{d.name} ({o.label})</b><small>₹{o.price} each</small></div><div className="qty"><button onClick={()=>setCart(v=>({...v,[`${d.id}::${o.label}`]:Math.max(0,(v[`${d.id}::${o.label}`]||0)-1)}))}>−</button>{cart[`${d.id}::${o.label}`]}<button onClick={()=>setCart(v=>({...v,[`${d.id}::${o.label}`]:(v[`${d.id}::${o.label}`]||0)+1}))}>＋</button></div><b>₹{o.price*cart[`${d.id}::${o.label}`]}</b></div>):(cart[d.id]?[<div className="cart-line" key={d.id}><div><b>{d.name}</b><small>₹{d.price} each</small></div><div className="qty"><button onClick={()=>setCart(v=>({...v,[d.id]:Math.max(0,(v[d.id]||0)-1)}))}>−</button>{cart[d.id]}<button onClick={()=>setCart(v=>({...v,[d.id]:(v[d.id]||0)+1}))}>＋</button></div><b>₹{d.price*cart[d.id]}</b></div>]:[]))}{!count&&<p className="muted">Your cart is waiting for something delicious.</p>}<div className="cart-total"><span>Subtotal</span><b>₹{total}</b></div><p className="eyebrow">DELIVERY DETAILS</p><input placeholder="Your name" value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})}/><input placeholder="Phone number" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})}/><textarea placeholder="Delivery address" value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})}/><textarea placeholder="Extra items / special instructions (e.g. extra mayonnaise, kuboos, sauce)" value={customerNotes} onChange={e=>setCustomerNotes(e.target.value)}/><button type="button" className="outline-btn" onClick={useCurrentLocation}>USE MY CURRENT LOCATION ↗</button>{locationStatus&&<small className="muted" style={{display:"block",lineHeight:1.6,margin:"8px 0"}}>{locationStatus}</small>}{locationLink&&<small className="muted" style={{display:"block",margin:"6px 0"}}>Map pin attached {locationAccuracy!==null?"· GPS accuracy ±"+locationAccuracy+" m":""} · <a href={locationLink} target="_blank" rel="noreferrer">Open map pin</a></small>}<input aria-label="Google Maps location link" placeholder="If GPS permission fails, paste Google Maps pin link here" value={locationLink} onChange={e=>setLocationLink(e.target.value)} style={{width:"100%",margin:"6px 0",padding:12,background:"#1b1a18",border:"1px solid #40372a",color:"#fff"}}/><button className="gold-btn full" disabled={!count||!customer.name||!customer.phone||!customer.address} onClick={order}>{placingOrder?"PLACING ORDER…":"PLACE ORDER"}</button>{orderStatus&&<small className="muted">{orderStatus}</small>}</section></div>}
  </main>;
}
