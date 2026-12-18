import {useState,useEffect,useRef} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import API from "../services/api";
const spec={
 "Shirt":{
 "fits":["Slim","Regular","Relaxed","Oversized"],
 "fields":[
 ["Shoulder","Turn the shirt over. Measure straight between the two shoulder seams.",[91,59,209,59]],
 ["Chest width","Button the shirt. Measure from armpit to armpit across the front.",[91,122,209,122]],
 ["Total length","Measure from the high point beside the collar to the bottom hem.",[130,46,130,297]],
 ["Sleeve length","Measure along the upper edge from the shoulder seam to the cuff.",[209,59,267,151]],
 ["Waist width","Measure across the shirt halfway between the armpits and hem.",[94,208,206,208]],
 ["Hem width","Measure straight across the bottom edge from side to side.",[88,290,212,290]]
 ]},
 "Formal pants":{
 "fits":["Straight","Pencil","Bootcut","Balloon","Wide leg","Tapered"],
 "fields":[
 ["Waist width","Fasten the waistband, align the edges and measure straight across.",[86,38,214,38]],
 ["Hip width","Measure across the widest part of the seat below the waistband.",[75,86,225,86]],
 ["Front rise","Measure from the crotch seam up to the top of the front waistband.",[150,124,150,30]],
 ["Total length","Follow the outer seam from the top of the waistband to the hem.",[214,30,228,307]],
 ["Inseam","Follow the inside leg seam from the crotch to the hem.",[150,124,174,307]],
 ["Thigh width","Measure across one leg just below the crotch seam.",[76,137,148,137]],
 ["Knee width","Measure across one leg at the knee.",[76,216,137,216]],
 ["Leg opening","Measure across the bottom of one trouser leg.",[72,307,126,307]]
 ]}};
const url="/api/tailoring";
const field="block w-full border border-black/20 bg-white p-3 mt-2 focus:outline-[#245449] text-base";
const button="bg-[#173d35] text-white px-6 py-4 text-sm disabled:opacity-50";
const info={
 Slim:"Close through the body",Regular:"Classic room through the chest",Relaxed:"Extra ease at the waist",Oversized:"Dropped shoulder and roomy body",
 Straight:"Even from knee to hem",Pencil:"Narrow through knee and ankle",Bootcut:"Flares below the knee",Balloon:"Rounded thigh, narrow ankle","Wide leg":"Full from hip to hem",Tapered:"Roomy thigh, slimmer ankle"
};
function Drawing({shirt,fit,guide}){
 const [label,,[x,y,u,v]]=guide||spec.Shirt.fields[0];
 const [hip,knee,inner,hem,end]=guide?[225,224,163,228,174]:({
 Straight:[225,224,163,228,169],Pencil:[219,207,166,204,177],Bootcut:[220,210,166,243,161],
 Balloon:[244,242,159,211,174],"Wide leg":[239,244,157,249,159],Tapered:[233,223,163,210,174]
 }[fit]||[225,224,163,228,174]);
 const waist=guide?206:({Slim:193,Regular:206,Relaxed:217,Oversized:229}[fit]||206);
 const leg=`M150 30 H214 Q${hip} 60 ${hip} 86 Q${hip+3} 155 ${knee} 216 L${hem} 307 H${end} L${inner} 216 L150 124`;
 return <svg viewBox="0 0 300 336" role="img" aria-label={guide?label+" measurement":"Illustration of "+fit+" fit"} className={guide?"w-full max-h-[40vh]":"h-24 w-full"}>
 <g fill="#d3d6cd" stroke="#384a43" strokeWidth={guide?1.5:3} strokeLinejoin="round">
 {shirt?<><path d={`M130 46 L91 59 33 151 69 173 91 122  ${300-waist} 208 ${294-waist} 290 Q150 307 ${waist+6} 290 L${waist} 208 209 122 231 173 267 151 209 59 170 46Z`}/>
 <path d="M130 46L150 79 170 46M150 79V298M91 59Q110 93 91 122M209 59Q190 93 209 122M38 144L73 166M262 144L227 166M164 111H196V144L180 152 164 144Z" fill="none"/>
 <path fill="#f9f9f3" d="M130 35H170L179 57 162 82 150 64 138 82 121 57Z M130 35L150 64 170 35Z"/>
 {[96,129,162,195,228,261].map(n=><circle key={n} cx="155" cy={n} r="2"/>)}</>:<>
 {[0,1].map(i=><g key={i} transform={i?"translate(300 0) scale(-1 1)":undefined}><path d={leg}/><path d={`M185 48L${hip} 86 M188 91L${(hem+end)/2} 303`} fill="none" strokeOpacity=".55"/></g>)}
 <path d="M86 30H214V48H86ZM163 48V90Q163 104 150 104M109 29V50M191 29V50" fill="none"/><circle cx="150" cy="39" r="3"/></>}
 </g>
 {guide&&<g stroke="#ab331c" strokeWidth="4"><path d={`M${x} ${y}L${u} ${v}`}/><circle cx={x} cy={y} r="5" fill="white"/><circle cx={u} cy={v} r="5" fill="white"/></g>}
 </svg>
}
function Requests({admin=false,version=0}){
 const [rows,set]=useState(null),[msg,say]=useState("");
 useEffect(()=>{let live=true;API.get(url+(admin?"/admin":"/mine")).then(r=>{if(live)set(r.data)}).catch(()=>{if(live)say("Could not load requests. Refresh to retry.")});return()=>{live=false}},[admin,version]);
 async function update(e,id){
 e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));
 try{const r=await API.patch(url+"/admin/"+id,data);set(prev=>prev.map(o=>o._id===id?r.data:o));say("Updated request "+id.slice(-6))}
 catch{say("Unable to update. Include a customer message and try again.")}}
 return <section className="my-10 space-y-4"><h2 className="text-2xl font-light">{admin?"Customization requests":"My customization requests"}</h2>
 <p role="status">{msg||(!rows?"Loading…":!rows.length?"No requests yet.":"")}</p>
 {rows?.map(o=><details key={o._id} className="border border-black/15 p-5 bg-white text-sm break-words">
 <summary className="cursor-pointer">{admin&&o.name+" · "}{o.garment} · {o.fit} · {new Date(o.createdAt).toLocaleDateString("en-IN")} · <strong>{o.status}</strong></summary>
 <p className="my-3">#{o._id.slice(-6)} · {o.name} · <a className="underline" href={"tel:"+o.phone}>{o.phone}</a></p>
 <p>Garment laid flat · widths are measured across one side</p>
 <dl className="grid sm:grid-cols-2 gap-x-8 my-4">{o.measurements.map(m=><div className="flex justify-between border-b py-2" key={m.label}><dt>{m.label}</dt><dd>{m.value} {o.unit}</dd></div>)}</dl>
 <p className="whitespace-pre-wrap">{o.notes}</p>
 {o.reply&&<p className="p-4 bg-stone-100 mt-3 whitespace-pre-wrap">AELITE · {o.reply}</p>}
 {admin&&<form onSubmit={e=>update(e,o._id)} className="mt-4 space-y-3"><select aria-label="Status" className={field} name="status" defaultValue={o.status==="Received"?"Reviewing":o.status}>{["Reviewing","Need details","Quoted","Closed"].map(k=><option key={k}>{k}</option>)}</select>
 <textarea className={field} aria-label="Customer reply" name="reply" required maxLength={800} defaultValue={o.reply} placeholder="Reply with questions or a price estimate"/><button className={button}>Update customer request</button></form>}
 </details>)}</section>
}
export function TailorAdmin(){return <Requests admin/>}
function Form({type,user,done}){
 const {fits,fields}=spec[type],shirt=type==="Shirt";
 const [fit,choose]=useState(""),[unit,units]=useState("in"),[values,fill]=useState({}),[index,focus]=useState(0),[error,say]=useState(""),[busy,lock]=useState(false);
 const key=useRef(null);
 function convert(next){
 if(next===unit)return;
 fill(Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v===""?"":String(Math.round(Number(v)*(next==="cm"?2.54:1/2.54)*100)/100)])));units(next)}
 async function submit(e){
 e.preventDefault();if(busy)return;
 if(!fit){say("Select a fit above the measurements.");return}
 const data=Object.fromEntries(new FormData(e.currentTarget));
 key.current??=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
 lock(true);say("");
 try{const r=await API.post(url,{...data,garment:type,fit,unit,key:key.current,values:Object.fromEntries(fields.map(([k])=>[k,Number(values[k])]))});done(r.data._id)}
 catch(err){say(err.response?.status===401?"Sign in again before submitting.":err.response?.data?.message||"Could not confirm. Check your requests before retrying.");lock(false)}}
 return <form onSubmit={submit}><fieldset disabled={busy}>
 <h2 className="text-2xl mt-10 mb-4">Choose your fit</h2>
 <div className={"grid grid-cols-2 gap-3 "+(shirt?"md:grid-cols-4":"sm:grid-cols-3 lg:grid-cols-6")}>{fits.map(k=><button key={k} type="button" aria-pressed={fit===k} onClick={()=>choose(k)} className={"border p-3 text-sm "+(fit===k?"border-black bg-[#e2e7df]":"border-black/15 bg-white")}>
 <Drawing shirt={shirt} fit={k}/><strong>{k}</strong><span className="block text-xs text-black/65 mt-1">{info[k]}</span></button>)}</div>
 <div className="mt-10 flex justify-between items-center gap-3"><h2 className="text-2xl">Measurements</h2><div className="flex">{["in","cm"].map(k=><button key={k} type="button" aria-pressed={unit===k} onClick={()=>convert(k)} className={"border px-4 py-2 "+(unit===k?"bg-black text-white":"")}>{k}</button>)}</div></div>
 <p className="mt-3 mb-6 max-w-xl text-sm leading-6">Lay a well-fitting {shirt?"shirt":"pair of trousers"} flat and smooth out wrinkles. Measure the garment, not your body. Enter each width once without doubling it. Select a measurement to see the red guide.</p>
 <div className="grid md:grid-cols-2 gap-6 items-start">
 <div className="bg-[#eceee9] p-4 md:p-6 md:sticky md:top-32">
 <Drawing shirt={shirt} guide={fields[index]}/>
 <div aria-live="polite" className="text-sm mt-2"><strong>{index+1}. {fields[index][0]}</strong><p className="mt-2">{fields[index][1]}</p></div>
 <div className="flex justify-between items-center mt-3 text-sm"><button type="button" className="p-2 underline" onClick={()=>focus((index+fields.length-1)%fields.length)}>← Previous</button>
 <span>{index+1} / {fields.length}</span><button type="button" className="p-2 underline" onClick={()=>focus((index+1)%fields.length)}>Next →</button></div>
 <label className="block md:hidden">{fields[index][0]} ({unit})<input key={fields[index][0]} className={field} type="number" min="0.01" step="any" inputMode="decimal" value={values[fields[index][0]]??""} onChange={e=>fill({...values,[fields[index][0]]:e.target.value})}/></label>
 </div>
 <div className="grid grid-cols-2 gap-4">{fields.map(([k,hint],i)=><label className="text-sm" key={k}>{i+1}. {k} ({unit})
 <input type="number" required min="0.01" max={unit==="cm"?300:118.11} step="any" inputMode="decimal" onFocus={()=>focus(i)} value={values[k]??""} onChange={e=>fill({...values,[k]:e.target.value})} className={field+(index===i?" ring-1 ring-[#ab331c]":"")}/>
 <span className="text-xs block text-black/60 mt-2">{hint}</span></label>)}</div></div>
 <label className="block mt-8">How should it look and feel?
 <textarea required name="notes" maxLength={1200} rows={4} className={field} placeholder={shirt?"Ivory, short sleeves, open collar, one pocket and extra room at the waist…":"Charcoal, mid-rise with a single pleat and a slight break over my shoes…"}/></label>
 <div className="grid sm:grid-cols-2 gap-4 my-6"><label>Name<input required className={field} name="name" autoComplete="name" defaultValue={user?.name||""} maxLength={80}/></label>
 <label>Mobile number<input className={field} name="phone" required type="tel" autoComplete="tel" maxLength={25} defaultValue={user?.phone||user?.mobile||""}/></label></div>
 <p role="alert" className="text-red-800">{error}</p><button className={button}>{busy?"Submitting…":"Request a quote →"}</button>
 </fieldset></form>
}
export default function Customize(){
 const {user,isAuthenticated}=useAuth(),[type,select]=useState(""),[receipt,set]=useState("");
 return <div className="mx-auto max-w-6xl px-5 py-12 md:py-20">
 <p className="uppercase text-xs tracking-[.25em]">AELITE / Made to measure</p>
 <h1 className="text-4xl md:text-6xl font-light mt-4 mb-5">Customize your fit</h1>
 <p className="mb-6 max-w-xl">Choose a garment and share your measurements for a quote. No payment is taken. Check back here for our reply.</p>
 {receipt&&<p role="status" className="p-4 bg-green-100 mb-4">Request #{receipt.slice(-6)} received. See your requests below.</p>}
 <div className="grid grid-cols-2 gap-3">{Object.keys(spec).map(k=><button key={k} type="button" aria-pressed={type===k} className={"border py-4 "+(type===k?"bg-black text-white":"border-black/20")} onClick={()=>select(k)}>{k}</button>)}</div>
 {type&&(isAuthenticated?<Form key={type} type={type} user={user} done={id=>{set(id);select("")}}/>:<div className="mt-6"><Link className="underline" state={{from:{pathname:"/customize"}}} to="/login">Sign in to enter measurements and track your request →</Link></div>)}
 {isAuthenticated&&<Requests version={receipt}/>}</div>
}
