import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { optimize } from "../utils/optimizeImage";

function Checkout() {
  const navigate = useNavigate();

  const {
    cartItems,
    cartTotal,
  } = useCart();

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
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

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

    try {
      setLoading(true);
      setError("");

      const orderItems = cartItems.map((item) => ({
        product: item.id,
        name: item.name,
        image: item.image,
        price: Number(
          String(item.price).replace(/,/g, "")
        ),
        size: item.size,
        quantity: item.quantity,
      }));

      const orderData = {
        email: formData.email,
        phone: formData.phone,

        shippingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          address: formData.address,
          apartment: formData.apartment,
          city: formData.city,
          state: formData.state,
          pinCode: formData.pinCode,
        },

        items: orderItems,

        subtotal: cartTotal,
        shippingCost: 0,
        totalAmount: cartTotal,
      };

      const response = await API.post(
        "/api/orders",
        orderData
      );

      console.log("Order created:", response.data);

      alert("Order created successfully.");

      navigate("/cart");

    } catch (error) {
      console.error(
        "Checkout Error:",
        error
      );

      setError(
        error.response?.data?.message ||
        "Something went wrong while creating your order."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#f8f7f4] min-h-screen">

      {/* HEADER */}
      <section className="px-5 md:px-10 pt-16 md:pt-24 pb-12">

        <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
          AUREL
        </p>

        <h1 className="text-5xl md:text-7xl font-light tracking-tight">
          Checkout
        </h1>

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

              <div className="border border-black/15 p-5">

                <p className="text-sm mb-2">
                  Online Payment
                </p>

                <p className="text-xs text-black/50">
                  UPI, Cards, Net Banking and other payment
                  methods will be available at payment.
                </p>

              </div>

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
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />

                    </div>

                    <div className="flex-1">

                      <p className="text-sm mb-1">
                        {item.name}
                      </p>

                      <p className="text-[10px] uppercase tracking-[0.1em] text-black/40">
                        Size: {item.size}
                      </p>

                      <p className="text-[10px] uppercase tracking-[0.1em] text-black/40 mt-1">
                        Qty: {item.quantity}
                      </p>

                      <p className="text-sm mt-3">
                        ₹{(
                          Number(
                            String(item.price).replace(/,/g, "")
                          ) * item.quantity
                        ).toLocaleString("en-IN")}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

              <div className="border-t border-black/10 mt-8 pt-7 space-y-4">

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
                  ? "Creating Order..."
                  : "Continue to Payment"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/cart")}
                className="w-full mt-4 text-[10px] tracking-[0.2em] uppercase underline underline-offset-4"
              >
                Return to Cart
              </button>

            </div>

          </div>

        </form>

      </section>

    </main>
  );
}

export default Checkout;