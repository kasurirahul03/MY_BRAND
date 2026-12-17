const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const root="webfrontend/src/", changes=[];
const component=root+"components/AelitePrice.jsx";
const moneyCode=`const paise = n => Math.round(Number(String(n ?? 0).replaceAll(",", "")) * 100);
const rupees = n => "₹" + (n / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export function totals(items) {
  let was = 0, now = 0;
  for (const item of items) {
    const price = paise(item.price), old = paise(item.oldPrice), qty = Number(item.quantity ?? 1);
    if (!Number.isFinite(price) || price < 0 || !Number.isSafeInteger(qty) || qty < 1) return null;
    now += price * qty;
    was += (Number.isFinite(old) && old > price ? old : price) * qty;
  }
  const percent = was ? Math.round(100 * (was-now) / was) : 0;
  return {was, now, saved:was-now, percent: now > 0 ? Math.min(99,percent) : percent};
}
export function AelitePrice({price,oldPrice,quantity=1,items,large=false}) {
  const t = totals(items || [{price,oldPrice,quantity}]);
  if (!t) return null;
  return <span className={"flex flex-wrap items-baseline justify-start gap-x-2 gap-y-1 text-left tabular-nums " + (large ? "text-lg" : "text-xs")}>
    {t.saved > 0 && <del className="text-black/55 font-normal decoration-1"><span className="sr-only">Original price </span>{rupees(t.was)}</del>}
    <strong className="font-medium text-black">{rupees(t.now)}</strong>
    {t.saved > 0 && <span className={"font-medium whitespace-nowrap text-[#246245] " + (large ? "text-sm" : "text-[11px]")}>[Save {t.percent || "<1"}%]</span>}
  </span>;
}
export function AeliteSavings({items}) {
  const t = totals(items);
  if (!t?.saved) return null;
  return <div className="space-y-2 border-b border-black/10 pb-4" aria-live="polite">
    <AelitePrice items={items}/>
    <p className="text-sm font-medium text-[#246245]">You save {rupees(t.saved)} on this order</p>
  </div>;
}
`;
function edit(file,fn) {
  const old=fs.readFileSync(file,"utf8"),s=fn(old.replaceAll("\r\n","\n"));
  if(!s || old===s)throw Error("Unexpected layout: "+file);
  changes.push({file,old,s});
}
function sub(s,pattern,value){
 const t=s.replace(pattern,()=>value);
 if(t===s)throw Error("Unexpected source near "+String(pattern).slice(0,65)+". No changes applied.");
 return t;
}
if(!fs.existsSync(root+"App.jsx"))throw Error("Run in the AELITE project root.");
if(fs.existsSync(component)){
 if(fs.readFileSync(component,"utf8")===moneyCode){console.log("Price update already installed.");process.exit(0)}
 throw Error("Existing price component found. No changes made.");
}
const pair='import { AelitePrice, AeliteSavings } from "../components/AelitePrice";\n';
edit(root+"pages/ProductDetails.jsx",s=>{
 s=sub(s,/\{\/\* PRICE \*\/\}\s*<div className="flex items-center gap-4 mb-8">[\s\S]*?\{product\.oldPrice && \([\s\S]*?\)\}\s*<\/div>/,
  '<div className="mb-8"><AelitePrice large price={product.price} oldPrice={product.oldPrice}/></div>');
 s=s.replace('quantity, price: Number(product.price),','quantity, price: Number(product.price), oldPrice: product.oldPrice,');
 return 'import { AelitePrice } from "../components/AelitePrice";\n'+s;
});
edit(root+"components/ProductCard.jsx",s=>{
 s=sub(s,/className="\s*flex\s+items-start\s+justify-between\s+gap-3\s*"\s*>\s*\{\/\* PRODUCT NAME \*\/\}/,'className="space-y-1.5 text-left">');
 return 'import { AelitePrice } from "./AelitePrice";\n'+sub(s,/\{\/\* PRICE \*\/\}\s*<div\s+className="\s*text-right[\s\S]*?\{oldPrice && \([\s\S]*?\)\}\s*<\/div>/,'<AelitePrice price={price} oldPrice={oldPrice}/>');
});
edit("backend/routes/cartRoutes.js",s=>{
 // Read all original prices in a single query without modifying saved carts.
 const helper=`
async function withListPrices(cart) {
  const result = cart.toObject();
  if (!result.items.length) return result;
  try {
    const rows = await Product.find({ _id: { $in: result.items.map(i=>i.product) }, isActive:true })
      .select("price oldPrice").lean();
    const index = new Map(rows.map(p=>[String(p._id),p]));
    for (const item of result.items) {
      const p = index.get(String(item.product));
      if (p && p.price === item.price && p.oldPrice > item.price) item.oldPrice = p.oldPrice;
    }
  } catch { /* A missing comparison price must not interrupt a cart update. */ }
  return result;
}
`;
 s=sub(s,'const router = express.Router();','const router = express.Router();\n'+helper);
 s=sub(s,'res.status(200).json(cart);','res.status(200).json(await withListPrices(cart));');
 return sub(s,/^      cart,$/gm,'      cart: await withListPrices(cart),');
});
edit(root+"context/CartContext.jsx",s=>sub(s,/price: item\.price,/g,'price: item.price,\n        oldPrice: item.oldPrice,'));
edit(root+"pages/Cart.jsx",s=>{
 s=sub(s,/Size: \{item\.size\}\s*<\/p>/,'Size: {item.size}</p>\n                      <div className="mt-3"><AelitePrice {...item}/></div>');
 s=s.replace('key={item.id}', 'key={JSON.stringify([item.id, item.size])}');
 return pair+sub(s,/<div className="space-y-4 text-sm">\s*<div className="flex justify-between">\s*<span className="text-black\/50">\s*Subtotal/,'<div className="space-y-4 text-sm">\n                <AeliteSavings items={cartItems}/>\n                <div className="flex justify-between"><span className="text-black/50">Subtotal');
});
edit(root+"pages/Checkout.jsx",s=>{
 s=sub(s,/<p className="text-sm mt-3">\s*₹\{\(\s*Number\(\s*String\(item.price\)[\s\S]*?<\/p>/,'<div className="mt-3"><AelitePrice {...item}/></div>');
 return pair+sub(s,'<div className="border-t border-black/10 mt-8 pt-7 space-y-4">','<div className="border-t border-black/10 mt-8 pt-7 space-y-4">\n                <AeliteSavings items={cartItems}/>');
});
edit(root+"smallpages/Shipping.jsx",s=>{
 s=sub(s,'function Shipping() {','function Shipping() {\n  const { cartItems } = useCart();');
 return 'import { useCart } from "../context/CartContext";\nimport { AeliteSavings } from "../components/AelitePrice";\n'+sub(s,'{/* Content */}','<div className="max-w-4xl mx-auto px-5"><AeliteSavings items={cartItems}/></div>\n      {/* Content */}');
});
const backup=fs.mkdtempSync(path.join(os.homedir(),"AELITE-prices-backup-"));
for(const {file,old} of changes){
 const dst=path.join(backup,file);
 fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,old);
}
fs.writeFileSync(component,moneyCode,{flag:"wx"});
try{for(const {file,s} of changes)fs.writeFileSync(file,s);}
catch(e){for(const {file,old} of changes)fs.writeFileSync(file,old);fs.unlinkSync(component);throw e;}
console.log("Price display updated. Backup:",backup);
