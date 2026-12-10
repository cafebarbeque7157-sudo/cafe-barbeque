"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {createClient} from "@supabase/supabase-js";
const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL||"";
const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"";
const supabase=supabaseUrl&&supabaseKey?createClient(supabaseUrl,supabaseKey):null;
type GalleryItem={id:string;name:string;image_url:string};
export default function Home(){
 const [galleryItems,setGalleryItems]=useState<GalleryItem[]>([]);const [menuPhotoItems,setMenuPhotoItems]=useState<GalleryItem[]>([]);const [aboutImageOneUrl,setAboutImageOneUrl]=useState("");const [aboutImageTwoUrl,setAboutImageTwoUrl]=useState("");const [rotationItems,setRotationItems]=useState<GalleryItem[]>([]);const [rotationEnabled,setRotationEnabled]=useState(true);const [rotationSpeed,setRotationSpeed]=useState(34);const [rotationPauseOnHover,setRotationPauseOnHover]=useState(true);
 const [logoUrl,setLogoUrl]=useState("");
 const [offers,setOffers]=useState<{id:string;title:string;description:string|null;offer_label:string|null}[]>([]);
 useEffect(()=>{
  let live=true;if(!supabase)return;
  Promise.all([
   supabase.from("gallery_items").select("id,title,caption,image_url").eq("display_area","gallery").eq("is_active",true).order("sort_order").order("created_at",{ascending:false}).limit(12),
   supabase.from("products").select("id,name,image_url").eq("is_available",true).not("image_url","is",null).order("created_at",{ascending:false}).limit(12),
   supabase.from("site_settings").select("logo_path,about_image_one_path,about_image_two_path,rotation_enabled,rotation_speed_seconds,rotation_pause_on_hover").eq("id",1).maybeSingle(),
   supabase.from("site_offers").select("id,title,description,offer_label").eq("is_active",true).order("starts_at",{ascending:false}).limit(8),
   supabase.from("gallery_items").select("id,title,caption,image_url").eq("display_area","rotation").eq("is_active",true).order("sort_order").order("created_at",{ascending:false}).limit(12)
  ]).then(([gallery,products,settings,offerData,rotation])=>{
   if(!live)return;
   const curated=(gallery.data||[]).map((item:any)=>({id:item.id,name:item.title,image_url:item.image_url}));
   const productPhotos=(products.data||[]).map((item:any)=>({id:item.id,name:item.name,image_url:item.image_url}));
   setGalleryItems(curated);setMenuPhotoItems(productPhotos);
   const aboutOne=settings.data?.about_image_one_path,aboutTwo=settings.data?.about_image_two_path;
   if(aboutOne&&supabase)setAboutImageOneUrl(supabase.storage.from("cafe-assets").getPublicUrl(aboutOne).data.publicUrl);
   if(aboutTwo&&supabase)setAboutImageTwoUrl(supabase.storage.from("cafe-assets").getPublicUrl(aboutTwo).data.publicUrl);
   setRotationItems((rotation.data||[]).map((item:any)=>({id:item.id,name:item.title,image_url:item.image_url})));
   setRotationEnabled(settings.data?.rotation_enabled??true);setRotationSpeed(settings.data?.rotation_speed_seconds??34);setRotationPauseOnHover(settings.data?.rotation_pause_on_hover??true);
   setOffers((offerData.data||[]) as {id:string;title:string;description:string|null;offer_label:string|null}[]);
   const path=settings.data?.logo_path;
   if(path&&supabase){const {data}=supabase.storage.from("cafe-assets").getPublicUrl(path);setLogoUrl(data.publicUrl)}
  }).catch(()=>{});
  return()=>{live=false};
 },[]);
 const fallback:GalleryItem[]=[
  {id:"f1",name:"Charcoal grilled favourites",image_url:"https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=1200&q=85"},
  {id:"f2",name:"Fresh from the grill",image_url:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85"},
  {id:"f3",name:"A feast to share",image_url:"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=85"},
  {id:"f4",name:"Made for good times",image_url:"https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=900&q=85"}
 ];
 const photos=galleryItems;const aboutPhotoOne=aboutImageOneUrl||fallback[0].image_url;const aboutPhotoTwo=aboutImageTwoUrl||fallback[1].image_url;const rotationPhotos=rotationItems;
 return <main className="cb-home">
  <div className="announcement">CHARCOAL GRILLED <span>✦</span> FRESHLY PREPARED <span>✦</span> KUNDARA</div>
  <header className="nav wrap"><a className="brand" href="/" aria-label="CAFE BARBEQUE home">{logoUrl?<img className="site-logo" src={logoUrl} alt="CAFE BARBEQUE logo"/>:<span>CAFE <b>BARBEQUE</b><small>GRILL · EAT · ENJOY</small></span>}</a><nav><a href="/">Home</a><Link href="/menu">Menu</Link><a href="/menu#story">Our story</a><a href="/menu#visit">Visit us</a></nav><div className="nav-actions"><Link className="outline-btn" href="/menu">ORDER ONLINE ↗</Link><Link className="admin-login-link" href="/admin">ADMIN LOGIN ↗</Link></div></header>
  <section className="hero cb-hero" id="home"><div className="hero-image"/><div className="hero-content wrap"><p className="eyebrow">WELCOME TO CAFE BARBEQUE</p><h1>GOOD FOOD.<br/><em>GREAT MOMENTS.</em></h1><p className="hero-copy">Arabic-style grills, signature Al Faham, crispy broasted chicken and more — freshly prepared for the people of Kundara.</p><div className="hero-actions"><Link className="gold-btn" href="/menu">EXPLORE OUR MENU <span>↗</span></Link><a className="text-link" href="https://wa.me/918590977157">WHATSAPP US ↗</a></div><div className="hero-note"><span>★ 4.3 / 5</span><i/> Guest favourites <i/> Kundara, Kerala</div></div><div className="hero-stamp">GRILL<br/><b>· EAT ·</b><span>✦ ENJOY ✦</span></div></section>
  <section className="cb-highlights wrap"><div><span>✦</span><b>Freshly Prepared</b><small>Made to order with care</small></div><div><span>♨</span><b>Arabic-style Grills</b><small>Flavour from the flame</small></div><div><span>▣</span><b>Easy Online Ordering</b><small>Order directly from our menu</small></div><div><span>⌖</span><b>Kundara, Kerala</b><small>Visit us or order at home</small></div></section>
  <section className="cb-about wrap" id="about"><div className="cb-about-images"><img className="cb-about-main" src={aboutPhotoOne} alt="CAFE BARBEQUE welcome"/><div className="cb-about-note"><b>CAFE BARBEQUE</b><span>GRILL · EAT · ENJOY</span></div>{<img className="cb-about-small" src={aboutPhotoTwo} alt="CAFE BARBEQUE food"/>}</div><div className="cb-about-copy"><p className="eyebrow">A TASTE WORTH SHARING</p><h2>Welcome to <em>CAFE BARBEQUE.</em></h2><p>Good food brings people together. At CAFE BARBEQUE, Kundara, enjoy Arabic-style grilled chicken, flavour-packed Al Faham and Shawai, crispy fried and broasted chicken, shawarma, burgers and more.</p><p>Whether it is an evening snack, a meal with family or a get-together with friends, there is something delicious waiting for you.</p><Link className="text-link" href="/menu#story">DISCOVER OUR STORY ↗</Link></div></section>
  <section className="ticker"><span>AL FAHAM</span> ✦ <span>SHAWAI</span> ✦ <span>SHAWARMA</span> ✦ <span>BROASTED CHICKEN</span> ✦ <span>BURGERS & MORE</span></section>
  {offers.length>0&&<section className="offers-section wrap"><div className="gallery-heading"><div><p className="eyebrow">FRESH DEALS AT CAFE BARBEQUE</p><h2>Today's <em>offers.</em></h2><p>Limited-time treats, prepared with care.</p></div></div><div className="offers-grid">{offers.map(offer=><article className="offer-card" key={offer.id}>{offer.offer_label&&<span className="offer-badge">{offer.offer_label}</span>}<h3>{offer.title}</h3>{offer.description&&<p>{offer.description}</p>}<Link className="text-link" href="/menu">ORDER NOW ↗</Link></article>)}</div></section>}
  <section className="cb-popular wrap"><div className="gallery-heading"><div><p className="eyebrow">MADE FOR YOUR CRAVINGS</p><h2>Popular <em>favourites.</em></h2><p>Explore the flavours that make every visit special.</p></div><Link className="text-link" href="/menu">VIEW FULL MENU ↗</Link></div><div className="cb-popular-grid">{menuPhotoItems.slice(0,4).map((item,i)=><Link className="cb-popular-card" href="/menu" key={item.id}><img src={item.image_url} alt={item.name}/><span className="cb-popular-number">0{i+1}</span><div><h3>{item.name}</h3><small>EXPLORE MENU ↗</small></div></Link>)}</div></section>
  {rotationEnabled&&rotationPhotos.length>0&&<section className="photo3d-section wrap"><div className="gallery-heading"><div><p className="eyebrow">A LITTLE EXTRA DIMENSION</p><h2>Food in <em>motion.</em></h2><p>Take a closer look at our kitchen favourites.</p></div></div><div className="photo3d-stage" aria-label="Rotating 3D food photo gallery"><div className={"photo3d-ring"+(rotationPauseOnHover?" photo3d-pause-hover":"")} style={{animationDuration:`${rotationSpeed}s`}}>{rotationPhotos.slice(0,Math.min(rotationPhotos.length,8)).map((item,i)=><a className="photo3d-card" href={item.image_url} target="_blank" rel="noreferrer" key={item.id} style={{transform:`rotateY(${(360/Math.min(rotationPhotos.length,8))*i}deg) translateZ(clamp(135px,24vw,245px))`}}><img src={item.image_url} alt={item.name}/><span>{item.name}</span></a>)}</div></div><p className="photo3d-hint">AUTO ROTATING · TAP A PHOTO TO VIEW IT</p></section>}
  <section className="gallery-section wrap"><div className="gallery-heading"><div><p className="eyebrow">A LOOK INSIDE OUR KITCHEN</p><h2>Fresh from <em>our kitchen.</em></h2><p>Real moments and delicious favourites from CAFE BARBEQUE.</p></div></div><div className="gallery-grid">{photos.slice(0,8).map((item,i)=><a className={"gallery-tile gallery-tile-"+(i%4)} href={item.image_url} target="_blank" rel="noreferrer" key={item.id}><img src={item.image_url} alt={item.name}/><span>{item.name}</span></a>)}</div></section>
  <section className="visit wrap"><p className="eyebrow">YOUR TABLE IS WAITING</p><h2>Meet us in <em>Kundara.</em></h2><p>Kollam – Thirumangalam Road, Elampallor, Kundara, Kerala 691501</p><p>+91 85909 77157</p><div className="hero-actions"><Link className="gold-btn" href="/menu">ORDER ONLINE ↗</Link><a className="text-link" href="https://wa.me/918590977157">CHAT ON WHATSAPP ↗</a></div></section>
  <footer><div className="wrap footer-inner"><div className="brand footer-brand"><span>CAFE <b>BARBEQUE</b><small>GRILL · EAT · ENJOY</small></span></div><p>Good food. Good mood. Always.</p><small>© {new Date().getFullYear()} CAFE BARBEQUE · KUNDARA, KERALA</small></div></footer>
 </main>;
}
