import {useState} from "react";
import API from "../services/api";
import {totals} from "./AelitePrice";
const money=p=>"₹"+(p/100).toLocaleString("en-IN",{maximumFractionDigits:2});
export function couponBag(items,method){
 return JSON.stringify([method,items.map(i=>[i.id,i.size,i.quantity,i.price])]);
}
export default function ApplyCoupon({items,method,promo,apply,locked,base,pending}){
 const [input,set]=useState(""),[offers,list]=useState(null),[error,say]=useState("");
 const bag=couponBag(items,method);
 async function request(code){
  pending(true);say("");
  try{
   const {data}=await API.post("/api/coupons/preview",{code,method,items:items.map(i=>({product:i.id,size:i.size||"",quantity:i.quantity}))},{timeout:12000});
   if(code===undefined){list(data);return}
   if(data.base!==base){say("Prices changed. Refresh your bag.");return}
   apply({...data,bag});list(null);set("");
  }catch(e){say(e.response?.data?.message||"Could not check coupon. Try again.")}
  finally{pending(false)}
 }
 return <fieldset disabled={locked} className="text-sm space-y-3 py-5 border-b border-black/10 min-w-0">
 <legend className="sr-only">Coupon</legend>
 {promo?<div className="bg-[#e2efe6] text-[#18442e] p-3 space-y-2" role="status">
 <div className="flex justify-between gap-2"><strong className="break-all">{promo.code}</strong><button type="button" className="underline" onClick={()=>apply(null)}>Remove</button></div>
 <p>Coupon discount −{money(promo.amount)}</p>
 <p>Total savings {money((totals(items)?.saved||0)+promo.amount)}</p></div>:<>
 <div className="flex gap-2"><input aria-label="Coupon code" placeholder="Coupon code" maxLength={32} className="min-w-0 flex-1 border border-black/20 p-3 uppercase" value={input} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();if(input.trim())request(input.trim())}}}/>
 <button type="button" className="bg-black text-white px-4 disabled:opacity-50" disabled={!input.trim()} onClick={()=>request(input.trim())}>Apply</button></div>
 <button type="button" className="underline" onClick={()=>offers?list(null):request()}>{offers?"Hide coupons":"View available coupons"}</button>
 {offers?.length===0&&<p>No offers for this bag and payment method.</p>}
 {offers?.map(o=><button key={o.code} type="button" onClick={()=>request(o.code)} className="block text-left p-3 border w-full break-words"><strong>{o.code}</strong> · Save {money(o.amount)} {o.end&&<small> · Until {o.end}</small>}</button>)}
 </>}
 {error&&<p role="alert" className="text-red-800">{error}</p>}
 </fieldset>
}
