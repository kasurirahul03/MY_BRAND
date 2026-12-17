export function canShip(o) {
  return o.orderStatus === "confirmed" && !o.paymentReview &&
    (o.paymentStatus === "paid" || (o.paymentMethod === "cod" && o.paymentStatus === "pending"));
}

const esc = value => String(value ?? "").replace(/[&<>"']/g, ch =>
  ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[ch]);
const join = (values, sep = " ") => values.filter(Boolean).map(esc).join(sep);
const money = n => "₹" + Number(n).toLocaleString("en-IN", {minimumFractionDigits:2, maximumFractionDigits:2});

export function shippingSheet(order) {
  if (!canShip(order)) throw new Error("This order is no longer ready to ship.");
  const a = order.shippingAddress || {};
  if (!a.firstName || !a.address || !a.city || !a.state || !a.pinCode || !order.phone ||
      !Number.isFinite(order.totalAmount) || !order.items?.length)
    throw new Error("Incomplete delivery details. Check the order before dispatch.");
  const id = esc(order._id);
  const due = order.paymentStatus !== "paid";
  const date = new Date(order.createdAt).toLocaleDateString("en-IN", {timeZone:"Asia/Kolkata",dateStyle:"medium"});
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AELITE delivery · ${id}</title>
<style>
@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:16px/1.5 system-ui,sans-serif;color:#161916;margin:0 auto;max-width:740px;padding:24px;overflow-wrap:anywhere}
header,footer,.pay{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:center}
header{border-bottom:2px solid;padding-bottom:16px}strong{letter-spacing:.23em;font-size:22px}
small,th,footer{font-size:11px;text-transform:uppercase;letter-spacing:.1em}h1{font-size:26px;margin:6px 0}section{padding:22px 0;font-size:19px}
.pay{border:2px solid;padding:14px;font-size:19px}table{width:100%;border-collapse:collapse;margin:22px 0}
th,td{text-align:left;padding:10px 4px;border-bottom:1px solid #bbb}td:last-child,th:last-child{text-align:right}
tr,section,.pay,footer{break-inside:avoid}footer{margin-top:28px;border-top:1px solid;padding-top:12px}
@media print{body{padding:0}}
</style></head><body>
<header><strong>AELITE</strong><div><small>Delivery sheet · ${esc(date)}</small><br>Order #${id}</div></header>
<section><small>Ship to</small><h1>${join([a.firstName,a.lastName])}</h1>
${esc(a.address)}${a.apartment ? "<br>"+esc(a.apartment) : ""}<br>
${join([a.city,a.state],", ")} – <b>${esc(a.pinCode)}</b><br>
${esc(a.country || "India")}<p><b>Mobile &nbsp; ${esc(order.phone)}</b><br>${esc(order.email)}</p></section>
<div class="pay"><b>${due ? "Cash on delivery" : "Paid · Do not collect cash"}</b><b>Collect ${money(due ? order.totalAmount : 0)}</b></div>
<table><thead><tr><th>Item</th><th>Size</th><th>Qty</th></tr></thead><tbody>
${order.items.map(i=>`<tr><td>${esc(aeliteLabel(i.name))}</td><td>${esc(i.size || "—")}</td><td>${esc(i.quantity)}</td></tr>`).join("")}
</tbody></table><footer><span>Confirmed · ${order.paymentMethod === "cod" ? "COD" : "Razorpay"}</span>
<span>Order total &nbsp; ${money(order.totalAmount)}</span></footer></body></html>`;
}

export function downloadSheet(order) {
  const blob = new Blob([shippingSheet(order)], {type:"text/html;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = "AELITE-shipping-" + String(order._id).replace(/[^a-z0-9-]/gi,"") + ".html";
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}


function aeliteLabel(value) {
  return typeof value === "string" ? value.replace(/\b(?:reign|regin)\b/gi, "AELITE") : value;
}
