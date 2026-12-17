import { AelitePrice, AeliteSavings } from "../components/AelitePrice";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { optimize } from "../utils/optimizeImage";

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    cartTotal,
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <main className="bg-[#f8f7f4] min-h-screen">

        <section className="min-h-[70vh] flex items-center justify-center px-5">

          <div className="text-center">

            <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
              Your Bag
            </p>

            <h1 className="text-4xl md:text-6xl font-light tracking-tight mb-6">
              Your bag is empty.
            </h1>

            <p className="text-sm text-black/50 mb-10">
              Discover something you'll love.
            </p>

            <Link
              to="/shop"
              className="inline-block bg-black text-white px-10 py-4 text-[10px] tracking-[0.2em] uppercase hover:bg-black/80 transition"
            >
              Continue Shopping
            </Link>

          </div>

        </section>

      </main>
    );
  }

  return (
    <main className="bg-[#f8f7f4] min-h-screen">

      {/* HEADER */}
      <section className="px-5 md:px-10 pt-16 md:pt-24 pb-12">

        <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
          Your Bag
        </p>

        <h1 className="text-5xl md:text-7xl font-light tracking-tight">
          Shopping Bag
        </h1>

      </section>

      {/* CART */}
      <section className="px-5 md:px-10 pb-24">

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 lg:gap-20">

          {/* ITEMS */}
          <div>

            <div className="border-t border-black/10">

              {cartItems.map((item) => (

                <div
                  key={JSON.stringify([item.id, item.size])}
                  className="py-6 border-b border-black/10 grid grid-cols-[110px_1fr] md:grid-cols-[150px_1fr] gap-5"
                >

                  {/* IMAGE */}
                  <Link
                    to={`/product/${item.id}`}
                    className="aspect-[3/4] overflow-hidden bg-[#e9e8e4]"
                  >
                    <img
                      src={optimize(item.image, 300)}
                      alt={aeliteLabel(item.name)}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* DETAILS */}
                  <div className="flex flex-col justify-between">

                    <div>

                      <p className="text-[9px] tracking-[0.15em] uppercase text-black/40 mb-2">
                        {item.category}
                      </p>

                      <Link
                        to={`/product/${item.id}`}
                        className="text-base md:text-lg"
                      >
                        {aeliteLabel(item.name)}
                      </Link>

                      <p className="text-[10px] tracking-[0.15em] uppercase text-black/40 mt-2">
                            Size: {item.size}</p>
                      <div className="mt-3"><AelitePrice {...item}/></div>

                    </div>

                    <div className="flex items-center justify-between mt-6">

                      {/* QUANTITY */}
                      <div className="flex items-center border border-black/15">

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.size,
                              item.quantity - 1
                            )
                          }
                          className="w-9 h-9 flex items-center justify-center hover:bg-black/5"
                        >
                          <Minus size={13} strokeWidth={1.5} />
                        </button>

                        <span className="w-9 text-center text-xs">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.size,
                              item.quantity + 1
                            )
                          }
                          className="w-9 h-9 flex items-center justify-center hover:bg-black/5"
                        >
                          <Plus size={13} strokeWidth={1.5} />
                        </button>

                      </div>

                      {/* REMOVE */}
                      <button
                        onClick={() => removeFromCart(item.id , item.size)}
                        className="flex items-center gap-2 text-[9px] tracking-[0.15em] uppercase text-black/40 hover:text-black transition"
                      >
                        <Trash2
                          size={14}
                          strokeWidth={1.5}
                        />

                        Remove
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          </div>

          {/* SUMMARY */}
          <div>

            <div className="bg-[#ebe9e4] p-7 md:p-9 sticky top-8">

              <h2 className="text-xl font-light mb-8">
                Order Summary
              </h2>

              <div className="space-y-4 text-sm">
                <AeliteSavings items={cartItems}/>
                <div className="flex justify-between"><span className="text-black/50">Subtotal
                  </span>

                  <span>
                    ₹{cartTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-black/50">
                    Shipping
                  </span>

                  <span>
                    Free
                  </span>
                </div>

              </div>

              <div className="border-t border-black/10 mt-7 pt-7 flex justify-between">

                <span className="text-sm">
                  Total
                </span>

                <span className="text-lg">
                  ₹{cartTotal.toLocaleString("en-IN")}
                </span>

              </div>

              <Link
                to="/checkout"
                className="w-full bg-black text-white py-5 mt-8 text-[10px] tracking-[0.2em] uppercase hover:bg-black/80 transition flex items-center justify-center"
                >
                Proceed to Checkout
                </Link>

              <p className="text-[9px] text-black/40 text-center mt-5 leading-relaxed">
                Taxes and final shipping costs will be calculated
                at checkout.
              </p>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}

export default Cart;

function aeliteLabel(value) {
  return typeof value === "string" ? value.replace(/\b(?:reign|regin)\b/gi, "AELITE") : value;
}
