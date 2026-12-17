import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Truck, ShieldCheck } from "lucide-react";

export default function AeliteStoreGuide({ delivery = false }) {
  const id = useLocation().state?.productId;
  const back = typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
  const Icon = delivery ? Truck : ShieldCheck;
  const steps = delivery ? [
    ["Before dispatch", "Check your PIN code, full address and phone number at checkout. If an address needs correcting, contact us with your order number as soon as possible."],
    ["Track a shipment", "Open My Orders and find the matching order number. Once dispatch details are added, copy the tracking number and enter it on the courier’s website."],
    ["Delivery taking longer?", "Delivery times depend on the destination and courier. If tracking stops updating, send us your order number and the last tracking update."]
  ] : [
    ["Confirm your order", "Open My Orders in your AELITE account. Match the order number, items and total against your confirmation."],
    ["Check the payment method", "For a prepaid order, check the payment status before paying again. For cash on delivery, pay only the amount due on your order."],
    ["Get help with a payment", "If a payment looks unfamiliar or your account was debited without a confirmation, contact us with the order or payment reference. Keep PINs and one-time passwords private."]
  ];
  return <article className="min-h-[75vh] bg-[#f8f7f4] px-5 py-10 sm:py-16 text-[#161616]">
    <div className="max-w-3xl mx-auto">
      <Link className="inline-flex items-center gap-2 text-sm hover:underline" to={back ? "/product/" + id : "/shop"}>
        <ArrowLeft size={16}/>{back ? "Back to product" : "Shop all"}
      </Link>
      <header className="my-10">
        <Icon size={36} strokeWidth={1.25} aria-hidden="true"/>
        <p className="mt-6 text-[10px] tracking-[.24em] uppercase">AELITE / {delivery ? "Fast delivery" : "Verified store"}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl font-light tracking-tight">{delivery ? "Delivery & tracking" : "Check your AELITE order"}</h1>
      </header>
      {steps.map(([title,copy],i)=><section key={title} className="border-t border-black/15 py-6 flex gap-5">
        <span className="text-xs mt-2 text-black/50">0{i+1}</span>
        <div><h2 className="text-xl">{title}</h2><p className="mt-2 text-sm leading-7 text-black/70">{copy}</p></div>
      </section>)}
      <nav className="flex items-center flex-wrap gap-6 border-t border-black/15 pt-7 text-sm">
        <Link className="inline-flex items-center gap-4 px-6 py-4 bg-black text-white" to="/orders">My orders <ArrowUpRight size={16}/></Link>
        <Link className="underline underline-offset-4" to={delivery ? "/shipping" : "/privacy"}>{delivery ? "Shipping policy" : "Privacy policy"}</Link>
        <Link className="underline underline-offset-4" to="/contact">Contact us</Link>
      </nav>
    </div>
  </article>;
}
