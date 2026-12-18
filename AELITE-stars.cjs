"use strict";
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const paths=["backend/models/Order.js","backend/routes/orderRoutes.js","webfrontend/src/pages/Myorders.jsx"];
if(!paths.every(p=>fs.existsSync(p)))throw Error("Run from the REIGN folder. No files changed.");
const original=paths.map(p=>fs.readFileSync(p,"utf8"));
let [schema,api,ui]=original.map(v=>v.replace(/\r\n/g,"\n"));
const marker="// AELITE item stars v1";
if(original.every(s=>s.includes(marker))){console.log("Already installed.");process.exit(0)}
function check(ok){if(!ok)throw Error("Unexpected order files. No changes made. Check your Myorders.jsx, orderRoutes.js and Order.js versions.")}
check(!original.some(s=>s.includes(marker))&&!schema.match(/\brating\s*:/)&&api.includes('router.get("/my", authMiddleware')&&ui.includes("useState")&&ui.includes('import API '));
function edit(s,pattern,change){
 check(s.split(pattern).length===2);
 return s.replace(pattern,change);
}
schema=edit(schema,/items:\s*\[\s*\{\s*product:/,s=>s.replace("product:",marker+'\n        rating: { type: Number, min: 1, max: 5, validate: Number.isInteger },\n        product:'));
api=edit(api,"export default router;",()=>marker+`
router.patch("/:id/items/:itemId/rating", authMiddleware, async (req,res)=>{
  const {id,itemId}=req.params;
  const stars=req.body?.stars;
  if(![id,itemId].every(v=>/^[a-f0-9]{24}$/i.test(v))||!Number.isInteger(stars)||stars<1||stars>5)
    return res.status(400).json({message:"Select one to five stars."});
  if(!req.user?.userId)return res.sendStatus(401);
  try{
    const result=await Order.updateOne(
      {_id:id,user:req.user.userId,orderStatus:"delivered","items._id":itemId},
      {$set:{"items.$.rating":stars}},
      {runValidators:true}
    );
    if(!result.matchedCount)return res.status(404).json({message:"Delivered item unavailable."});
    return res.json({stars});
  }catch{
    return res.status(500).json({message:"Unable to save rating."});
  }
});
export default router;`);
const controls=marker+`
function ItemStars({order,item}){
 const [hover,preview]=useState(0),[busy,saving]=useState(false),[message,report]=useState("");
 const [saved,setSaved]=useState(null);
 const value=saved??item.rating??0;
 async function rate(stars){
   if(busy)return;
   saving(true);report("");preview(0);
   try{
     const {data}=await API.patch("/api/orders/"+order._id+"/items/"+item._id+"/rating",{stars},{timeout:12000});
     if(data?.stars!==stars)throw Error();
     setSaved(stars);report("Rating saved");
   }catch{report("Couldn’t confirm rating. Try again.")}
   finally{saving(false)}
 }
 return <div className="flex flex-wrap gap-x-2 items-center">
  <div role="group" aria-label={"Rate "+item.name+" "+(item.size||"")} className="inline-flex" onMouseLeave={()=>preview(0)}>
   {[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={n+(n===1?" star":" stars")} aria-pressed={value===n}
    className="inline-flex items-center justify-center w-8 h-9 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-black disabled:opacity-60"
    disabled={busy} onMouseEnter={()=>preview(n)} onClick={()=>rate(n)}>
    <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" strokeWidth="1.5" strokeLinejoin="round"
      fill={n<=(hover||value)?"#e6a321":"none"} stroke={n<=(hover||value)?"#a76607":"#77736b"}>
      <path d="M12 2 15 8.5 22 9.4 16.9 14.3 18.2 21.4 12 18 5.8 21.4 7.1 14.3 2 9.4 9 8.5Z"/>
    </svg>
   </button>)}
  </div>
  <span role="status" className={message==="Rating saved"?"sr-only":"text-xs text-red-800"}>{busy?"Saving…":message}</span>
 </div>
}
`;
if(ui.includes("function OrderCard({o,tickets})")){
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
const dir=fs.mkdtempSync(path.join(os.homedir(),"AELITE-stars-backup-"));
paths.forEach((p,i)=>fs.writeFileSync(path.join(dir,path.basename(p)),original[i]));
console.log("Backups:",dir);
try{[schema,api,ui].forEach((s,i)=>fs.writeFileSync(paths[i],s))}
catch(e){paths.forEach((p,i)=>fs.writeFileSync(p,original[i]));throw e}
console.log("Star ratings installed. Restart backend and frontend.");
