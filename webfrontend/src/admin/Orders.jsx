import { useEffect, useRef, useState } from "react";
import { Download, Eye, RefreshCw, X } from "lucide-react";
import API from "../services/api";
import AdminFilters, { useAdminFilter } from "./AdminFilters";
import { canShip, downloadSheet } from "./shippingSheet";
import { optimize } from "../utils/optimizeImage";

const price = n => "₹" + Number(n).toLocaleString("en-IN");
const date = value => new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const day = value => new Date(new Date(value).getTime() + 19800000).toISOString().slice(0,10);
const btn = "inline-flex gap-2 items-center justify-center border border-black/20 px-3 py-2 text-sm hover:border-black disabled:opacity-40";
const input = "border border-black/20 p-3 bg-white text-sm w-full min-w-0";
const label = "text-[10px] uppercase tracking-[.16em] text-black/60";
const refund = o => o.orderStatus === "cancelled" && o.paymentMethod === "razorpay" && o.paymentStatus === "paid" && !o.refundCheckedAt;
const filters = {
  ready: canShip, review: o => o.paymentReview, refunds: refund,
  due: o => o.paymentMethod === "cod" && o.paymentStatus === "pending" && o.orderStatus !== "cancelled",
  paid: o => o.paymentStatus === "paid", online: o => o.paymentMethod === "razorpay",
  cod: o => o.paymentMethod === "cod", pending: o => o.orderStatus === "pending",
  failed: o => o.paymentStatus === "failed", shipped: o => o.orderStatus === "shipped",
  delivered: o => o.orderStatus === "delivered", cancelled: o => o.orderStatus === "cancelled"
};
const options = {ready:"Ready to ship",review:"Payment review",refunds:"Refunds to check",due:"COD due",
  paid:"Paid",online:"Online",cod:"All COD",pending:"Pending",failed:"Failed payment",shipped:"Shipped",delivered:"Delivered",cancelled:"Cancelled"};
const units = o => o.items.reduce((n,i)=>n+i.quantity,0);
const customer = o => [o.shippingAddress?.firstName, o.shippingAddress?.lastName].filter(Boolean).join(" ") || o.user?.name || "Customer";
function report(rows) {
  const cells = [["Order","Date IST","Units","Amount INR","Method","Payment","Status","Review","Refund check"],
    ...rows.map(o=>[o._id,day(o.createdAt),units(o),o.totalAmount,o.paymentMethod,o.paymentStatus,o.orderStatus,
      o.paymentReview?"Yes":"No",refund(o)?"Required":o.refundCheckedAt?"Recorded":""])];
  const csv = cells.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  link.download = "AELITE-orders-"+day(Date.now())+".csv";
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

function Status({o}) {
  const issue = o.paymentReview ? "Review payment" : refund(o) ? "Check refund" : "";
  return <div className="text-xs leading-6">
    <span className={"px-2 py-1 capitalize "+(issue ? "bg-amber-100 text-amber-900" : o.orderStatus==="cancelled" ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-900")}>{issue || o.orderStatus}</span>
    <p>{o.paymentMethod==="cod"?"COD":"Online"} · {o.paymentStatus}</p>
  </div>;
}

function Detail({o,close,apply,download}) {
  const dialog = useRef(null);
  const [courier,setCourier] = useState(o.courier || "");
  const [tracking,setTracking] = useState(o.trackingNumber || "");
  const [note,setNote] = useState("");
  const [error,setError] = useState("");
  const [saving,setSaving] = useState(false);
  useEffect(()=>{ const el=dialog.current; el.showModal(); return ()=>el.close(); },[]);
  const a = o.shippingAddress || {};
  const cod = o.paymentMethod==="cod";
  const shipped = o.orderStatus==="shipped" && !o.paymentReview && (cod ? o.paymentStatus==="pending" : o.paymentStatus==="paid");
  const history = o.adminHistory || [];
  async function change(action) {
    if (saving) return;
    setError("");
    if (["ship","tracking"].includes(action) && (!courier.trim() || !tracking.trim())) return setError("Enter courier and tracking number.");
    if (["cancel","cancelHold","refundCheck","note"].includes(action) && !note.trim()) return setError("Enter a note, cancellation reason or refund reference below.");
    // AELITE order tracking v1
    const prompts = {
      out:"Has the courier confirmed this parcel is out for delivery?",
      ship:"Mark shipped and show the tracking number to the customer?",
      tracking:"Replace the customer’s tracking details?",
      deliver:cod ? "Confirm receipt of "+price(o.totalAmount)+" in cash and mark delivered?" : "Confirm delivery?",
      cancel:(shipped ? "Confirm every item was returned in sellable condition. " : "")+"Cancel and restore all stock?"+(cod?"":" Refunds must be processed separately in Razorpay."),
      reserve:"Reserve inventory for this paid order and release it for shipping?",
      cancelHold:"Cancel this held payment without restoring stock? You must issue the refund in Razorpay.",
      refundCheck:"Record that you verified the completed refund in Razorpay? This does not issue money."
    };
    if (prompts[action] && !window.confirm(prompts[action])) return;
    try {
      setSaving(true);
      const {data}=await API.patch("/api/orders/"+o._id+"/status",{
        action, expectedStatus:o.orderStatus, revision:history.length, courier,tracking,note,
        cashCollected:action==="deliver" && cod, returned:action==="cancel" && shipped
      });
      apply(o._id,data.order);
      if (["note","cancel","refundCheck"].includes(action)) setNote("");
    } catch(e) { setError(e.response?.data?.message || "Update not confirmed. Refresh before retrying."); }
    finally { setSaving(false); }
  }
  return <dialog ref={dialog} aria-label="Order details" onCancel={e=>{e.preventDefault();if(!saving)close();}}
    className="m-auto w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#faf9f6] text-black backdrop:bg-black/50">
    <header className="sticky top-0 flex items-center justify-between bg-white p-5 border-b border-black/10">
      <div><p className={label}>Order · {date(o.createdAt)} IST</p><h2 className="font-mono text-sm select-all">#{o._id}</h2></div>
      <button className={btn} disabled={saving} onClick={close} aria-label="Close"><X size={18}/></button>
    </header>
    <div className="p-5 sm:p-8 space-y-6 text-sm break-words">
      <div className="flex items-center justify-between"><Status o={o}/><div className="text-right"><strong className="text-xl">{price(o.totalAmount)}</strong><p>Shipping {price(o.shippingCost||0)}</p></div></div>
      <section><h3 className={label}>Delivery</h3><p className="font-medium mt-2">{customer(o)}</p>
        <p>{[a.address,a.apartment,a.city,a.state,a.pinCode].filter(Boolean).join(", ")}</p>
        <p>{o.phone} · {o.email}</p>
        {o.couponCode&&<p>Coupon {o.couponCode} · −₹{o.discount}</p>}
        {canShip(o) && <button className={btn+" mt-3"} disabled={saving} onClick={()=>download(o)}><Download size={16}/> Shipping sheet</button>}
      </section>
      <section>{o.items.map((i,k)=><div key={k} className="flex items-center gap-3 border-t border-black/10 py-3">
        {i.image && <img className="w-12 h-16 object-cover" src={optimize(i.image,150)} alt=""/>}
        <div className="flex-1">{aeliteLabel(i.name)}<p className="text-xs text-black/60">Size {i.size} · Qty {i.quantity} × {price(i.price)}</p></div>{price(i.price*i.quantity)}</div>)}</section>
      {o.razorpayOrderId && <p>Razorpay order {o.razorpayOrderId}<br/>{o.razorpayPaymentId && "Payment "+o.razorpayPaymentId}</p>}
      {o.trackingNumber && <p>{o.courier} · {o.trackingNumber}</p>}
      <fieldset disabled={saving} className="space-y-4">
        {(canShip(o)||shipped) && <>
          <div className="flex gap-2">
            <input className={input} aria-label="Courier" placeholder="Courier" value={courier} maxLength={70} onChange={e=>setCourier(e.target.value)}/>
            <input className={input} aria-label="Tracking number" placeholder="Tracking number" value={tracking} maxLength={90} onChange={e=>setTracking(e.target.value)}/>
          </div>
          <button className={btn} onClick={()=>change(shipped?"tracking":"ship")}>{shipped?"Update tracking":"Mark shipped"}</button>
          {shipped && (history.some(h=>h.action==="out")?<span className="ml-2">Out for delivery</span>:<button type="button" className={btn+" ml-2"} onClick={()=>change("out")}>Out for delivery</button>)}
          {shipped && <button className={btn+" ml-2 bg-black text-white"} onClick={()=>change("deliver")}>{cod?"Confirm cash & delivery":"Mark delivered"}</button>}
        </>}
        {o.paymentReview && <div className="p-4 bg-amber-50">Check payment and inventory before dispatch.
          {o.orderStatus==="pending" && o.paymentStatus==="paid" && !cod && <button className={btn+" mt-2"} onClick={()=>change("reserve")}>Reserve stock and confirm</button>}</div>}
        {refund(o) && <p className="bg-amber-50 p-4">Process the refund in Razorpay. Enter the completed refund reference below. Recording it here does not transfer funds.</p>}
        {o.refundCheckedAt && <p>Refund check recorded {date(o.refundCheckedAt)}</p>}
        <textarea className={input} aria-label="Private note" maxLength={400} placeholder="Internal note, cancellation reason or refund reference" value={note} onChange={e=>setNote(e.target.value)}/>
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={()=>change("note")}>Save private note</button>
          {o.paymentReview && o.orderStatus==="pending" && o.paymentStatus==="paid" && !cod && <button className={btn} onClick={()=>change("cancelHold")}>Cancel held order</button>}
          {refund(o) && <button className={btn} onClick={()=>change("refundCheck")}>Record refund check</button>}
          {(canShip(o)||shipped) && <button className={btn+" text-red-800"} onClick={()=>change("cancel")}>{shipped?"Return and cancel":"Cancel order"}</button>}
        </div>
        {saving && <p role="status">Saving…</p>}{error && <p role="alert" className="text-red-800">{error}</p>}
      </fieldset>
      <section><h3 className={label}>Admin history</h3>
        {history.slice().reverse().map((h,i)=><div key={i} className="border-b border-black/10 py-3"><small>{date(h.at)} · {h.action} · Admin {String(h.operator).slice(-6)}</small><p>{h.note}</p></div>)}
        {!history.length && <p className="mt-2">No actions recorded yet.</p>}</section>
    </div>
  </dialog>;
}

export default function Orders() {
  const [orders,setOrders]=useState([]);
  const [active,setActive]=useState("");
  const [from,setFrom]=useState("");
  const [to,setTo]=useState("");
  const [error,setError]=useState("");
  const [version,reload]=useState(0);
  const [loading,setLoading]=useState(true);
  const [down,setDown]=useState("");
  const f=useAdminFilter(orders.filter(o=>(!from||day(o.createdAt)>=from)&&(!to||day(o.createdAt)<=to)),filters,
    o=>[o._id,customer(o),o.email,o.phone,o.user?._id,o.trackingNumber,o.razorpayPaymentId,o.razorpayOrderId,...o.items.map(i=>aeliteLabel(i.name))]);
  const selected=orders.find(o=>o._id===active);
  useEffect(()=>{
    const controller=new AbortController();
    API.get("/api/orders/admin/all",{signal:controller.signal,timeout:20000})
      .then(({data})=>{if(!controller.signal.aborted)setOrders(data);})
      .catch(()=>{if(!controller.signal.aborted)setError("Could not refresh orders. Retry before taking action.");})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[version]);
  async function download(o) {
    if (down) return;
    try {
      setDown(o._id);
      const {data}=await API.get("/api/orders/admin/"+o._id+"/shipping",{timeout:12000});
      if(data._id!==o._id) throw new Error();
      downloadSheet(data);
    } catch(e) { window.alert(e.response?.data?.message || "Refresh and check shipping details."); }
    finally {setDown("");}
  }
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center gap-3"><h2 className="text-3xl font-light mr-auto">Orders</h2>
      <button className={btn} disabled={loading||!!error||!f.count} onClick={()=>report(f.all)}><Download size={15}/> Export CSV</button>
      <button className={btn} aria-label="Refresh orders" disabled={loading} onClick={()=>{setError("");setLoading(true);reload(v=>v+1);}}><RefreshCw size={16}/></button></header>
    <div className="flex flex-wrap gap-3 items-center text-sm">
      <label>From <input type="date" className="p-2 bg-white" value={from} onChange={e=>setFrom(e.target.value)}/></label>
      <label>To <input type="date" className="p-2 bg-white" value={to} onChange={e=>setTo(e.target.value)}/></label>
      {(from||to)&&<button className="underline" onClick={()=>{setFrom("");setTo("");}}>Clear dates</button>}
    </div>
    <AdminFilters filter={f} options={options} hint="Order, customer, item or tracking"/>
    {loading ? <p>Loading orders…</p> : error ? <p role="alert">{error}</p> : <>
      <p className="text-sm">{price(f.all.filter(o=>o.paymentStatus==="paid").reduce((sum,o)=>sum+o.totalAmount,0))} gross paid · {price(f.all.filter(filters.due).reduce((sum,o)=>sum+o.totalAmount,0))} COD due</p>
      <div className="bg-white border border-black/10 divide-y divide-black/10">
        {f.rows.map(o=><article key={o._id} className="grid grid-cols-2 xl:grid-cols-4 items-center gap-4 p-4">
          <div><button className="font-mono text-sm underline" onClick={()=>setActive(o._id)}>#{o._id.slice(-8).toUpperCase()}</button><p className="text-xs text-black/60">{date(o.createdAt)}</p></div>
          <div className="text-sm break-words">{customer(o)}<p>{price(o.totalAmount)} · {units(o)} pcs</p></div>
          <Status o={o}/>
          <div className="flex justify-end gap-2">
            <button className={btn} title="View order" aria-label={"View order "+o._id} onClick={()=>setActive(o._id)}><Eye size={17}/></button>
            {canShip(o)&&<button className={btn} disabled={!!down} title="Download shipping address" aria-label={"Download shipping address "+o._id} onClick={()=>download(o)}><Download size={17}/></button>}
          </div>
        </article>)}
        {!f.count&&<p className="p-6">No matching orders.</p>}
      </div>
    </>}
    {selected&&<Detail key={active} o={selected} close={()=>setActive("")} download={download}
      apply={(id,changes)=>setOrders(rows=>rows.map(o=>o._id===id?{...o,...changes}:o))}/>}
  </div>;
}


function aeliteLabel(value) {
  return typeof value === "string" ? value.replace(/\b(?:reign|regin)\b/gi, "AELITE") : value;
}
