const paise = n => Math.round(Number(String(n ?? 0).replaceAll(",", "")) * 100);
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
    {t.saved > 0 && <span className={"inline-block whitespace-nowrap rounded-md bg-[#DCF4E5] text-[#145333] font-semibold leading-tight px-2 py-1 " + (large ? "text-sm" : "text-[11px]")}>Save {t.percent || "<1"}%</span>}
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
