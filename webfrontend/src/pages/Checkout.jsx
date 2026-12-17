import { AelitePrice, AeliteSavings } from "../components/AelitePrice";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useRef } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { optimize } from "../utils/optimizeImage";

async function openLivePayment(options) {
  if (!window.Razorpay) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = resolve;
      script.onerror = () => reject(new Error("Could not load Razorpay. Check your connection."));
      document.head.appendChild(script);
    });
  }
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      ...options,
      name: "AELITE",
      currency: "INR",
      description: "AELITE online order",
      handler: resolve,
      modal: { ondismiss: () => reject(new Error("Checkout closed. If debited, check your orders before retrying.")) },
    });
    checkout.open();
  });
}

function Checkout() {
  const navigate = useNavigate();

  const bag = useCart();
  const location = useLocation();
  const direct = location.state?.purchaseId ? location.state : null;
  const cartItems = direct ? [direct.item] : bag.cartItems;
  const cartTotal = direct ? direct.item.price * direct.item.quantity : bag.cartTotal;
  const [method, setMethod] = useState("razorpay");
  const submitting = useRef(false);
  const cod = method === "cod";

  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: user?.email || "",
    phone: user?.phone || "",
    firstName: "",
    lastName: "",
    address: "",
    apartment: "",
    city: "",
    state: "",
    pinCode: "",
    ...direct?.delivery,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const [receipt, setReceipt] = useState("");
  if (receipt) {
    return (
      <main className="min-h-screen bg-[#f8f7f4] px-6 py-40 text-center" role="status">
        <h1 className="text-3xl">{receipt.title}</h1>
        <p className="my-5">Order {receipt.id}</p>
        <p>{receipt.message}</p>
        <Link className="inline-block mt-8 underline" to="/shop">Continue shopping</Link>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="bg-[#f8f7f4] min-h-screen">

        <section className="min-h-[70vh] flex items-center justify-center px-5">

          <div className="text-center">

            <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
              Checkout
            </p>

            <h1 className="text-4xl md:text-6xl font-light tracking-tight mb-6">
              Your bag is empty.
            </h1>

            <Link
              to="/shop"
              className="inline-block bg-black text-white px-10 py-4 text-[10px] tracking-[0.2em] uppercase"
            >
              Continue Shopping
            </Link>

          </div>

        </section>

      </main>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || submitting.current) return;
    submitting.current = true;
    let callbackReceived = false;
    let orderId;
    const showResult = result => {
      setReceipt({
        id: orderId,
        title: !result?.paid ? "Checking payment" : result.review ? "Payment received" : "Order confirmed",
        message: !result?.paid
          ? "Do not pay again. Check your orders or contact AELITE with this order number."
          : result.review
            ? "Your order needs manual review. Please contact AELITE before placing another order."
            : "Thank you. Your payment has been verified.",
      });
      if (result?.paid && !direct) bag.fetchCart();
    };
    try {
      setLoading(true);
      setError("");
      const { data } = await API.post("/api/orders/live", {
        ...formData,
        paymentMethod: method,
        purchaseId: direct?.purchaseId,
        items: cartItems.map(({ id, quantity, size }) => ({ product: id, quantity, size })),
        totalAmount: cartTotal,
      });
      orderId = data.orderId;
      if (cod) {
        if (!data.cod || !orderId) throw new Error("Check My Orders before retrying.");
        setReceipt({ id: orderId, title: "Order confirmed",
          message: "Pay ₹" + data.total.toLocaleString("en-IN") + " in cash on delivery." });
        if (!direct) bag.fetchCart();
        return;
      }
      if (data.paid) return showResult(data);
      if (!data.key?.startsWith("rzp_live_") || data.amount !== Math.round(cartTotal * 100))
        throw new Error("Checkout details changed. Refresh your bag.");
      const result = await openLivePayment({
        key: data.key, amount: data.amount, order_id: data.order_id,
        prefill: { email: formData.email, contact: formData.phone.replace(/^0(?=[6-9]\d{9}$)/, "") },
      });
      callbackReceived = true;
      const verification = await API.post("/api/orders/live/verify", result);
      showResult(verification.data);
    } catch (error) {
      if (callbackReceived) showResult(null);
      else setError(error.response?.data?.message || error.message || "Checkout unavailable.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#f8f7f4] min-h-screen">

      {/* HEADER */}
      <section className="px-5 md:px-10 pt-16 md:pt-24 pb-12">

        <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
          AELITE
        </p>

        <h1 className="text-5xl md:text-7xl font-light tracking-tight">
          {direct ? "Buy now" : "Checkout"}
        </h1>
        {direct && <p className="mt-3">Only this item is included. Your bag stays unchanged.</p>}

      </section>

      {/* CHECKOUT */}
      <section className="px-5 md:px-10 pb-24">

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 lg:gap-20"
        >

          {/* CUSTOMER DETAILS */}
          <div>

            {/* ERROR */}
            {error && (
              <div className="mb-8 border border-red-200 bg-red-50 px-5 py-4">
                <p className="text-sm text-red-600">
                  {error}
                </p>
              </div>
            )}

            {/* CONTACT */}
            <div className="border-t border-black/10 py-8">

              <h2 className="text-xl font-light mb-7">
                Contact Information
              </h2>

              <div className="space-y-5">

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Email address"
                  className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                />

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="Phone number"
                  className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                />

              </div>

            </div>

            {/* DELIVERY */}
            <div className="border-t border-black/10 py-8">

              <h2 className="text-xl font-light mb-7">
                Delivery Address
              </h2>

              <div className="space-y-5">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    placeholder="First name"
                    className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                  />

                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    placeholder="Last name"
                    className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                  />

                </div>

                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="Address"
                  className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                />

                <input
                  type="text"
                  name="apartment"
                  value={formData.apartment}
                  onChange={handleChange}
                  placeholder="Apartment, suite, etc. (optional)"
                  className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    placeholder="City"
                    className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                  />

                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                    placeholder="State"
                    className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                  />

                  <input
                    type="text"
                    name="pinCode"
                    value={formData.pinCode}
                    onChange={handleChange}
                    required
                    placeholder="PIN code"
                    className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black"
                  />

                </div>

              </div>

            </div>

            {/* PAYMENT */}
            <div className="border-t border-black/10 py-8">

              <h2 className="text-xl font-light mb-7">
                Payment
              </h2>

              <fieldset disabled={loading} className="space-y-3">
                <legend className="sr-only">Choose payment method</legend>
                {[
                  ["razorpay", "Pay online", "UPI, cards or net banking via Razorpay"],
                  ["cod", "Cash on Delivery", "Pay in cash when your order arrives. No extra fee."],
                ].map(([value, title, hint]) => (
                  <label key={value} className={`flex items-start gap-4 border p-5 cursor-pointer ${method === value ? "border-black bg-white" : "border-black/15"}`}>
                    <input type="radio" name="paymentMethod" value={value}
                      className="mt-1 accent-black" checked={method === value}
                      onChange={() => { setMethod(value); setError(""); }} />
                    <span className="text-sm">{title}
                      <span className="block text-xs mt-1 text-black/60">{hint}</span>
                    </span>
                  </label>
                ))}
              </fieldset>

            </div>

          </div>

          {/* ORDER SUMMARY */}
          <div>

            <div className="bg-[#ebe9e4] p-7 md:p-9 lg:sticky lg:top-8">

              <h2 className="text-xl font-light mb-8">
                Your Order
              </h2>

              <div className="space-y-6">

                {cartItems.map((item) => (

                  <div
                    key={`${item.id}-${item.size}`}
                    className="flex gap-4"
                  >

                    <div className="w-20 h-24 bg-[#e0ded8] overflow-hidden shrink-0">

                      <img
                        src={optimize(item.image, 300)}
                        alt={aeliteLabel(item.name)}
                        className="w-full h-full object-cover"
                      />

                    </div>

                    <div className="flex-1">

                      <p className="text-sm mb-1">
                        {aeliteLabel(item.name)}
                      </p>

                      <p className="text-[10px] uppercase tracking-[0.1em] text-black/40">
                        Size: {item.size}
                      </p>

                      <p className="text-[10px] uppercase tracking-[0.1em] text-black/40 mt-1">
                        Qty: {item.quantity}
                      </p>

                      <div className="mt-3"><AelitePrice {...item}/></div>

                    </div>

                  </div>

                ))}

              </div>

              <div className="border-t border-black/10 mt-8 pt-7 space-y-4">
                <AeliteSavings items={cartItems}/>

                <div className="flex justify-between text-sm">

                  <span className="text-black/50">
                    Subtotal
                  </span>

                  <span>
                    ₹{cartTotal.toLocaleString("en-IN")}
                  </span>

                </div>

                <div className="flex justify-between text-sm">

                  <span className="text-black/50">
                    Shipping
                  </span>

                  <span>
                    Free
                  </span>

                </div>

              </div>

              <div className="border-t border-black/10 mt-7 pt-7 flex justify-between">

                <span>
                  Total
                </span>

                <span className="text-lg">
                  ₹{cartTotal.toLocaleString("en-IN")}
                </span>

              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white py-5 mt-8 text-[10px] tracking-[0.2em] uppercase hover:bg-black/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading
                  ? (cod ? "Placing order…" : "Processing payment…")
                  : (cod ? "Place COD order · ₹" : "Pay ₹") + cartTotal.toLocaleString("en-IN")}
              </button>

              <button
                type="button"
                onClick={() => navigate(direct ? "/product/" + direct.item.id : "/cart")}
                className="w-full mt-4 text-[10px] tracking-[0.2em] uppercase underline underline-offset-4"
              >
                {direct ? "Return to product" : "Return to Cart"}
              </button>

            </div>

          </div>

        </form>

      </section>

    </main>
  );
}

export default Checkout;

function aeliteLabel(value) {
  return typeof value === "string" ? value.replace(/\b(?:reign|regin)\b/gi, "AELITE") : value;
}
