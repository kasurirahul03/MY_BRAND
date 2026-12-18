import {useEffect,useMemo,useRef,useState} from "react";
import {useSearchParams} from "react-router-dom";
import {Search,X} from "lucide-react";
import ProductCard from "../components/ProductCard";
import {listProducts} from "../services/catalog";

function tokens(text){
 return String(text||"").normalize("NFKD").toLowerCase()
  .replace(/\b(?:reign|regin)\b/g,"aelite").replace(/\bgray\b/g,"grey")
  .replace(/\b(shirt|trouser|pant|shoe|tee|jacket|belt)s\b/g,"$1")
  .match(/[\p{L}\p{N}]+/gu)||[];
}
function indexProduct(p){
 const title=tokens(p.name);
 const tags=tokens([p.category,p.productType,p.badge,...(p.colors||[])].join(" "));
 const description=tokens(p.description);
 return {p,title,tags,description};
}
function score({p,title,tags,description},words){
 let rank=0;
 for(const w of words){
  if(["xs","s","m","l","xl","xxl","xxxl"].includes(w)){
   const i=(p.sizes||[]).findIndex(v=>String(v).trim().toLowerCase()===w);
   if(i<0||!(p.stock>0)||(p.units?.length&&!(p.units[i]>0)))return -1;
   continue;
  }
  const match=t=>t.startsWith(w);
  if(title.includes(w))rank+=10;
  else if(title.some(match))rank+=7;
  else if(tags.some(match))rank+=5;
  else if(description.some(match))rank+=1;
  else return -1;
 }
 return rank;
}
export default function ProductSearch(){
 const [params,setParams]=useSearchParams(),q=(params.get("q")||"").slice(0,96);
 const input=useRef(null),results=useRef(null);
 const [rows,setRows]=useState(null),[error,fail]=useState(false),[attempt,retry]=useState(0);
 const [limit,show]=useState(24);
 useEffect(()=>{
  let active=true;
  listProducts().then(list=>{
   if(!Array.isArray(list))throw Error();
   if(active)setRows(list.filter(p=>p?._id&&p.isActive!==false).map(indexProduct));
  }).catch(()=>{if(active)fail(true)});
  return()=>{active=false};
 },[attempt]);
 useEffect(()=>{show(24)},[q]);
 const hits=useMemo(()=>{
  if(!rows)return [];
  const words=tokens(q);
  if(!words.length)return q.trim()?[]:rows;
  return rows.map(row=>({...row,rank:score(row,words)})).filter(row=>row.rank>=0)
   .sort((a,b)=>b.rank-a.rank||Number(b.p.stock>0)-Number(a.p.stock>0));
 },[q,rows]);
 function change(value){setParams(value?{q:value}:{},{replace:true,preventScrollReset:true})}
 return <section className="max-w-[1500px] mx-auto px-5 md:px-12 py-10 md:py-16">
  <div className="max-w-2xl mx-auto mb-10">
   <h1 className="text-center text-3xl md:text-4xl font-light mb-7">Search AELITE</h1>
   <form role="search" className="flex items-center border-b border-black" onSubmit={e=>{e.preventDefault();input.current.blur();results.current?.scrollIntoView({block:"start"})}}>
    <input ref={input} type="text" autoFocus maxLength={96} enterKeyHint="search" autoComplete="off" aria-label="Search products" className="min-w-0 flex-1 py-4 bg-transparent text-base focus-visible:outline-offset-2" placeholder="Try ivory shirt or sage XL" value={q} onChange={e=>change(e.target.value)}/>
    {q&&<button type="button" className="p-3" aria-label="Clear search" onClick={()=>{change("");input.current.focus()}}><X size={18}/></button>}
    <button className="p-3" aria-label="Show results"><Search size={20}/></button>
   </form>
   <p className="text-xs text-black/60 mt-3">Search by product, colour, fabric or available size.</p>
  </div>
  <div ref={results} className="scroll-mt-32">
   {error?<button className="underline" onClick={()=>{fail(false);retry(n=>n+1)}}>Couldn’t load products. Try again</button>:<>
    <p role="status" className="mb-6 text-sm break-words">{!rows?"Loading products…":!q.trim()?"All products":hits.length+" "+(hits.length===1?"result":"results")+" for “"+q.trim()+"”"}</p>
    {rows&&!hits.length&&<div className="py-10 text-center">{q?<><p>Try a different colour or a shorter name.</p><button className="mt-5 underline" onClick={()=>{change("");input.current.focus()}}>Clear search</button></>:"No products available yet."}</div>}
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">{hits.slice(0,limit).map(({p})=><ProductCard key={p._id} product={p}/>)}</div>
    {hits.length>limit&&<button className="block mx-auto mt-8 px-7 py-3 border" onClick={()=>show(limit+24)}>Show more</button>}
   </>}
  </div>
 </section>
}
