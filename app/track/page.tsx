"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = url && key ? createClient(url, key) : null;

type TrackedOrder = {
  order_number: string;
  customer_name: string;
  items: { name: string; variant?: string | null; quantity: number; line_total: number }[];
  total: number;
  status: string;
  created_at: string;
  customer_notes: string | null;
  subtotal: number;
  delivery_distance_km: number | null;
  delivery_fee: number;
  estimated_delivery_at: string | null;
  out_for_delivery_at: string | null;
  order_type: "dine_in" | "takeaway" | "delivery";
  payment_method: "gpay" | "upi" | "cash";
};

const stages = [
  { key: "new", label: "Order Placed", detail: "We have received your order." },
  { key: "confirmed", label: "Accepted", detail: "The restaurant has accepted your order." },
  { key: "preparing", label: "Preparing", detail: "The restaurant is preparing your food fresh." },
  { key: "ready", label: "Ready", detail: "Your order is ready." },
  { key: "out_for_delivery", label: "Out for Delivery", detail: "Your order is on its way." },
  { key: "completed", label: "Completed", detail: "Your order has been completed." },
];

export default function TrackOrderPage() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  async function refreshTrackedOrder() {
    if (!supabase || !order) return;
    const { data, error } = await supabase.rpc("track_customer_order", {
      p_order_number: order.order_number,
      p_customer_phone: phone.trim(),
    });
    if (!error && data?.length) setOrder(data[0] as TrackedOrder);
  }

  async function copyOrderCode() { const value=order?.order_number || code.trim().toUpperCase(); try { if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);}else{const el=document.createElement("textarea");el.value=value;el.style.position="fixed";el.style.opacity="0";document.body.appendChild(el);el.select();document.execCommand("copy");el.remove();}setCopyStatus("Order code copied successfully."); } catch { setCopyStatus("Copy failed. Long-press the order code and choose Copy."); } }

  async function findOrder() {
    if (!supabase || !code.trim() || !phone.trim()) return;
    setLoading(true);
    setMessage("");
    const { data, error } = await supabase.rpc("track_customer_order", {
      p_order_number: code.trim().toUpperCase(),
      p_customer_phone: phone.trim(),
    });
    if (error) {
      setOrder(null);
      setMessage("We could not check the order right now. Please try again.");
    } else if (!data || data.length === 0) {
      setOrder(null);
      setMessage("No matching order found. Check the Order Code and phone number.");
    } else {
      setOrder(data[0] as TrackedOrder);
      setMessage("Order details loaded.");
    }
    setLoading(false);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryCode = params.get("code");
    const queryPhone = params.get("phone") || window.sessionStorage.getItem("cafe-track-phone");
    if (queryCode) setCode(queryCode.trim().toUpperCase());
    if (queryPhone) { setPhone(queryPhone.trim()); window.sessionStorage.removeItem("cafe-track-phone"); }
    if (queryCode && queryPhone) {
      void (async () => {
        if (!supabase) { setMessage("Order tracking is temporarily unavailable."); return; }
        setLoading(true);
        const { data, error } = await supabase.rpc("track_customer_order", {
          p_order_number: queryCode.trim().toUpperCase(),
          p_customer_phone: queryPhone.trim(),
        });
        if (error) {
          setMessage("We could not load this order yet. Please check your connection and try again.");
        } else if (!data || data.length === 0) {
          setMessage("Order not found. Please check your Order Code and phone number.");
        } else {
          setOrder(data[0] as TrackedOrder);
          setMessage("Live order tracking is active.");
        }
        setLoading(false);
      })();
    }
  }, []);

  useEffect(() => {
    if (!order || !supabase) return;
    const channel = supabase.channel("customer-track-" + order.order_number)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders", filter: "order_number=eq." + order.order_number }, () => {
        void refreshTrackedOrder();
      }).subscribe();
    const timer = window.setInterval(async () => {
      const { data } = await supabase.rpc("track_customer_order", {
        p_order_number: order.order_number,
        p_customer_phone: phone.trim(),
      });
      if (data?.length) setOrder(data[0] as TrackedOrder);
    }, 5000);
    return () => { window.clearInterval(timer); void supabase.removeChannel(channel); };
  }, [order?.order_number, phone]);

  const displayStages = stages
    .filter(stage => order?.order_type === "delivery" || stage.key !== "out_for_delivery")
    .map(stage => stage.key === "ready" && order && order.order_type !== "delivery" ? { ...stage, label: "Ready for collection", detail: "Your order is ready. Please collect it from the restaurant." } : stage);
  const currentIndex = order ? displayStages.findIndex(s => s.key === order.status) : -1;
  const cancelled = order?.status === "cancelled";
  const etaMinutesRemaining = order?.estimated_delivery_at ? Math.max(0, Math.ceil((new Date(order.estimated_delivery_at).getTime() - Date.now()) / 60000)) : null;

  return (
    <main style={{ minHeight: "100vh", background: "#0b0f10", color: "#f5f0e6", padding: "24px 16px 64px" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <a href="/menu" style={{ color: "#e6a36f", textDecoration: "none", letterSpacing: 1, fontSize: 13 }}>← BACK TO MENU</a>
        <header style={{ padding: "36px 0 24px" }}>
          <p style={{ color: "#e6a36f", letterSpacing: 3, fontSize: 11 }}>CAFE BARBEQUE · KUNDARA</p>
          <h1 style={{ fontSize: "clamp(34px,7vw,52px)", margin: "8px 0" }}>Track your <em>order.</em></h1>
          <p style={{ color: "#aaa49a" }}>Enter your Order Code and phone number to see live order progress.</p>
        </header>

        <section style={{ background: "#1c2221", border: "1px solid #393a36", borderRadius: 16, padding: 22 }}>
          <label style={{ display: "block", color: "#e6a36f", fontSize: 12, marginBottom: 7 }}>ORDER CODE</label>
          <input value={code} onChange={e => setCode(e.target.value)} placeholder="Example: CBXXXXXXXXXX" autoCapitalize="characters" style={fieldStyle} />
          <label style={{ display: "block", color: "#e6a36f", fontSize: 12, margin: "16px 0 7px" }}>PHONE NUMBER USED FOR ORDER</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Your phone number" inputMode="tel" style={fieldStyle} />
          <button onClick={findOrder} disabled={loading || !code.trim() || !phone.trim()} style={{ ...buttonStyle, opacity: loading || !code.trim() || !phone.trim() ? .55 : 1 }}>
            {loading ? "CHECKING…" : "TRACK ORDER"}
          </button>
          {(message || loading) && <p style={{ color: "#c7bfae", fontSize: 13, marginBottom: 0 }}>{loading ? "Loading your order…" : message}</p>}
        </section>

        {order && <section style={{ marginTop: 20, background: "#1c2221", border: "1px solid #393a36", borderRadius: 16, padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <div><p style={{ color: "#e6a36f", fontSize: 11, letterSpacing: 2, margin: 0 }}>ORDER NUMBER</p><h2 style={{ margin: "6px 0" }}>{order.order_number}</h2><button onClick={copyOrderCode} style={{ ...buttonStyle, display:"block", width: "100%", marginTop: 12, padding: "12px 14px" }}>COPY ORDER CODE</button>{copyStatus && <p style={{ color: "#c7bfae", fontSize: 12, marginBottom:0 }}>{copyStatus}</p>}</div>
            <span style={{ color: cancelled ? "#ff9b8f" : "#e6a36f", border: "1px solid currentColor", padding: "7px 12px", borderRadius: 30, fontSize: 12 }}>{cancelled ? "CANCELLED" : stages[currentIndex]?.label || order.status}</span>
          </div>
          <p style={{ color: "#aaa49a", fontSize: 13 }}>Placed {new Date(order.created_at).toLocaleString("en-IN")}</p><p style={{color:"#c7bfae",fontSize:13}}>Order type: <b>{order.order_type==="dine_in"?"Dine-in":order.order_type==="takeaway"?"Takeaway":"Delivery"}</b> · Payment: <b>{order.payment_method==="gpay"?"Google Pay":order.payment_method==="upi"?"UPI":"Cash"}</b></p>{order.status==="out_for_delivery"&&order.estimated_delivery_at&&<div style={{background:"#24201b",border:"1px solid #9a6544",borderRadius:12,padding:16,margin:"16px 0"}}><p style={{color:"#e6a36f",fontSize:11,letterSpacing:2,margin:"0 0 6px"}}>ESTIMATED ARRIVAL</p><h3 style={{fontSize:28,margin:"0 0 5px",color:"#f0b988"}}>{new Date(order.estimated_delivery_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</h3><p style={{color:"#c7bfae",fontSize:12,margin:0}}>{etaMinutesRemaining===null?"Approximate delivery time based on road distance and a traffic allowance.":etaMinutesRemaining>0?"Approximately "+etaMinutesRemaining+" minutes remaining.":"Your estimated arrival time is now. Please contact the restaurant if your delivery is delayed."}</p></div>}
          {cancelled ? <p style={{ color: "#ff9b8f" }}>This order was cancelled. Please contact the restaurant if you need help.</p> :
            <div style={{ margin: "26px 0" }}>
              {displayStages.map((stage, i) => {
                const done = currentIndex >= i;
                const active = currentIndex === i;
                return <div key={stage.key} style={{ display: "flex", gap: 14, minHeight: 68 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 22 }}>
                    <span style={{ width: 18, height: 18, borderRadius: 20, background: done ? "#e6a36f" : "#393a36", border: "2px solid " + (done ? "#e6a36f" : "#746b60") }} />
                    {i < stages.length - 1 && <span style={{ width: 2, flex: 1, background: done && currentIndex > i ? "#e6a36f" : "#393a36" }} />}
                  </div>
                  <div style={{ paddingBottom: 16 }}><b style={{ color: active ? "#f0b988" : done ? "#f5f0e6" : "#8b8175" }}>{stage.label}</b><p style={{ margin: "4px 0 0", fontSize: 12, color: "#999187" }}>{stage.detail}</p></div>
                </div>;
              })}
            </div>}
          <div style={{ borderTop: "1px solid #393a36", paddingTop: 16 }}>
            <h3 style={{ color: "#e6a36f", fontSize: 13, letterSpacing: 1 }}>ORDER SUMMARY</h3>
            {(order.items || []).map((item, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "7px 0", fontSize: 13 }}><span>{item.name}{item.variant ? " (" + item.variant + ")" : ""} × {item.quantity}</span><b>₹{Number(item.line_total).toFixed(0)}</b></div>)}
            {order.customer_notes && <p style={{ color: "#c6bba7", fontSize: 13 }}>Special instructions: {order.customer_notes}</p>}
            {order.order_type==="delivery"&&<><div style={{display:"flex",justifyContent:"space-between",padding:"7px 0",fontSize:13}}><span>Delivery distance</span><b>{order.delivery_distance_km===null?"Not available":Number(order.delivery_distance_km).toFixed(2)+" km"}</b></div><div style={{display:"flex",justifyContent:"space-between",padding:"7px 0",fontSize:13}}><span>Delivery charge</span><b>{Number(order.delivery_fee||0)===0?"FREE":"₹"+Number(order.delivery_fee).toFixed(2)}</b></div></>}<div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #514238", marginTop: 10, paddingTop: 14, fontSize: 18 }}><b>Total</b><b style={{ color: "#f0b988" }}>₹{Number(order.total).toFixed(0)}</b></div>
          </div>
          <p style={{ color: "#8b8175", fontSize: 11, marginTop: 18 }}>Live updates appear automatically when the restaurant changes your order status. Keep this page open to follow each step.</p>
        </section>}
      </div>
    </main>
  );
}

const fieldStyle: React.CSSProperties = { width: "100%", boxSizing: "border-box", background: "#0b0f10", color: "#f5f0e6", border: "1px solid #554b40", borderRadius: 9, padding: "14px 12px", fontSize: 16 };
const buttonStyle: React.CSSProperties = { width: "100%", marginTop: 18, border: 0, borderRadius: 9, padding: 15, background: "#e6a36f", color: "#16130d", fontWeight: 700, letterSpacing: 1, cursor: "pointer" };
