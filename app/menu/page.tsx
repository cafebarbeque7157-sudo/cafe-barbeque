"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type PriceOption={label:string;price:number};
type Dish = { id:string; name:string; category:string; description:string|null; price:number; price_options?:PriceOption[]; image_url:string|null; is_available:boolean };
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const phone = (process.env.NEXT_PUBLIC_RESTAURANT_PHONE || "918590977157").replace(/\D/g, "");

type DeliveryConfig={free_delivery_km:number;extra_km_fee:number;restaurant_latitude:number|null;restaurant_longitude:number|null;delivery_minutes_per_km:number;delivery_eta_buffer_minutes:number};
function extractMapCoordinates(value:string):{lat:number;lng:number}|null{
  const patterns=[/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,/![34]d(-?\d+(?:\.\d+)?)![34]d(-?\d+(?:\.\d+)?)/,/[?&](?:q|query|ll|center)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/];
  for(const pattern of patterns){const m=value.match(pattern);if(m){const lat=Number(m[1]),lng=Number(m[2]);if(Math.abs(lat)<=90&&Math.abs(lng)<=180)return {lat,lng};}}
  return null;
}



export default function Home() {
  const [dishes,setDishes]=useState<Dish[]>([]);
  const [logoUrl,setLogoUrl]=useState("");
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState("");
  const [category,setCategory]=useState("All");
  const [cart,setCart]=useState<Record<string,number>>({});
  const [customer,setCustomer]=useState({name:"",phone:"",address:""});
  const [orderType,setOrderType]=useState<"dine_in"|"takeaway"|"delivery">("delivery");
  const [paymentMethod,setPaymentMethod]=useState<"gpay"|"upi"|"cash">("cash");
  const [customerNotes,setCustomerNotes]=useState("");
  const [placedOrderNumber,setPlacedOrderNumber]=useState("");
  const [placedOrderPhone,setPlacedOrderPhone]=useState("");
  const [cartOpen,setCartOpen]=useState(false);
  const [orderStatus,setOrderStatus]=useState("");
  const [placingOrder,setPlacingOrder]=useState(false);
  const [locationLink,setLocationLink]=useState("");
  const [locationStatus,setLocationStatus]=useState("");
  const [locationAccuracy,setLocationAccuracy]=useState<number|null>(null);
  const [copyStatus,setCopyStatus]=useState("");
  const [deliveryConfig,setDeliveryConfig]=useState<DeliveryConfig>({free_delivery_km:4,extra_km_fee:10,restaurant_latitude:null,restaurant_longitude:null,delivery_minutes_per_km:4,delivery_eta_buffer_minutes:10});
  const [deliveryDistanceKm,setDeliveryDistanceKm]=useState<number|null>(null);
  const [gpayNumber,setGpayNumber]=useState("");
  const [upiQrUrl,setUpiQrUrl]=useState("");
  const [deliveryQuoteStatus,setDeliveryQuoteStatus]=useState("");
  useEffect(()=>{let live=true;(async()=>{
    if(!supabase){setLoadError("Menu is temporarily unavailable.");setLoading(false);return;}
    const [{data,error},{data:settings}]=await Promise.all([
      supabase.from("products").select("id,name,category,description,price,price_options,image_url,is_available").eq("is_available",true).order("created_at",{ascending:true}),
      supabase.from("site_settings").select("logo_path,free_delivery_km,extra_km_fee,restaurant_latitude,restaurant_longitude,delivery_minutes_per_km,delivery_eta_buffer_minutes,gpay_number,upi_qr_path").eq("id",1).maybeSingle()
    ]);
    if(!live)return;
    if(error)setLoadError("We could not load the menu right now. Please call the restaurant.");
    else setDishes((data||[]) as Dish[]);
    if(settings?.logo_path){const {data}=supabase.storage.from("cafe-assets").getPublicUrl(settings.logo_path);setLogoUrl(data.publicUrl);}if(settings?.gpay_number)setGpayNumber(String(settings.gpay_number));if(settings?.upi_qr_path){const {data}=supabase.storage.from("cafe-assets").getPublicUrl(settings.upi_qr_path);setUpiQrUrl(data.publicUrl);}if(settings){setDeliveryConfig({free_delivery_km:Number(settings.free_delivery_km??4),extra_km_fee:Number(settings.extra_km_fee??10),restaurant_latitude:settings.restaurant_latitude===null?null:Number(settings.restaurant_latitude),restaurant_longitude:settings.restaurant_longitude===null?null:Number(settings.restaurant_longitude),delivery_minutes_per_km:Number(settings.delivery_minutes_per_km??4),delivery_eta_buffer_minutes:Number(settings.delivery_eta_buffer_minutes??10)});}
    setLoading(false);
  })();return()=>{live=false}},[]);

  useEffect(()=>{
    if(orderType!=="delivery"||!locationLink.trim()){setDeliveryDistanceKm(null);setDeliveryQuoteStatus("");return;}
    const destination=extractMapCoordinates(locationLink);
    if(!destination){setDeliveryDistanceKm(null);setDeliveryQuoteStatus("Please use the GPS button or paste a full Google Maps pin link containing coordinates.");return;}
    if(deliveryConfig.restaurant_latitude===null||deliveryConfig.restaurant_longitude===null){setDeliveryDistanceKm(null);setDeliveryQuoteStatus("Delivery location is not configured by the restaurant yet. Please contact the restaurant to place an order.");return;}
    const controller=new AbortController();
    setDeliveryDistanceKm(null);setDeliveryQuoteStatus("Calculating road distance…");
    (async()=>{try{
      const originLat=deliveryConfig.restaurant_latitude as number,originLng=deliveryConfig.restaurant_longitude as number;
      const url="https://router.project-osrm.org/route/v1/driving/"+originLng+","+originLat+";"+destination.lng+","+destination.lat+"?overview=false";
      const response=await fetch(url,{signal:controller.signal});
      if(!response.ok)throw new Error("Route service unavailable");
      const result=await response.json();
      const metres=result?.routes?.[0]?.distance;
      if(typeof metres!=="number"||!Number.isFinite(metres))throw new Error("No driving route found");
      setDeliveryDistanceKm(Math.round((metres/1000)*100)/100);setDeliveryQuoteStatus("Road distance calculated. Partial kilometres beyond the free limit are rounded up for delivery pricing.");
    }catch(error){if(!controller.signal.aborted){setDeliveryDistanceKm(null);setDeliveryQuoteStatus("We could not calculate the road distance. Please retry your map pin or contact the restaurant.");}}})();
    return()=>controller.abort();
  },[orderType,locationLink,deliveryConfig.restaurant_latitude,deliveryConfig.restaurant_longitude]);
  const deliveryFee=deliveryDistanceKm===null?0:Math.ceil(Math.max(0,deliveryDistanceKm-deliveryConfig.free_delivery_km))*deliveryConfig.extra_km_fee;
  const categories=useMemo(()=>["All",...Array.from(new Set(dishes.map(d=>d.category).filter(Boolean)))],[dishes]);
  const items=useMemo(()=>dishes.filter(d=>category==="All"||d.category===category),[dishes,category]);
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  const total=dishes.reduce((sum,d)=>sum+((d.price_options?.length?d.price_options.reduce((s,o)=>s+o.price*(cart[`${d.id}::${o.label}`]||0),0):d.price*(cart[d.id]||0))),0);
  const addToCart=(key:string)=>{setCart(v=>({...v,[key]:(v[key]||0)+1}));setCartOpen(true);};
  const useCurrentLocation=()=>{if(!navigator.geolocation){setLocationStatus("GPS is not supported. Enter your address or paste a Google Maps pin link below.");return;}setLocationStatus("Requesting GPS permission. If prompted, tap Allow.");setLocationAccuracy(null);navigator.geolocation.getCurrentPosition(position=>{const accuracy=Math.round(position.coords.accuracy);const link=`https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;setLocationLink(link);setLocationAccuracy(accuracy);setLocationStatus("GPS location added (accuracy ±"+accuracy+" m).");},error=>{setLocationStatus(error.code===1?"Location permission is blocked. Android: Settings → Apps → Chrome (or the browser you use) → Permissions → Location → Allow. Also turn on phone Location, then reload this page. Or paste a Google Maps pin link below.":error.code===2?"GPS signal unavailable. Turn on phone Location and Google Location Accuracy, then try again. Or paste a map pin link below.":"GPS timed out. Turn on Location and try again, or paste a Google Maps pin link below.");},{enableHighAccuracy:true,timeout:45000,maximumAge:0});};
  const copyOrderCode=async()=>{const value=placedOrderNumber;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);}else{const el=document.createElement("textarea");el.value=value;el.style.position="fixed";el.style.opacity="0";document.body.appendChild(el);el.select();document.execCommand("copy");el.remove();}setCopyStatus("Order code copied successfully.");}catch{setCopyStatus("Copy failed. Long-press the order code above and choose Copy.");}};
  const order=async()=>{
    if(!supabase||!customer.name.trim()||!customer.phone.trim()||(orderType==="delivery"&&(!customer.address.trim()||deliveryDistanceKm===null))||!count||placingOrder)return;
    const whatsappWindow=window.open("about:blank","_blank");
    setPlacingOrder(true);setOrderStatus("Saving your order…");
    const orderNo="CB"+crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase();
    const orderItems=dishes.flatMap(d=>d.price_options?.length
      ?d.price_options.filter(o=>cart[`${d.id}::${o.label}`]).map(o=>({product_id:d.id,name:d.name,variant:o.label,quantity:cart[`${d.id}::${o.label}`],unit_price:o.price,line_total:o.price*cart[`${d.id}::${o.label}`]}))
      :(cart[d.id]?[{product_id:d.id,name:d.name,variant:null,quantity:cart[d.id],unit_price:d.price,line_total:d.price*cart[d.id]}]:[]));
    const orderAddress=orderType==="delivery"?customer.address.trim()+(locationLink?"\nLocation: "+locationLink:""):orderType==="dine_in"?"Dine-in":"Takeaway pickup";
    const {error}=await supabase.from("orders").insert({order_number:orderNo,customer_name:customer.name.trim(),customer_phone:customer.phone.trim(),delivery_address:orderAddress,customer_notes:customerNotes.trim()||null,items:orderItems,subtotal:total,total,order_type:orderType,payment_method:paymentMethod,delivery_distance_km:orderType==="delivery"?deliveryDistanceKm:null,delivery_fee:orderType==="delivery"?deliveryFee:0,status:"new"});
    if(error){setOrderStatus("We could not save your order. Please try again or call the restaurant.");setPlacingOrder(false);return;}
    setPlacedOrderNumber(orderNo);
    setPlacedOrderPhone(customer.phone.trim());
    const whatsappLines=[
      "NEW CAFE BARBEQUE ORDER",
      "Order: "+orderNo,
      "Customer: "+customer.name.trim(),
      "Phone: "+customer.phone.trim(),
      "Type: "+(orderType==="dine_in"?"Dine-in":orderType==="takeaway"?"Takeaway":"Delivery"),
      "Items:",
      ...orderItems.map(item=>"- "+item.name+(item.variant?" ("+item.variant+")":"")+" x"+item.quantity+" = ₹"+item.line_total),
      "Subtotal: ₹"+total,
      "Delivery fee: ₹"+(orderType==="delivery"?deliveryFee:0),
      "Total: ₹"+(total+(orderType==="delivery"?deliveryFee:0)),
      "Payment: "+paymentMethod.toUpperCase(),
      "Address: "+orderAddress,
      customerNotes.trim()?"Notes: "+customerNotes.trim():"",
      "Track: "+window.location.origin+"/track?code="+orderNo
    ].filter(Boolean).join("\n");
    if(whatsappWindow)whatsappWindow.location.href="https://wa.me/"+phone+"?text="+encodeURIComponent(whatsappLines);
    setOrderStatus("Your order has been placed successfully.");
    setCart({});setCustomer({name:"",phone:"",address:""});setCustomerNotes("");setOrderType("delivery");setPaymentMethod("cash");setLocationLink("");setLocationStatus("");setLocationAccuracy(null);setDeliveryDistanceKm(null);setDeliveryQuoteStatus("");setCopyStatus("");setPlacingOrder(false);
    setCartOpen(false);
    window.location.href="/track?code="+encodeURIComponent(orderNo)+"&phone="+encodeURIComponent(customer.phone.trim());
  };
  return <main>
    {placedOrderNumber&&<div className="overlay" onClick={()=>setPlacedOrderNumber("")}><section className="cart-panel" onClick={e=>e.stopPropagation()}><div className="cart-head"><div><p className="eyebrow">ORDER PLACED</p><h2>Thank <em>you.</em></h2></div><button className="close-btn" onClick={()=>setPlacedOrderNumber("")}>×</button></div><p>Your order has been sent to CAFE BARBEQUE.</p><div style={{background:"#201d17",border:"1px solid #80652f",borderRadius:6,padding:14,margin:"12px 0"}}><p className="eyebrow" style={{marginBottom:6}}>YOUR ORDER CODE</p><h2 style={{margin:"0 0 14px",fontSize:26,letterSpacing:1}}>{placedOrderNumber}</h2><button type="button" className="gold-btn full" style={{width:"100%",margin:"0"}} onClick={copyOrderCode}>COPY ORDER CODE</button>{copyStatus&&<small className="muted" style={{display:"block",marginTop:9}}>{copyStatus}</small>}</div><p className="muted">Save this order number and your phone number to track your order.</p><a className="gold-btn full" href={`/track?code=${encodeURIComponent(placedOrderNumber)}&phone=${encodeURIComponent(placedOrderPhone)}`}>TRACK MY ORDER ↗</a></section></div>}
    <header className="nav wrap"><a className="brand" href="/">{logoUrl&&<img src={logoUrl} alt="CAFE BARBEQUE logo"/>}<span>CAFE <b>BARBEQUE</b><small>MENU</small></span></a><div style={{display:"flex",gap:"10px",alignItems:"center"}}><a className="outline-btn" href="/track">TRACK ORDER</a><button className="outline-btn" onClick={()=>setCartOpen(true)}>Your order <span className="count">{count}</span></button></div></header>

    <section className="menu-section wrap" id="menu"><div className="section-top"><div><p className="eyebrow">CAFE BARBEQUE · KUNDARA</p><h2>Our <em>Menu.</em></h2><p className="muted">Explore our freshly prepared favourites, choose your portion and add it to your order.</p><a className="text-link" href="/track">TRACK YOUR ORDER ↗</a></div><button className="outline-btn" onClick={()=>setCartOpen(true)}>YOUR CART ({count})</button></div>
      {!loading&&dishes.length>0&&<div className="filters">{categories.map(c=><button key={c} className={category===c?"filter active":"filter"} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
      {loading?<p className="menu-message">Preparing the menu…</p>:loadError?<p className="menu-message">{loadError}</p>:dishes.length===0?<div className="menu-empty"><p className="eyebrow">FRESH FROM THE GRILL</p><h3>Our menu is being prepared.</h3><p className="muted">Please call us for today’s specials.</p><a className="text-link" href="tel:+918590977157">CALL +91 85909 77157</a></div>:<div className="dish-grid">{items.map(d=><article className="dish-card" key={d.id}><div className="dish-text-mark"><span>CAFE BARBEQUE</span><i>✦</i><span>FRESHLY PREPARED</span></div><div className="dish-info"><p className="dish-category">{d.category}</p><h3>{d.name}</h3><p className="dish-desc">{d.description||"Freshly prepared with flavour in every bite."}</p><div className="dish-bottom">{d.price_options?.length?<div className="dish-size-options">{d.price_options.map(o=><button className="add-btn" key={o.label} onClick={()=>addToCart(`${d.id}::${o.label}`)}>{o.label} · ₹{o.price} ＋</button>)}</div>:<><b>₹{Number(d.price).toFixed(0)}</b><button className="add-btn" onClick={()=>addToCart(d.id)}>＋ ADD TO ORDER</button></>}</div></div></article>)}</div>}
    </section>
    <div className="sticky-cart"><div className="sticky-cart-summary"><b>{count} {count===1?"item":"items"} in cart</b><span>₹{total}</span></div><button className="gold-btn" onClick={()=>setCartOpen(true)}>VIEW CART ↗</button></div>

    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><section className="cart-panel" onClick={e=>e.stopPropagation()}><div className="cart-head"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your <em>order.</em></h2></div><button className="close-btn" onClick={()=>setCartOpen(false)}>×</button></div>{dishes.flatMap(d=>d.price_options?.length?d.price_options.filter(o=>cart[`${d.id}::${o.label}`]).map(o=><div className="cart-line" key={`${d.id}::${o.label}`}><div><b>{d.name} ({o.label})</b><small>₹{o.price} each</small></div><div className="qty"><button onClick={()=>setCart(v=>({...v,[`${d.id}::${o.label}`]:Math.max(0,(v[`${d.id}::${o.label}`]||0)-1)}))}>−</button>{cart[`${d.id}::${o.label}`]}<button onClick={()=>setCart(v=>({...v,[`${d.id}::${o.label}`]:(v[`${d.id}::${o.label}`]||0)+1}))}>＋</button></div><b>₹{o.price*cart[`${d.id}::${o.label}`]}</b></div>):(cart[d.id]?[<div className="cart-line" key={d.id}><div><b>{d.name}</b><small>₹{d.price} each</small></div><div className="qty"><button onClick={()=>setCart(v=>({...v,[d.id]:Math.max(0,(v[d.id]||0)-1)}))}>−</button>{cart[d.id]}<button onClick={()=>setCart(v=>({...v,[d.id]:(v[d.id]||0)+1}))}>＋</button></div><b>₹{d.price*cart[d.id]}</b></div>]:[]))}{!count&&<p className="muted">Your cart is waiting for something delicious.</p>}<div className="cart-total"><span>Subtotal</span><b>₹{total.toFixed(2)}</b></div>{orderType==="delivery"&&deliveryDistanceKm!==null&&<><div className="cart-total" style={{padding:"5px 0"}}><span>Delivery distance</span><b>{deliveryDistanceKm.toFixed(2)} km</b></div><div className="cart-total" style={{padding:"5px 0"}}><span>Delivery charge {deliveryDistanceKm<=deliveryConfig.free_delivery_km?"(Free up to "+deliveryConfig.free_delivery_km+" km)":""}</span><b>{deliveryFee===0?"FREE":"₹"+deliveryFee.toFixed(2)}</b></div></>}<div className="cart-total" style={{borderTop:"1px solid #514238",paddingTop:14}}><span>Total payable</span><b>₹{(total+(orderType==="delivery"?deliveryFee:0)).toFixed(2)}</b></div><p className="eyebrow">ORDER TYPE</p><select value={orderType} onChange={e=>setOrderType(e.target.value as "dine_in"|"takeaway"|"delivery")} style={{width:"100%",margin:"6px 0 14px",padding:12,background:"#1b1a18",border:"1px solid #40372a",color:"#fff"}}><option value="dine_in">Dine-in</option><option value="takeaway">Takeaway</option><option value="delivery">Delivery</option></select><p className="eyebrow">PAYMENT METHOD</p><select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value as "gpay"|"upi"|"cash")} style={{width:"100%",margin:"6px 0 14px",padding:12,background:"#1b1a18",border:"1px solid #40372a",color:"#fff"}}><option value="gpay">Google Pay</option><option value="upi">UPI</option><option value="cash">{orderType==="delivery"?"Cash on Delivery":orderType==="takeaway"?"Cash on Pickup":"Cash at Restaurant"}</option></select>{(paymentMethod==="gpay"||paymentMethod==="upi")&&<div style={{border:"1px solid #80652f",borderRadius:6,padding:14,margin:"0 0 16px",background:"#201d17"}}><b style={{display:"block",marginBottom:8}}>{paymentMethod==="gpay"?"Pay with Google Pay":"Pay with UPI"}</b>{gpayNumber?<p style={{margin:"6px 0 10px"}}>Google Pay number: <strong>{gpayNumber}</strong> <button type="button" className="outline-btn" style={{marginLeft:8}} onClick={()=>{navigator.clipboard?.writeText(gpayNumber);setCopyStatus("Google Pay number copied.");}}>COPY NUMBER</button></p>:<p className="muted">Google Pay number has not been added by the restaurant yet.</p>}{upiQrUrl&&<div style={{marginTop:10}}><p className="muted">Scan this QR code using your payment app:</p><img src={upiQrUrl} alt="CAFE BARBEQUE UPI QR code" style={{display:"block",width:"min(220px,100%)",height:"auto",margin:"8px auto",background:"#fff",padding:8,borderRadius:6}}/></div>}<small className="muted" style={{display:"block",lineHeight:1.5}}>Complete payment in your payment app, then place the order. The restaurant will verify the payment. This website does not confirm payment automatically.</small></div>}{paymentMethod==="cash"&&<small className="muted" style={{display:"block",lineHeight:1.5,margin:"-6px 0 14px"}}>{orderType==="delivery"?"Pay cash when your delivery arrives.":orderType==="takeaway"?"Pay cash when you collect your order.":"Pay cash at the restaurant."}</small>}<p className="eyebrow">CUSTOMER DETAILS</p><input placeholder="Your name" value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})}/><input placeholder="Phone number" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})}/>{orderType==="delivery"&&<textarea placeholder="Delivery address" value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})}/>}<textarea placeholder="Extra items / special instructions (e.g. extra mayonnaise, kuboos, sauce)" value={customerNotes} onChange={e=>setCustomerNotes(e.target.value)}/>{orderType==="delivery"&&<><button type="button" className="outline-btn" onClick={useCurrentLocation}>USE MY CURRENT LOCATION ↗</button>{locationStatus&&<small className="muted" style={{display:"block",lineHeight:1.6,margin:"8px 0"}}>{locationStatus}</small>}{locationLink&&<small className="muted" style={{display:"block",margin:"6px 0"}}>Map pin attached {locationAccuracy!==null?"· GPS accuracy ±"+locationAccuracy+" m":""} · <a href={locationLink} target="_blank" rel="noreferrer">Open map pin</a></small>}<input aria-label="Google Maps location link" placeholder="If GPS permission fails, paste Google Maps pin link here" value={locationLink} onChange={e=>setLocationLink(e.target.value)} style={{width:"100%",margin:"6px 0",padding:12,background:"#1b1a18",border:"1px solid #40372a",color:"#fff"}}/><div className="delivery-quote-note" style={{fontSize:12,lineHeight:1.6,color:"#bdb3a2",margin:"12px 0"}}>{deliveryQuoteStatus||"Add a delivery map pin to calculate the road distance and delivery charge."}</div></> }<button className="gold-btn full" disabled={!count||!customer.name||!customer.phone||(orderType==="delivery"&&(!customer.address||deliveryDistanceKm===null))||placingOrder} onClick={order}>{placingOrder?"PLACING ORDER…":orderType==="delivery"&&deliveryDistanceKm===null?"CALCULATE DELIVERY FIRST":"PLACE ORDER · ₹"+(total+(orderType==="delivery"?deliveryFee:0)).toFixed(2)}</button>{orderStatus&&<small className="muted">{orderStatus}</small>}</section></div>}
  </main>;
}
