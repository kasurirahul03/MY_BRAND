import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Heart} from "lucide-react";
import API from "../services/api";
import {useWishlist,LikeButton} from "../context/Wishlist";
import ProductCard from "../components/ProductCard";

export default function WishlistPage(){
  const {ids,ready,signed}=useWishlist();
  const [result,setResult]=useState(null);
  const [retry,reload]=useState(0);
  const [page,setPage]=useState(0);
  const index=Math.min(page,Math.max(0,Math.ceil(ids.length/24)-1));
  const batch=ids.slice(index*24,index*24+24).join(",");
  useEffect(()=>{
    if(!batch)return;
    const ctrl=new AbortController();
    API.post("/api/wishlist/products",{ids:batch.split(",")},{signal:ctrl.signal,timeout:12000})
      .then(({data})=>{
        if(!Array.isArray(data))throw Error();
        if(!ctrl.signal.aborted)setResult({batch,items:new Map(data.map(p=>[p._id,p]))});
      }).catch(()=>{if(!ctrl.signal.aborted)setResult({batch,error:true});});
    return ()=>ctrl.abort();
  },[batch,retry]);
  return <section className="px-5 md:px-12 py-12 max-w-[1500px] mx-auto min-h-[65vh]">
    <p className="text-[10px] tracking-[.3em] mb-3">AELITE</p>
    <h1 className="text-4xl font-light">My Wishlist {ready && <small className="text-base">({ids.length})</small>}</h1>
    <p className="my-5 text-sm text-black/60">{signed?"Saved to your account.":"Guest favourites stay in this browser. Your account has its own wishlist."}</p>
    {!ready ? <p>Waiting for your wishlist…</p> : !batch ?
      <div className="text-center py-14"><Heart className="mx-auto mb-4" size={36} strokeWidth={1.2}/>
        <p className="text-xl mb-6">Tap a heart to save a favourite.</p>
        <Link className="inline-block px-8 py-4 bg-black text-white text-sm" to="/shop">Explore the collection</Link></div>
      : result?.batch!==batch ? <p>Loading your favourites…</p>
      : result.error ? <button className="underline" onClick={()=>{setResult(null);reload(n=>n+1);}}>Could not load products. Retry</button>
      : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-9">
        {batch.split(",").map(id=>{
          const product=result.items.get(id);
          return product?<div key={id}><ProductCard product={product}/>{product.stock===0 && <p className="text-sm mt-1">Sold out</p>}</div>:
            <div key={id} className="border p-4 text-sm">Unavailable product<LikeButton product={{_id:id}}/></div>;
        })}
      </div>}
    {ids.length>24 && <div className="flex justify-center gap-6 mt-8">
      <button disabled={!index} onClick={()=>setPage(index-1)}>Previous</button>
      {index+1} / {Math.ceil(ids.length/24)}
      <button disabled={(index+1)*24>=ids.length} onClick={()=>setPage(index+1)}>Next</button>
    </div>}
  </section>;
}
