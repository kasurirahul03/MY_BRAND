const fs=require("fs"),path=require("path"),os=require("os");
const files=["backend/models/Order.js","backend/routes/livePayments.js","webfrontend/src/pages/Myorders.jsx"];
const original=files.map(f=>fs.readFileSync(f,"utf8"));
let [model,live,page]=original.map(s=>s.replace(/\r\n/g,"\n"));
if(page.includes("function OrderPriceSummary(")&&model.includes("listPrice:")&&live.includes("listPrice:")){console.log("Already installed");process.exit()}
function replace(s,a,b){if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error("Page version differs. No changes made: "+a);return s.replace(a,()=>b)}
model=replace(model,"        price: {","        listPrice: { type: Number, min: 0 },\n        price: {");
live=replace(live,"...details, items, checkoutHash,","...details, items: items.map(item=>{\n          const p=products.find(row=>String(row._id)===String(item.product));\n          return {...item,listPrice:Math.max(item.price,Number(p?.oldPrice)||0)};\n        }), checkoutHash,");
const start=page.indexOf('<div className="max-w-sm ml-auto space-y-3">',page.indexOf("ORDER TOTAL"));
const end=page.indexOf("</div>",page.indexOf("</div>",page.indexOf("order.totalAmount",start))+6);
if(start<0||end<start||!page.slice(start,end).includes("order.totalAmount"))throw Error("Order layout differs");
page=page.slice(0,start)+"<OrderPriceSummary order={order}/>"+page.slice(end+6);
page=replace(page,"function Myorders() {",`const orderMoney=n=>"₹"+(n/100).toLocaleString("en-IN",{maximumFractionDigits:2});
const cents=n=>Math.round(Number(n||0)*100);
function priceDetails(order){
 const rows=order.items||[];
 const known=rows.length>0&&rows.every(i=>Number.isFinite(i.listPrice));
 const markdown=known?rows.reduce((v,i)=>v+Math.max(0,cents(i.listPrice)-cents(i.price))*i.quantity,0):0;
 return {known,original:cents(order.subtotal)+markdown,discount:markdown+cents(order.discount),shipping:cents(order.shippingCost),credit:order.creditPaise||0,actual:cents(order.totalAmount)};
}
function OrderPriceSummary({order}){
 const {known,original,discount,shipping,credit,actual}=priceDetails(order);
 return <dl className="max-w-sm ml-auto space-y-3 text-sm tabular-nums">
  <div className="flex justify-between gap-4"><dt>{known?"Total price (MRP)":"Subtotal"}</dt><dd>{orderMoney(original)}</dd></div>
  <div className="flex justify-between gap-4 text-green-800 font-medium"><dt>{known?"Discount":discount?"Coupon discount":"Original discount"}</dt><dd>{!known&&!discount?"Not recorded":(discount?"−":"")+orderMoney(discount)}</dd></div>
  {credit>0&&<div className="flex justify-between"><dt>Store credit</dt><dd>−{orderMoney(credit)}</dd></div>}
  <div className="flex justify-between text-black/60"><dt>Shipping</dt><dd>{shipping?orderMoney(shipping):"Free"}</dd></div>
  <div className="flex justify-between border-t border-black/15 pt-4 font-semibold"><dt>Actual price</dt><dd>{orderMoney(actual)}</dd></div>
 </dl>;
}
function Myorders() {`);
const price=page.match(/<p className="text-sm">\s*₹\s*\{Number\(\s*item\.price \|\| 0\s*\)\.toLocaleString\("en-IN"\)\}\s*<\/p>/);
if(price)page=replace(page,price[0],`<p className="text-sm text-right tabular-nums">
  {item.listPrice>item.price&&<del className="block text-xs text-black/50">{orderMoney(cents(item.listPrice)*item.quantity)}</del>}
  {orderMoney(cents(item.price)*item.quantity)}
</p>`);
const backup=fs.mkdtempSync(path.join(os.homedir(),"AELITE-order-prices-backup-"));
for(const f of files)fs.copyFileSync(f,path.join(backup,path.basename(f)));
try{[model,live,page].forEach((s,i)=>fs.writeFileSync(files[i],s))}
catch(e){files.forEach((f,i)=>fs.writeFileSync(f,original[i]));throw e}
console.log("Order prices installed. Backup:",backup);
