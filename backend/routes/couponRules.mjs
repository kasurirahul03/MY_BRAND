export function requireCoupon(ok,message="Check coupon settings."){
 if(!ok)throw Object.assign(new Error(message),{couponError:true});
}
export function normalizeCode(x){
 const code=typeof x==="string"?x.trim().toUpperCase():"";
 requireCoupon(/^[A-Z0-9_-]{3,32}$/.test(code),"Use 3–32 letters, numbers, hyphens or underscores.");
 return code;
}
export function settings(b){
 const value=Number(b.value),out={kind:b.kind,method:b.method,value,first:b.first===true,active:b.active===true};
 requireCoupon(["percent","fixed"].includes(b.kind)&&["any","cod","razorpay"].includes(b.method));
 requireCoupon(value>0&&value<=(b.kind==="percent"?100:10000000)&&Number.isInteger(value));
 for(const key of ["limit","per","min","cap"]){
  const n=Number(b[key]??0);requireCoupon(Number.isInteger(n)&&n>=0&&n<=10000000);out[key]=n;
 }
 for(const k of ["start","end"]){
  const date=b[k]||"";
  if(date)requireCoupon(typeof date==="string"&&/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date);
  out[k]=date;
 }
 requireCoupon(!out.start||!out.end||out.end>=out.start,"Expiry precedes start.");
 for(const k of ["products","categories"]){
  const values=b[k]||[];
  requireCoupon(Array.isArray(values)&&values.length<=500&&values.every(x=>typeof x==="string"&&x.trim()&&x.length<150));
  out[k]=[...new Set(values)];
 }
 return out;
}
export const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
export function calculate(c,lines,products,base,method,day=today()){
 requireCoupon(c?.active&&!c.archived&&(!c.start||day>=c.start)&&(!c.end||day<=c.end),"Coupon inactive or expired.");
 requireCoupon(c.method==="any"||c.method===method,c.method==="cod"?"Choose COD to use this coupon.":"Choose online payment to use this coupon.");
 requireCoupon(base>=c.min*100,"Minimum bag value ₹"+c.min);
 let eligible=0;
 for(const line of lines){
  const p=products.find(p=>String(p._id)===line.product);
  if(p&&(!c.products.length||c.products.includes(line.product))&&(!c.categories.length||c.categories.includes(p.category)))eligible+=Math.round(p.price*100)*line.quantity;
 }
 requireCoupon(eligible>0,"No eligible products in this order.");
 const amount=Math.min(eligible,c.kind==="percent"?Math.floor(eligible*c.value/100):c.value*100,c.cap?c.cap*100:Infinity);
 requireCoupon(amount>0&&base-amount>=100,"At least ₹1 must remain payable.");
 return amount;
}
