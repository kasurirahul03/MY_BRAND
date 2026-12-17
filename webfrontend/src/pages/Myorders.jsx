import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { optimize } from "../utils/optimizeImage";

const orderMoney=n=>"₹"+(n/100).toLocaleString("en-IN",{maximumFractionDigits:2});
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
function Myorders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/api/orders/my");

        setOrders(response.data);
      } catch (error) {
        console.error("Fetch Orders Error:", error);

        setError(
          error.response?.data?.message ||
            "Unable to load your orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "text-green-700 bg-green-50";

      case "cancelled":
      case "canceled":
        return "text-red-700 bg-red-50";

      case "shipped":
        return "text-blue-700 bg-blue-50";

      case "processing":
        return "text-orange-700 bg-orange-50";

      default:
        return "text-black/60 bg-black/5";
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#111111]">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <section className="px-5 md:px-10 lg:px-16 pt-16 md:pt-24 pb-12">

        <div className="max-w-6xl mx-auto">

          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
            Your Account
          </p>

          <h1 className="text-4xl md:text-6xl font-light tracking-tight">
            My Orders
          </h1>

          <p className="text-sm text-black/45 mt-5">
            View your order history and track your purchases.
          </p>

        </div>

      </section>


      {/* =====================================================
          ORDERS
      ====================================================== */}

      <section className="px-5 md:px-10 lg:px-16 pb-24">

        <div className="max-w-6xl mx-auto">

          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (
            <div className="space-y-5">

              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="border border-black/10 bg-white/30 p-6 md:p-8 animate-pulse"
                >

                  <div className="h-3 w-32 bg-black/10 mb-6" />

                  <div className="h-4 w-48 bg-black/10 mb-4" />

                  <div className="h-3 w-64 bg-black/10" />

                </div>
              ))}

            </div>
          )}


          {/* =================================================
              ERROR
          ================================================= */}

          {!loading && error && (
            <div className="border border-red-200 bg-red-50 p-8 text-center">

              <p className="text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 bg-black text-white px-7 py-4 text-[10px] tracking-[0.18em] uppercase"
              >
                Try Again
              </button>

            </div>
          )}


          {/* =================================================
              NO ORDERS
          ================================================= */}

          {!loading && !error && orders.length === 0 && (
            <div className="border border-black/10 py-24 px-6 text-center">

              <p className="text-2xl md:text-3xl font-light">
                No orders yet.
              </p>

              <p className="text-sm text-black/45 mt-4">
                Your orders will appear here once you make a purchase.
              </p>

              <Link
                to="/shop"
                className="inline-block mt-8 bg-black text-white px-8 py-4 text-[10px] tracking-[0.18em] uppercase hover:bg-black/80 transition"
              >
                Start Shopping
              </Link>

            </div>
          )}


          {/* =================================================
              ORDER LIST
          ================================================= */}

          {!loading && !error && orders.length > 0 && (
            <div className="space-y-6">

              {orders.map((order) => (
                <div
                  key={order._id}
                  className="border border-black/10 bg-white/20"
                >

                  {/* ================================
                      ORDER HEADER
                  ================================= */}

                  <div className="p-6 md:p-8 border-b border-black/10">

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                      <div>

                        <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-2">
                          Order
                        </p>

                        <p className="text-sm font-medium">
                          #{order._id?.slice(-8).toUpperCase()}
                        </p>

                        <p className="text-xs text-black/40 mt-2">
                          {formatDate(order.createdAt)}
                        </p>

                      </div>


                      <div className="flex items-center gap-4">

                        <span
                          className={`px-3 py-2 text-[9px] tracking-[0.15em] uppercase ${getStatusClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus || "Pending"}
                          {order.paymentMethod === "cod" && (order.paymentStatus === "pending"
                            ? " · Cash due on delivery" : order.paymentStatus === "paid" ? " · Cash collected" : " · COD")}
                        </span>

                      </div>

                    </div>

                  </div>


                  {order.trackingNumber && <div className="mx-6 my-4 p-4 bg-black/5 text-sm break-words">
                    <strong>{order.courier}</strong> · Tracking number <span className="select-all">{order.trackingNumber}</span>
                  </div>}
                  {/* ================================
                      PRODUCTS
                  ================================= */}

                  <div className="p-6 md:p-8">

                    <div className="space-y-6">

                      {order.items?.map((item, index) => (
                        <div
                          key={`${order._id}-${index}`}
                          className="flex gap-5"
                        >

                          {/* PRODUCT IMAGE */}

                          <div className="w-20 h-24 md:w-24 md:h-28 bg-[#eeeeeb] overflow-hidden flex-shrink-0">

                            {item.image ? (
                              <img
                                src={optimize(item.image, 300)}
                                alt={aeliteLabel(item.name)}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <span className="text-[8px] tracking-[0.15em] text-black/30">
                                  AELITE
                                </span>
                              </div>
                            )}

                          </div>


                          {/* PRODUCT INFO */}

                          <div className="flex-1 min-w-0">

                            <div className="flex flex-col md:flex-row md:justify-between gap-3">

                              <div>

                                <h2 className="text-sm">
                                  {aeliteLabel(item.name)}
                                </h2>

                                {item.size && (
                                  <p className="text-xs text-black/40 mt-2">
                                    Size: {item.size}
                                  </p>
                                )}

                                {item.color && (
                                  <p className="text-xs text-black/40 mt-1">
                                    Color: {item.color}
                                  </p>
                                )}

                                <p className="text-xs text-black/40 mt-1">
                                  Qty: {item.quantity}
                                </p>

                              </div>

                              <p className="text-sm text-right tabular-nums">
  {item.listPrice>item.price&&<del className="block text-xs text-black/50">{orderMoney(cents(item.listPrice)*item.quantity)}</del>}
  {orderMoney(cents(item.price)*item.quantity)}
</p>

                            </div>

                          </div>

                        </div>
                      ))}

                    </div>

                  </div>


                  {/* ================================
                      ORDER TOTAL
                  ================================= */}

                  <div className="border-t border-black/10 p-6 md:p-8">

                    <OrderPriceSummary order={order}/>

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

      </section>

    </main>
  );
}

export default Myorders;

function aeliteLabel(value) {
  return typeof value === "string" ? value.replace(/\b(?:reign|regin)\b/gi, "AELITE") : value;
}
