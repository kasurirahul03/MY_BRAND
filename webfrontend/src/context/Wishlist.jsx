import {createContext,useContext,useEffect,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {Heart} from "lucide-react";
import API from "../services/api";
import {useAuth} from "./AuthContext";

const Context=createContext(null);
const key="aelite.guest.likes.v1";
function guest(){
  try {
    const saved=JSON.parse(localStorage.getItem(key)||"[]");
    return Array.isArray(saved)?saved.filter(id=>typeof id==="string" && /^[a-f0-9]{24}$/i.test(id)):[];
  } catch {return [];}
}
export function WishlistProvider({children}) {
  const {user,isAuthenticated}=useAuth();
  const identity=isAuthenticated ? "user:"+(user?._id||user?.id||user?.mobile||user?.email||"signed") : "guest";
  return <Session key={identity} signed={isAuthenticated}>{children}</Session>;
}
function Session({children,signed}){
  const [ids,setIds]=useState(()=>signed?[]:guest());
  const [ready,setReady]=useState(!signed);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState([]);
  const pending=useRef(new Set());
  const [reload,retry]=useState(0);
  useEffect(()=>{
    if(!signed){
      const sync=e=>{if(e.key===key||e.key===null)setIds(guest());};
      window.addEventListener("storage",sync);
      return ()=>window.removeEventListener("storage",sync);
    }
    const ctrl=new AbortController();
    API.get("/api/wishlist",{signal:ctrl.signal,timeout:10000}).then(({data})=>{
      if(!Array.isArray(data))throw Error();
      if(!ctrl.signal.aborted){setIds(data);setReady(true);setError("");}
    }).catch(e=>{
      if(!ctrl.signal.aborted)setError(e.response?.status===401?"Sign in again to view your wishlist.":"Wishlist unavailable. Try again.");
    });
    return ()=>ctrl.abort();
  },[signed,reload]);
  async function toggle(id){
    if(!ready||!id||pending.current.has(id))return;
    pending.current.add(id);setBusy([...pending.current]);setError("");
    const remove=ids.includes(id);
    const update=list=>remove?list.filter(x=>x!==id):[id,...list.filter(x=>x!==id)];
    const undo=list=>remove?[...new Set([...list,id])]:list.filter(x=>x!==id);
    setIds(update);
    try{
      if(signed){
        await API.request({url:"/api/wishlist/"+id,method:remove?"delete":"put",timeout:10000});
      } else {
        const next=update(guest());
        localStorage.setItem(key,JSON.stringify(next));setIds(next);
      }
    }catch{
      setIds(undo);setError("Could not save your change. Please try again.");
    }finally{pending.current.delete(id);setBusy([...pending.current]);}
  }
  return <Context.Provider value={{ids,ready,busy,toggle,signed}}>
    {children}
    {error && <div role="alert" className="fixed bottom-5 inset-x-4 mx-auto max-w-md z-[100] bg-black text-white p-4 text-sm shadow-lg">
      {error} {!ready && <button className="ml-2 underline" onClick={()=>{setError("");retry(n=>n+1);}}>Retry</button>}
      <button className="ml-3 underline" onClick={()=>setError("")}>Dismiss</button>
    </div>}
  </Context.Provider>;
}
export function useWishlist(){return useContext(Context);}
export function LikeButton({product,compact=false}){
  const {ids,busy,ready,toggle}=useWishlist();
  const id=product._id,liked=ids.includes(id);
  const label=(liked?"Remove from wishlist":"Save to wishlist")+" · "+String(product.name||"Product").replace(/\b(reign|regin)\b/gi,"AELITE");
  return <button type="button" aria-pressed={liked} aria-label={label} title={label}
    disabled={!ready||busy.includes(id)} onClick={()=>toggle(id)}
    className={(compact?"absolute right-2 top-2 z-30 w-10 h-10 bg-white/95 shadow-sm":"w-11 h-11 border border-black/15")+
      " shrink-0 grid place-items-center rounded-full transition hover:scale-105 active:scale-95 focus-visible:outline-2 "+(liked?"text-[#ac223b]":"text-black")}>
    <Heart size={19} strokeWidth={1.6} fill={liked?"currentColor":"none"}/>
  </button>;
}
export function WishlistLink(){
  const {ids}=useWishlist();
  return <Link to="/wishlist" aria-label={"Wishlist, "+ids.length+" items"} className="relative flex h-9 w-9 shrink-0 items-center justify-center">
    <Heart size={19} strokeWidth={1.5}/>
    {ids.length>0 && <span className="absolute top-0 right-0 rounded-full bg-[#a51f39] text-white text-[10px] min-w-4 px-1 text-center leading-4">{ids.length}</span>}
  </Link>;
}
