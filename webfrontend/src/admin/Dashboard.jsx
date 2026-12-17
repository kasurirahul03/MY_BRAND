import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import API from "../services/api";

const money = n => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const label = "text-[10px] uppercase tracking-[.17em]";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [version, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    API.get("/api/orders/admin/summary", { signal: controller.signal, timeout: 15000 })
      .then(r => { if (!controller.signal.aborted) setData(r.data); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [version]);
  function reload() { setData(null); setError(false); refresh(v => v + 1); }
  if (error) return <p role="alert">Store totals unavailable. <button className="underline" onClick={reload}>Retry</button></p>;
  if (!data) return <p role="status">Loading store overview…</p>;
  const { totals: t, inventory: i, recent, stock, customers } = data;
  const cards = [
    ["Gross payments", money(t.collected), money(t.cash) + " in cash", "orders?view=paid"],
    ["COD due", money(t.due), t.outstanding + " awaiting collection", "orders?view=due"],
    ["Orders", t.orders, t.ready + " ready to ship", "orders"],
    ["Products", i.total, i.active + " active", "products"],
    ["Customers", customers, "View customer list", "customers"],
  ];
  return <div className="space-y-6">
    <div className="flex flex-wrap justify-between gap-4 items-center">
      <div><p className={label}>AELITE / All time</p><h2 className="mt-2 text-3xl font-light">Store overview</h2></div>
      <div className="flex gap-2">
        <button aria-label="Refresh totals" className="border border-black/20 p-3" onClick={reload}><RefreshCw size={16}/></button>
        <Link to="/admin/products/add" className="bg-black text-white text-sm px-5 py-3">+ Add product</Link>
      </div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(([name,value,hint,to],index) => <Link key={name} to={"/admin/"+to}
        className={"border border-black/10 p-5 hover:border-black " + (index ? "bg-white" : "bg-[#173c32] text-white")}>
        <div className={label+" flex justify-between"}>{name}<ArrowUpRight size={15}/></div>
        <div className="text-2xl my-3 break-words">{value}</div><p className="text-xs opacity-75">{hint}</p>
      </Link>)}
      <div className="p-5 border border-black/10 bg-[#eeeae1] text-sm space-y-3">
        <p className={label}>To review</p>
        {[["Refunds to check",t.refunds,"orders?view=refunds"],["Payment reviews",t.review,"orders?view=review"],["Ready to ship",t.ready,"orders?view=ready"],["Low or out of stock",i.low,"products?view=low"]].map(([key,n,to]) =>
          <Link key={key} className="flex justify-between hover:underline" to={"/admin/"+to}>{key}<strong>{n}</strong></Link>)}
      </div>
    </div>
    <p className="text-xs text-black/60">Gross payments include paid orders later cancelled. Confirm refunds separately in Razorpay.</p>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="p-5 bg-white border border-black/10"><h3 className="mb-4 text-lg">Recent orders</h3>
        {!recent.length && <p>No orders yet.</p>}
        {recent.map(o => <Link key={o._id} to={"/admin/orders?q="+o._id} className="flex justify-between gap-3 py-4 border-t border-black/10 text-sm hover:underline">
          <div>#{o._id.slice(-8).toUpperCase()} · {o.shippingAddress?.firstName}
            <p className="text-xs text-black/60 mt-1">{new Date(o.createdAt).toLocaleDateString("en-IN")} · {o.orderStatus}</p></div>
          <div className="text-right">{money(o.totalAmount)}<p className="text-xs mt-1">{o.paymentReview ? "Review" : (o.paymentMethod === "cod" ? "COD" : "Online")+" · "+o.paymentStatus}</p></div>
        </Link>)}
      </section>
      <section className="p-5 bg-white border border-black/10"><h3 className="mb-4 text-lg">Active products · 5 or fewer left</h3>
        {!stock.length && <p>No active products are running low.</p>}
        {stock.map(p => <Link key={p._id} className="flex justify-between gap-3 py-4 border-t border-black/10 text-sm hover:underline" to={"/admin/products?q="+p._id}>
          {aeliteLabel(p.name)}<span className="text-amber-800 whitespace-nowrap">{p.stock ? p.stock+" left" : "Sold out"}</span>
        </Link>)}
      </section>
    </div>
  </div>;
}


function aeliteLabel(value) {
  return typeof value === "string" ? value.replace(/\b(?:reign|regin)\b/gi, "AELITE") : value;
}
