import {useEffect,useState,useRef} from "react";
import {MapPin,Check} from "lucide-react";
import API from "../services/api";
const url="/api/orders/live/book";
const flatten=d=>({...d.shippingAddress,email:d.email,phone:d.phone});
const empty=user=>({label:"Home",name:user?.name||"",email:user?.email||"",phone:user?.phone||user?.mobile||"",address:"",apartment:"",city:"",state:"",pinCode:""});
const draftFor=(d,label)=>({...flatten(d),label,shippingLabel:label,name:d.shippingAddress.firstName+" "+d.shippingAddress.lastName});
const fields=[
 ["name","Full name","name","First and last name",true],
 ["phone","Mobile number","tel","10-digit number"],
 ["email","Email","email","For order updates"],
 ["address","House number & street","address-line1","House, building and street",true],
 ["apartment","Area or landmark (optional)","address-line2","Apartment, colony or landmark",true],
 ["pinCode","PIN code","postal-code","6 digits"],
 ["city","City / Town","address-level2","City"],
 ["state","State","address-level1","State"],
 ["label","Save as","off","Home or Work"]
];
const button="text-sm underline underline-offset-4 py-2";
const primary="bg-[#173d35] text-white text-sm px-5 py-3 disabled:opacity-50";
function Card({d}){
 const a=d.shippingAddress;
 return <address className="not-italic text-sm leading-6 break-words">
 <strong className="text-base font-medium">{a.firstName} {a.lastName}</strong>
 <p>{[a.address,a.apartment].filter(Boolean).join(", ")}</p>
 <p>{a.city}, {a.state} – {a.pinCode}</p>
 <p className="mt-2 text-black/65">{d.phone} · {d.email}</p></address>
}
export default function DeliveryBook({user,onSelect,locked=false}){
 const [book,set]=useState(null),[preview,prior]=useState(null),[draft,edit]=useState(null);
 const [error,say]=useState(""),[busy,lock]=useState(false),[attempt,retry]=useState(0);
 const checkout=!!onSelect,area=useRef(null);
 const select=d=>onSelect?.(d?flatten(d):null);
 const current=book?.[0];
 useEffect(()=>{
  const controller=new AbortController();
  API.get(url,{signal:controller.signal,timeout:12000}).then(({data})=>{
   if(controller.signal.aborted)return;
   if(!Array.isArray(data.saved))throw Error();
   set(data.saved);prior(data.previous);
   if(data.saved.length)select(data.saved[0].details);
   else if(checkout&&!data.previous)edit(empty(user));
  }).catch(()=>{if(!controller.signal.aborted)say("Could not load your address. Check your connection or sign in again.")});
  return()=>controller.abort();
 },[attempt]);
 function open(value){say("");select(null);edit(value)}
 function cancel(){edit(null);say("");select(current?.details)}
 async function save(value){
  if(busy||locked)return;
  const [firstName,...rest]=value.name.trim().split(/\s+/);
  const label=value.label.trim();
  if(!firstName||!rest.length)return say("Enter both first and last name.");
  if(!value.shippingLabel&&book.some(row=>row.label.toLowerCase()===label.toLowerCase()))return say("This label already exists. Choose another or edit the saved address.");
  if(!label)return say("Enter an address label, such as Home.");
  lock(true);say("");
  try{
   const {data}=await API.put(url,{...value,label,firstName,lastName:rest.join(" ")},{timeout:12000});
   set([data,...book.filter(x=>x.id!==data.id)]);edit(null);prior(null);select(data.details);
  }catch(e){say(e.response?.data?.message||"Unable to save. Please try again.")}
  finally{lock(false)}
 }
 async function remove(row){
  if(!confirm("Remove "+row.label+" from your saved addresses?"))return;
  lock(true);say("");
  try{await API.delete(url+"/"+row.id);set(book.filter(x=>x.id!==row.id));prior(null)}
  catch{say("Unable to remove this address.")}
  finally{lock(false)}
 }
 function submit(){
  for(const el of area.current.querySelectorAll("input"))if(!el.reportValidity())return;
  save(draft);
 }
 return <fieldset disabled={busy||locked} className="min-w-0 mb-8 bg-white border border-black/10 rounded-xl p-5 sm:p-7 text-[#161616]">
 <div className="flex items-center gap-3 mb-5"><MapPin size={20} strokeWidth={1.5}/><h2 className="text-lg">{checkout?"Deliver to":"Delivery addresses"}</h2></div>
 {!book&&!error&&<p role="status">Loading saved address…</p>}
 {book&&!draft&&<>
 {book.map((row,i)=>checkout&&i>0?null:<div key={row.id} className="border-t border-black/10 py-4">
 <div className="flex justify-between items-center mb-2 gap-3"><span className="flex items-center gap-2 text-xs tracking-wide break-all">{row.label} {i===0&&<span className="inline-flex items-center gap-1 bg-[#ecf3ef] text-[#174932] px-2 py-1 rounded"><Check size={13}/>Default</span>}</span>
 <button type="button" className={button} onClick={()=>open(draftFor(row.details,row.label))}>Edit</button></div>
 <Card d={row.details}/>
 {!checkout&&<div className="mt-2 flex gap-5">{i>0&&<button type="button" className={button} onClick={()=>save(draftFor(row.details,row.label))}>Make default</button>}<button type="button" className={button} onClick={()=>remove(row)}>Remove</button></div>}
 </div>)}
 {checkout&&book.length>1&&<details className="mb-3 text-sm"><summary className="cursor-pointer">Choose another saved address</summary>
 {book.slice(1).map(row=><div key={row.id} className="pt-4"><strong>{row.label}</strong><Card d={row.details}/><button type="button" className={button} onClick={()=>save(draftFor(row.details,row.label))}>Use and make default</button></div>)}</details>}
 {!current&&preview&&<div className="space-y-3 mb-4"><p className="text-sm text-black/60">From your last order</p><Card d={preview}/><button type="button" className={primary} onClick={()=>save(draftFor(preview,"Home"))}>Save as default{checkout?" and continue":""}</button> <button type="button" className={button} onClick={()=>open({...draftFor(preview,"Home"),shippingLabel:null})}>Edit</button></div>}
 <button type="button" className={button} onClick={()=>open({...empty(user),label:book.length?"":"Home"})}>+ Add a new address</button>
 </>}
 {draft&&<div ref={area} onKeyDown={e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();submit()}}}>
 <div className="grid sm:grid-cols-2 gap-4">
 {fields.filter(([key])=>key!=="label"||(!draft.shippingLabel&&book.length>0)).map(([key,title,auto,hint,wide])=><label key={key} className={"block text-xs font-medium "+(wide?"sm:col-span-2":"")}>{title}
 <input autoComplete={auto} type={key==="phone"?"tel":key==="email"?"email":"text"} inputMode={key==="pinCode"?"numeric":undefined}
 required={key!=="apartment"} maxLength={key==="label"?30:key==="pinCode"?6:250} pattern={key==="pinCode"?"[1-9][0-9]{5}":undefined}
 readOnly={key==="label"&&!!draft.shippingLabel}
 value={draft[key]??""} placeholder={hint} onChange={e=>edit({...draft,[key]:e.target.value})}
 className="mt-2 block w-full min-w-0 border border-black/20 rounded-md bg-[#fafaf8] px-3 py-3 text-base font-normal focus:outline-[#245449]"/></label>)}
 </div>
 <p className="mt-5 text-xs text-black/60">Saved to My Account and used by default at checkout.</p>
 <div className="flex flex-wrap items-center gap-4 mt-4"><button type="button" className={primary} onClick={submit}>{busy?"Saving…":checkout?"Save & continue":"Save address"}</button>
 {(!checkout||current||preview)&&<button type="button" className={button} onClick={cancel}>Cancel</button>}</div>
 </div>}
 {error&&<div className="mt-4 text-sm text-red-800" role="alert">{error} {!book&&<button type="button" className={button} onClick={()=>{say("");retry(n=>n+1)}}>Retry</button>}</div>}
 </fieldset>
}
