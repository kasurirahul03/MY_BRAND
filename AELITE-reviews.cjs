"use strict";
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const paths=["backend/models/Order.js","backend/routes/orderRoutes.js","webfrontend/src/pages/Myorders.jsx"];
if(!paths.every(p=>fs.existsSync(p)))throw Error("Run from the REIGN folder. No files changed.");
const original=paths.map(p=>fs.readFileSync(p,"utf8"));
let [schema,api,ui]=original.map(v=>v.replace(/\r\n/g,"\n"));
const previous="// AELITE item stars v1";
const marker="// AELITE item reviews v2";
if(original.every(s=>s.includes(marker))){console.log("Already installed.");process.exit(0)}
function check(ok){if(!ok)throw Error("Unexpected order files. No changes made. Check your Myorders.jsx, orderRoutes.js and Order.js versions.")}
const upgrade=[schema,api,ui].every(x=>x.includes(previous));
if(upgrade){
 schema=edit(schema,previous+'\n        rating: { type: Number, min: 1, max: 5, validate: Number.isInteger },\n        product:',"product:");
 api=edit(api,/\/\/ AELITE item stars v1\nrouter\.patch\("\/:id\/items\/:itemId\/rating"[\s\S]*?\n\}\);\n/,"");
 ui=edit(ui,/\/\/ AELITE item stars v1\nfunction ItemStars\(\{order,item\}\)\{[\s\S]*?\n\}\n/,"");
}
check(![schema,api,ui].some(x=>x.includes(previous))&&!schema.includes("reviewText")&&!original.some(s=>s.includes(marker))&&!schema.match(/\brating\s*:/)&&api.includes('router.get("/my", authMiddleware')&&ui.includes("useState")&&ui.includes('import API '));
function edit(s,pattern,change){
 check(s.split(pattern).length===2);
 return s.replace(pattern,change);
}
schema=edit(schema,/items:\s*\[\s*\{\s*product:/,s=>s.replace("product:",marker+'\n        reviewText: { type: String, trim: true, maxlength: 800 },\n        rating: { type: Number, min: 1, max: 5, validate: Number.isInteger },\n        product:'));
api=edit(api,"export default router;",()=>marker+`
router.patch("/:id/items/:itemId/rating", authMiddleware, async (req,res)=>{
  const {id,itemId}=req.params;
  const {stars,review}=req.body||{};
  if(review!==undefined&&(typeof review!=="string"||review.length>800))
    return res.status(400).json({message:"Use up to 800 characters."});
  const changes={"items.$.rating":stars};
  if(review!==undefined)changes["items.$.reviewText"]=review.trim();
  if(![id,itemId].every(v=>/^[a-f0-9]{24}$/i.test(v))||!Number.isInteger(stars)||stars<1||stars>5)
    return res.status(400).json({message:"Select one to five stars."});
  if(!req.user?.userId)return res.sendStatus(401);
  try{
    const result=await Order.updateOne(
      {_id:id,user:req.user.userId,orderStatus:"delivered","items._id":itemId},
      {$set:changes},
      {runValidators:true}
    );
    if(!result.matchedCount)return res.status(404).json({message:"Delivered item unavailable."});
    return res.json({stars,review:review?.trim()});
  }catch{
    return res.status(500).json({message:"Unable to save rating."});
  }
});
export default router;`);
const controls=marker+`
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
`;
if(upgrade){check(ui.includes("<ItemStars "))}
else if(ui.includes("function OrderCard({o,tickets})")){
 ui=edit(ui,"</span></button>\n {open&&",()=>`</span></button>
 {o.orderStatus==="delivered"&&<div className="px-4 sm:px-5 pb-2">
 {items.map(item=>item._id&&<div key={item._id} className="flex flex-wrap gap-x-3 items-center justify-between">
 <span className="text-xs text-stone-600 break-words">{items.length===1?"Rate this item":[nameOf(item),item.size].filter(Boolean).join(" · ")}</span>
 <ItemStars order={o} item={item}/>
 </div>)}</div>}
 {open&&`);
}else{
 check(ui.includes("order.items?.map"));
 ui=edit(ui,/Qty:\s*\{item.quantity\}\s*<\/p>/,s=>s+'\n {order.orderStatus==="delivered"&&item._id&&<ItemStars order={order} item={item}/>}')
}
ui+="\n"+controls;
const dir=fs.mkdtempSync(path.join(os.homedir(),"AELITE-reviews-backup-"));
paths.forEach((p,i)=>fs.writeFileSync(path.join(dir,path.basename(p)),original[i]));
console.log("Backups:",dir);
try{[schema,api,ui].forEach((s,i)=>fs.writeFileSync(paths[i],s))}
catch(e){paths.forEach((p,i)=>fs.writeFileSync(p,original[i]));throw e}
console.log("Reviews installed. Restart backend and frontend.");
