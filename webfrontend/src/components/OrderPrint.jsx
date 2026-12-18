export default function OrderPrint({o}){
 function print(){
 const popup=window.open("","_blank");
 if(!popup)return alert("Allow pop-ups to print your order.");
 popup.opener=null;
 const doc=popup.document;
 doc.title="AELITE · "+o._id;
 function line(tag,value){
 const el=doc.createElement(tag);el.textContent=value;doc.body.append(el);return el;
 }
 line("style","body{font:15px/1.6 system-ui;color:#172c27;margin:8%;max-width:760px} h1{letter-spacing:.25em} h2{border-bottom:1px solid;padding-bottom:14px} p{white-space:pre-line;overflow-wrap:anywhere} @media print{button{display:none}}");
 line("h1","AELITE");
 line("h2","Order receipt · "+o._id);
 line("p",[new Date(o.createdAt).toLocaleDateString("en-IN"),o.paymentMethod,o.paymentStatus,o.orderStatus].join(" · "));
 const a=o.shippingAddress||{};
 line("p",[a.firstName+" "+a.lastName,a.address,a.apartment,a.city,a.state,a.pinCode].filter(Boolean).join(", "));
 const money=n=>"₹"+Number(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
 for(const i of o.items)line("p",i.name.replace(/\b(regin|reign)\b/ig,"AELITE")+" · "+i.size+" · "+i.quantity+" × "+money(i.price)+" = "+money(i.quantity*i.price));
 line("hr","");
 line("p",["Subtotal "+money(o.subtotal),"Shipping "+money(o.shippingCost||0),(o.couponCode||"Offer")+" −"+money(o.discount||0),"Store credit −"+money((o.creditPaise||0)/100)].join("\n"));
 line("h2","Total "+money(o.totalAmount));
 line("button","Print / Save PDF").onclick=()=>popup.print();
 popup.focus();popup.print();
 }
 return <button type="button" className="underline py-2 mr-3" onClick={print}>Print / Save PDF</button>
}
