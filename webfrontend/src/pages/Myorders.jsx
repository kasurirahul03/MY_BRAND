// AELITE order tracking v1
import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Check,ChevronDown,Copy,Package,RefreshCw} from "lucide-react";
import API from "../services/api";
import {optimize} from "../utils/optimizeImage";
import OrderPrint from "../components/OrderPrint";
const orderMoney=n=>"₹"+(n/100).toLocaleString("en-IN",{maximumFractionDigits:2});
const cents=n=>Math.round(Number(n||0)*100);
function priceDetails(order){
 const rows=order.items||[];
 const known=rows.length>0&&rows.every(i=>Number.isFinite(i.listPrice));
 const markdown=known?rows.reduce((v,i)=>v+Math.max(0,cents(i.listPrice)-cents(i.price))*i.quantity,0):0;
 return {known,original:cents(order.subtotal)+markdown,discount:markdown+(order.couponCode?0:cents(order.discount)),shipping:cents(order.shippingCost),credit:order.creditPaise||0,actual:cents(order.totalAmount)};
}
function OrderPriceSummary({order}){
 const {known,original,discount,shipping,credit,actual}=priceDetails(order);
 return <dl className="max-w-sm ml-auto space-y-3 text-sm tabular-nums">
  <div className="flex justify-between gap-4"><dt>{known?"Total price (MRP)":"Subtotal"}</dt><dd>{orderMoney(original)}</dd></div>
  <div className="flex justify-between gap-4 text-green-800 font-medium"><dt>{known?"Discount":discount?"Coupon discount":"Original discount"}</dt><dd>{!known&&!discount?"Not recorded":(discount?"−":"")+orderMoney(discount)}</dd></div>
  {order.couponCode&&<div className="flex justify-between text-green-800 gap-3"><dt className="break-all">Coupon {order.couponCode}</dt><dd>−{orderMoney(cents(order.discount))}</dd></div>}
  {credit>0&&<div className="flex justify-between"><dt>Store credit</dt><dd>−{orderMoney(credit)}</dd></div>}
  <div className="flex justify-between text-black/60"><dt>Shipping</dt><dd>{shipping?orderMoney(shipping):"Free"}</dd></div>
  <div className="flex justify-between border-t border-black/15 pt-4 font-semibold"><dt>Actual price</dt><dd>{orderMoney(actual)}</dd></div>
 </dl>;
}

const nameOf=i=>String(i?.name||"Item").replace(/\b(?:reign|regin)\b/gi,"AELITE");
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const date=t=>t?new Date(t).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"}):"";
function progress(o){
 const events=o.milestones||{};
 const cancelled=o.orderStatus==="cancelled",done=o.orderStatus==="delivered",sent=o.orderStatus==="shipped";
 const failed=o.paymentStatus==="failed"&&o.orderStatus==="pending";
 const status=cancelled?"Cancelled":done?"Delivered":o.paymentReview?"Under review":sent?(events.out?"Out for delivery":"Shipped"):o.orderStatus==="confirmed"?"Confirmed":failed?"Payment failed":"Awaiting payment";
 const steps=[["Order placed",o.createdAt,true]];
 if(["confirmed","shipped","delivered"].includes(o.orderStatus)||events.ship||events.reserve||(cancelled&&events.cancel)){
  steps.push(["Confirmed",events.reserve||(o.paymentMethod==="cod"?o.createdAt:null),true]);
  steps.push(["Shipped",events.ship,sent||done||!!events.ship]);
  if(events.out||(!done&&!cancelled))steps.push(["Out for delivery",events.out,!!events.out]);
  if(!cancelled)steps.push(["Delivered",events.deliver,done]);
 }else if(!cancelled)steps.push([status,null,true]);
 if(cancelled)steps.push(["Cancelled",events.cancel||events.cancelHold,true]);
 return {status,steps:steps.filter(x=>!cancelled||x[2]),group:cancelled||failed?"Closed":done?"Delivered":"Active"};
}
function ItemImage({item}){
 const src=item?.image||item?.product?.images?.[0];
 return src?<img alt="" loading="lazy" className="w-14 h-[70px] object-cover rounded-md bg-stone-100 shrink-0" src={optimize(src,180)}/>:<Package size={32}/>;
}
function Tracking({o,steps}){
 const [notice,say]=useState("");
 return <div className="min-w-0">
 <h3 className="font-medium mb-4">Delivery progress</h3>
 <ol>{steps.map(([title,time,reached],i)=><li key={title} className="relative flex gap-3 items-start pb-4 last:pb-0">
 {i<steps.length-1&&<span className={"absolute left-[9px] top-5 bottom-0 w-px "+(steps[i+1][2]?"bg-[#346353]":"bg-stone-300")}/>}
 <span className={"rounded-full w-5 h-5 flex items-center justify-center shrink-0 "+(reached?(title==="Cancelled"||title==="Payment failed"?"bg-stone-600 text-white":"bg-[#215342] text-white"):"border border-stone-300")}>{reached&&<Check size={12}/>}</span>
 <span className={reached?"font-medium":"text-stone-500"}>{title}</span>
 {time&&<time className="text-xs text-stone-600 ml-auto text-right">{date(time)}<br/>{new Date(time).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Kolkata"})} IST</time>}
 </li>)}</ol>
 {o.trackingNumber&&<div className="bg-[#f1f3ee] p-3 mt-5 rounded-lg break-words">
 <p className="text-xs uppercase tracking-wider">{o.courier||"Courier"}</p>
 <div className="flex items-center gap-2"><span className="select-all font-medium min-w-0 break-all">{o.trackingNumber}</span>
 <button type="button" aria-label="Copy tracking number" className="p-2" onClick={async()=>{try{await navigator.clipboard.writeText(o.trackingNumber);say("Copied")}catch{say("Select the number to copy it.")}}}><Copy size={16}/></button></div><p role="status" className="text-xs">{notice}</p></div>}
 {o.paymentReview&&<p className="mt-4">Your payment is being reviewed. Please do not pay again.</p>}
 </div>
}
function OrderCard({o,tickets}){
 const [open,toggle]=useState(false);
 const {status,steps,group}=progress(o),items=o.items||[],first=items[0],a=o.shippingAddress;
 const qty=items.reduce((n,i)=>n+i.quantity,0);
 const due=o.paymentMethod==="cod"&&o.paymentStatus==="pending"&&o.orderStatus!=="cancelled";
 return <article className="border border-black/10 bg-white rounded-xl overflow-hidden text-sm">
 <button type="button" className="block w-full text-left px-4 py-3 sm:px-5 hover:bg-stone-50 focus-visible:outline-offset-[-3px]" aria-expanded={open} onClick={()=>toggle(v=>!v)}>
 <span className="flex flex-wrap justify-between gap-2 items-center mb-2 text-xs text-stone-600">
 <span>#{o._id.slice(-8).toUpperCase()} · {date(o.createdAt)}</span>
 <span className={"rounded-full px-2.5 py-1 font-medium "+(group==="Closed"?"bg-stone-100":o.orderStatus==="pending"?"bg-amber-50 text-amber-900":"bg-[#e9f3ec] text-[#1c533c]")}>{status}</span></span>
 <span className="flex items-center gap-3 sm:gap-5">
 <ItemImage item={first}/>
 <span className="flex-1 min-w-0"><span className="block font-medium truncate">{nameOf(first)}</span>
 <span className="block text-xs text-stone-600 my-1">{first?.size&&first.size+" · "}Qty {first?.quantity}{items.length>1&&" + "+(qty-first.quantity)+" more"}</span>
 <span className="text-xs text-[#215342] inline-flex gap-1 items-center">{open?"Hide details":group==="Active"&&o.orderStatus!=="pending"?"Track order":"View details"}<ChevronDown size={14} className={open?"rotate-180":""}/></span></span>
 <span className="text-right"><strong>{money(o.totalAmount)}</strong><span className="block text-xs text-stone-600 mt-1">{due?"COD due":o.paymentStatus==="paid"?"Paid":o.paymentStatus==="refunded"?"Refunded":""}</span></span>
 </span></button>
 {o.orderStatus==="delivered"&&<div className="px-4 sm:px-5 pb-2">
 {items.map(item=>item._id&&<div key={item._id} className="flex flex-wrap gap-x-3 items-center justify-between">
 <span className="text-xs text-stone-600 break-words">{items.length===1?"Rate this item":[nameOf(item),item.size].filter(Boolean).join(" · ")}</span>
 <ItemStars order={o} item={item}/>
 </div>)}</div>}
 {open&&<div className="border-t border-black/10">
 <div className="grid md:grid-cols-2 gap-7 p-5">
 <Tracking o={o} steps={steps}/>
 <div className="min-w-0 space-y-4">
 <p className="text-xs text-stone-500 break-all">Order ID · {o._id}</p>
 {items.map((item,i)=><div className="flex gap-3 justify-between" key={i}>
 <div className="min-w-0 break-words">{item.product?._id?<Link className="underline" to={"/product/"+item.product._id}>{nameOf(item)}</Link>:nameOf(item)}
 <p className="text-xs text-stone-600">{[item.size,item.color,"Qty "+item.quantity].filter(Boolean).join(" · ")}</p></div>
 <div className="text-right">{item.listPrice>item.price&&<del className="block text-xs text-stone-500">{money(item.listPrice*item.quantity)}</del>}{money(item.price*item.quantity)}</div></div>)}
 <OrderPriceSummary order={o}/>
 {a&&<address className="not-italic text-xs leading-5 break-words text-stone-600"><strong>Delivery address</strong><br/>{a.firstName} {a.lastName}<br/>{[a.address,a.apartment,a.city,a.state,a.pinCode].filter(Boolean).join(", ")}</address>}
 </div></div>
 {o.paymentStatus==="paid"&&<div className="px-5 mb-4"><OrderPrint o={o}/></div>}
 </div>}
 </article>
}
export default function Myorders(){
 const tickets=null;
 const [rows,set]=useState(null),[error,fail]=useState(false),[filter,choose]=useState("All"),[version,reload]=useState(0),[busy,loading]=useState(false);
 useEffect(()=>{
  let live=true,running=false;
  const ctrl=new AbortController();
  async function refresh(){
   if(running||document.hidden)return;
   running=true;loading(true);
   try{const r=await API.get("/api/orders/my",{signal:ctrl.signal,timeout:15000});if(!Array.isArray(r.data))throw Error();if(live){set(r.data);fail(false)}}
   catch{if(live)fail(true)}finally{running=false;if(live)loading(false)}
  }
  refresh();const timer=setInterval(refresh,60000);document.addEventListener("visibilitychange",refresh);
  return()=>{live=false;ctrl.abort();clearInterval(timer);document.removeEventListener("visibilitychange",refresh)};
 },[version]);
 const shown=(rows||[]).filter(o=>filter==="All"||progress(o).group===filter);
 return <section className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
 <div className="flex items-center justify-between"><h1 className="text-3xl font-light">My Orders</h1><button className="text-xs flex items-center gap-2 p-2" disabled={busy} onClick={()=>reload(n=>n+1)}><RefreshCw size={15} className={busy?"animate-spin":""}/>Refresh</button></div>
 <div className="flex gap-4 sm:gap-7 text-sm border-b border-black/10 my-5 overflow-x-auto">{["All","Active","Delivered","Closed"].map(k=><button type="button" key={k} aria-pressed={k===filter} onClick={()=>choose(k)} className={"py-3 border-b-2 "+(filter===k?"border-black":"border-transparent text-stone-600")}>{k}</button>)}</div>
 {error&&<p role="alert" className="mb-4 text-amber-900">Couldn’t refresh orders. {rows?"Showing the last available update.":""} Please retry.</p>}
 {!rows&&!error&&<p role="status">Loading orders…</p>}
 {rows&&!shown.length&&<p className="py-10 text-center">No orders here yet. <Link className="underline" to="/shop">Browse shop</Link></p>}
 <div className="space-y-3">{shown.map(o=><OrderCard key={o._id} o={o} tickets={tickets}/>)}</div>
 </section>
}


// AELITE item reviews v2
function ItemStars({order,item}){
 const [saved,setSaved]=useState(null);
 const current=saved??{stars:item.rating||0,review:item.reviewText||""};
 const [draft,edit]=useState(null),[hover,preview]=useState(0);
 const [busy,saving]=useState(false),[error,fail]=useState(""),[message,report]=useState("");
 const value=draft?.stars??current.stars;
 async function save(stars,review){
   if(busy)return;
   if(!stars){fail("Choose a star rating first.");return}
   saving(true);fail("");report("");preview(0);
   try{
     const {data}=await API.patch("/api/orders/"+order._id+"/items/"+item._id+"/rating",{stars,review},{timeout:12000});
     if(data?.stars!==stars||(review!==undefined&&data.review!==review))throw Error();
     setSaved({stars,review:data.review??current.review});
     edit(null);report(review===undefined?"Rating saved":"Review saved");
   }catch{fail("Couldn’t confirm your review. Please try again.")}
   finally{saving(false)}
 }
 return <div className={draft?"w-full py-2":"max-w-full"}>
 <div className="flex flex-wrap gap-x-3 gap-y-1 items-center">
  <div role="group" aria-label={"Rate "+item.name+" "+(item.size||"")} className="inline-flex" onMouseLeave={()=>preview(0)}>
   {[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={n+(n===1?" star":" stars")} aria-pressed={value===n}
    className="inline-flex items-center justify-center w-8 h-9 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-black disabled:opacity-60"
    disabled={busy} onMouseEnter={()=>preview(n)} onClick={()=>{fail("");preview(0);if(draft)edit({...draft,stars:n});else save(n)}}>
    <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" strokeWidth="1.5" strokeLinejoin="round"
      fill={n<=(hover||value)?"#e6a321":"none"} stroke={n<=(hover||value)?"#a76607":"#77736b"}>
      <path d="M12 2 15 8.5 22 9.4 16.9 14.3 18.2 21.4 12 18 5.8 21.4 7.1 14.3 2 9.4 9 8.5Z"/>
    </svg>
   </button>)}
  </div>
  {!draft&&<button type="button" onClick={()=>{edit({...current});fail("");report("")}}
    disabled={busy} className="rounded-md bg-[#192c26] text-white text-xs font-medium px-4 py-2.5 hover:bg-black">
    {current.review?"Edit review":"Write a review"}</button>}
  </div>
  {draft&&<div className="mt-2 rounded-lg bg-stone-50 border border-stone-200 p-3">
   <label className="block text-sm font-medium">Your review of {item.name}
    <textarea rows={3} maxLength={800} disabled={busy} value={draft.review}
     onChange={e=>edit({...draft,review:e.target.value})}
     placeholder="How was the fit, fabric and finish?"
     className="block w-full mt-2 p-3 text-base font-normal rounded-md bg-white border border-stone-300 focus:outline-black"/>
   </label>
   <div className="flex justify-between gap-2 text-xs text-stone-600 mt-1"><span>Comments are optional</span><span>{draft.review.length}/800</span></div>
   <div className="flex flex-wrap items-center gap-3 mt-3">
    <button type="button" disabled={busy} className="rounded-md bg-black text-white text-sm px-4 py-2 disabled:opacity-60" onClick={()=>save(draft.stars,draft.review.trim())}>{current.review?"Save changes":"Submit review"}</button>
    <button type="button" disabled={busy} className="text-sm underline p-2" onClick={()=>{edit(null);fail("");preview(0)}}>Cancel</button>
   </div>
  </div>}
  {error&&<p role="alert" className="text-xs text-red-800 mt-1">{error}</p>}
  <span role="status" className="text-xs text-green-800">{busy?"Saving…":message}</span>
 </div>
}
