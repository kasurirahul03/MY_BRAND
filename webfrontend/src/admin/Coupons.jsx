import {useState,useEffect} from "react";
import API from "../services/api";
const path="/api/coupons/admin",field="mt-1 p-2 border border-black/20 bg-white w-full block",btn="border border-black/20 py-2 px-3 hover:bg-black hover:text-white";
const fresh={code:"",kind:"percent",value:10,min:0,cap:0,start:"",end:"",limit:0,per:1,first:false,active:false,method:"any",products:[],categories:[]};
const templates=[{code:"WELCOME10",first:true,cap:200},{code:"AELITE300",kind:"fixed",value:300,min:2999},{code:"PREPAID5",value:5,method:"razorpay",cap:100}];
function status(c,day){
 if(!c.active)return "Disabled";
 if(c.end&&day>c.end)return "Expired";
 if(c.start&&day<c.start)return "Scheduled";
 if(c.limit&&c.used>=c.limit)return "Exhausted";
 return "Active";
}
export default function Coupons(){
 const [data,set]=useState(),[d,edit]=useState(null),[message,say]=useState(""),[busy,lock]=useState(false);
 async function load(){try{set((await API.get(path)).data)}catch{say("Could not load coupons. Refresh to retry.")}}
 useEffect(()=>{load()},[]);
 async function save(row,remove=false){
 if(remove&&!confirm("Archive "+row._id+"? This keeps its history and reserves the code."))return;
 lock(true);say("");
 try{
 if(remove)await API.delete(path+"/"+row._id,{data:{version:row.version}});
 else if(row._id)await API.put(path+"/"+row._id,row);
 else await API.post(path,row);
 edit(null);say(remove?"Archived":"Saved");await load()
 }catch(e){say(e.response?.data?.message||"Could not save coupon.")}
 finally{lock(false)}
 }
 const bind=k=>({value:d[k],onChange:e=>edit({...d,[k]:e.target.value})});
 return <section className="space-y-5 text-sm max-w-5xl">
 <h2 className="text-3xl">Coupons</h2>
 <p>Dates include the full day in India. Pending online orders reserve uses until resolved. Cancelled orders free their uses.</p>
 <button className={btn} onClick={()=>load()}>Refresh</button>
 {data&&!d&&<div className="flex flex-wrap gap-2"><button className="bg-black text-white px-5 py-3" onClick={()=>edit(fresh)}>+ Create coupon</button>
 {templates.filter(t=>!data.coupons.some(c=>c._id===t.code)).map(t=><button key={t.code} className={btn} onClick={()=>edit({...fresh,...t})}>Use {t.code} template</button>)}</div>}
 {d&&<form className="p-5 bg-white space-y-4" onSubmit={e=>{e.preventDefault();save(d)}}>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 <label>Code<input required disabled={!!d._id} pattern="[a-zA-Z0-9_\x2D]{3,32}" className={field+" uppercase"} {...bind("code")}/></label>
 <label>Type<select className={field} {...bind("kind")}><option value="percent">Percentage</option><option value="fixed">Fixed ₹</option></select></label>
 {Object.entries({value:d.kind==="percent"?"Discount %":"Discount ₹",min:"Minimum bag ₹",cap:"Maximum discount ₹",limit:"Total uses",per:"Uses per customer"}).map(([k,label])=><label key={k}>{label}<input required type="number" min={k==="value"?1:0} max={k==="value"&&d.kind==="percent"?100:10000000} className={field} {...bind(k)}/></label>)}
 <label>Start<input type="date" className={field} {...bind("start")}/></label><label>Expiry<input type="date" className={field} {...bind("end")}/></label>
 <label>Payment<select className={field} {...bind("method")}><option value="any">Both</option><option value="razorpay">Prepaid only</option><option value="cod">COD only</option></select></label>
 </div>
 <p>0 means no minimum, cap or limit. Leave dates blank for no time restriction. The final payable amount must be at least ₹1.</p>
 {["categories","products"].map(k=><details key={k}><summary className="cursor-pointer">Restrict {k} · {d[k].length||"All"}</summary>
 <div className="grid sm:grid-cols-2 gap-2 max-h-48 overflow-auto py-3">
 {Array.from(new Set([...d[k],...data.products.map(p=>k==="products"?p._id:p.category).filter(Boolean)])).map(id=><label key={id}><input type="checkbox" checked={d[k].includes(id)} onChange={e=>edit({...d,[k]:e.target.checked?[...d[k],id]:d[k].filter(x=>x!==id)})}/> {k==="products"?data.products.find(p=>p._id===id)?.name||id:id}</label>)}</div></details>)}
 <p>Only items matching both filters receive a discount.</p>
 <div className="flex flex-wrap gap-5">{["first","active"].map(k=><label key={k}><input type="checkbox" checked={d[k]} onChange={e=>edit({...d,[k]:e.target.checked})}/> {k==="first"?"First order only":"Enable coupon"}</label>)}</div>
 <button disabled={busy} className={btn}>Save coupon</button> <button type="button" className={btn} onClick={()=>edit(null)}>Cancel</button>
 </form>}
 <p role="status">{message}</p>
 {!d&&data?.coupons.map(c=><article className="p-4 bg-white space-y-3 break-words" key={c._id}>
 <h3 className="font-semibold">{c._id} · {status(c,data.today)}</h3>
 <p>{c.kind==="percent"?c.value+"%":"₹"+c.value} off · Minimum ₹{c.min} · {c.method==="any"?"All payments":c.method==="cod"?"COD":"Prepaid"} · {c.end||"No expiry"}</p>
 <p>Uses {c.used||0} / {c.limit||"∞"} · {c.held||0} pending</p>
 <div className="flex flex-wrap gap-2"><button className={btn} onClick={()=>edit({...c,code:c._id})}>Edit</button><button disabled={busy} className={btn} onClick={()=>save({...c,active:!c.active})}>{c.active?"Disable":"Enable"}</button><button disabled={busy} className={btn} onClick={()=>save(c,true)}>Delete</button></div>
 </article>)}
 </section>
}
