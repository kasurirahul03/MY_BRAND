import { useEffect, useState } from "react";
import { Eye, RefreshCw, X } from "lucide-react";
import API from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/api/orders/admin/all");

      setOrders(response.data);
    } catch (error) {
      console.error("Fetch Admin Orders Error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to fetch orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId, orderStatus) => {
    try {
      await API.patch(`/api/orders/${orderId}/status`, {
        orderStatus,
      });

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus,
              }
            : order
        )
      );

      setSelectedOrder((currentOrder) =>
        currentOrder?._id === orderId
          ? {
              ...currentOrder,
              orderStatus,
            }
          : currentOrder
      );
    } catch (error) {
      console.error("Update Order Status Error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to update order status."
      );
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "pending":
        return "bg-black/5 text-black/60";

      case "confirmed":
        return "bg-blue-50 text-blue-700";

      case "shipped":
        return "bg-purple-50 text-purple-700";

      case "delivered":
        return "bg-green-50 text-green-700";

      case "cancelled":
        return "bg-red-50 text-red-700";

      default:
        return "bg-black/5 text-black/60";
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="text-[10px] tracking-[0.25em] uppercase text-black/40">
          Loading Orders...
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] tracking-[0.25em] uppercase text-black/40 mb-2">
            Administration
          </p>

          <h1 className="text-3xl font-light tracking-tight">
            Orders
          </h1>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="border border-black/10 w-11 h-11 flex items-center justify-center hover:bg-black hover:text-white transition"
        >
          <RefreshCw size={16} strokeWidth={1.5} />
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="border border-red-200 bg-red-50 px-5 py-4 mb-6">
          <p className="text-xs text-red-600">
            {error}
          </p>
        </div>
      )}

      {/* EMPTY */}
      {!error && orders.length === 0 && (
        <div className="border border-black/10 bg-white px-6 py-16 text-center">
          <p className="text-[10px] tracking-[0.25em] uppercase text-black/40">
            No Orders
          </p>

          <h2 className="text-xl font-light mt-3">
            There are no orders yet.
          </h2>
        </div>
      )}

      {/* ORDERS TABLE */}
      {orders.length > 0 && (
        <div className="bg-white border border-black/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead>
                <tr className="border-b border-black/10">
                  <th className="text-left px-5 py-4 text-[9px] tracking-[0.2em] uppercase font-normal text-black/40">
                    Order
                  </th>

                  <th className="text-left px-5 py-4 text-[9px] tracking-[0.2em] uppercase font-normal text-black/40">
                    Customer
                  </th>

                  <th className="text-left px-5 py-4 text-[9px] tracking-[0.2em] uppercase font-normal text-black/40">
                    Items
                  </th>

                  <th className="text-left px-5 py-4 text-[9px] tracking-[0.2em] uppercase font-normal text-black/40">
                    Amount
                  </th>

                  <th className="text-left px-5 py-4 text-[9px] tracking-[0.2em] uppercase font-normal text-black/40">
                    Payment
                  </th>

                  <th className="text-left px-5 py-4 text-[9px] tracking-[0.2em] uppercase font-normal text-black/40">
                    Status
                  </th>

                  <th className="text-left px-5 py-4 text-[9px] tracking-[0.2em] uppercase font-normal text-black/40">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-black/5 last:border-b-0"
                  >
                    {/* ORDER */}
                    <td className="px-5 py-5">
                      <p className="text-xs font-medium">
                        #{order._id.slice(-8).toUpperCase()}
                      </p>

                      <p className="text-[9px] text-black/35 mt-1">
                        {new Date(
                          order.createdAt
                        ).toLocaleDateString("en-IN")}
                      </p>
                    </td>

                    {/* CUSTOMER */}
                    <td className="px-5 py-5">
                      <p className="text-sm">
                        {order.user?.name || "Customer"}
                      </p>

                      <p className="text-[10px] text-black/40 mt-1">
                        {order.email}
                      </p>
                    </td>

                    {/* ITEMS */}
                    <td className="px-5 py-5">
                      <p className="text-sm">
                        {order.items?.length || 0}
                      </p>

                      <p className="text-[9px] text-black/35 uppercase tracking-wider">
                        Product(s)
                      </p>
                    </td>

                    {/* AMOUNT */}
                    <td className="px-5 py-5">
                      <p className="text-sm">
                        ₹
                        {Number(
                          order.totalAmount
                        ).toLocaleString("en-IN")}
                      </p>
                    </td>

                    {/* PAYMENT */}
                    <td className="px-5 py-5">
                      <span
                        className={`inline-block px-3 py-1.5 text-[9px] tracking-[0.12em] uppercase ${
                          order.paymentStatus === "paid"
                            ? "bg-green-50 text-green-700"
                            : order.paymentStatus === "failed"
                            ? "bg-red-50 text-red-700"
                            : "bg-black/5 text-black/50"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-5">
                      <select
                        value={order.orderStatus}
                        onChange={(event) =>
                          updateOrderStatus(
                            order._id,
                            event.target.value
                          )
                        }
                        className={`border-0 px-3 py-2 text-[9px] tracking-[0.12em] uppercase outline-none cursor-pointer ${getStatusClass(
                          order.orderStatus
                        )}`}
                      >
                        <option value="pending">
                          Pending
                        </option>

                        <option value="confirmed">
                          Confirmed
                        </option>

                        <option value="shipped">
                          Shipped
                        </option>

                        <option value="delivered">
                          Delivered
                        </option>

                        <option value="cancelled">
                          Cancelled
                        </option>
                      </select>
                    </td>

                    {/* ACTION */}
                    <td className="px-5 py-5">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedOrder(order)
                        }
                        className="w-9 h-9 border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition"
                      >
                        <Eye
                          size={15}
                          strokeWidth={1.5}
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================== */}
      {/* ORDER DETAILS MODAL             */}
      {/* ============================== */}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-5"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-[#f8f7f4] w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="px-7 md:px-10 py-6 border-b border-black/10 flex items-center justify-between">
              <div>
                <p className="text-[9px] tracking-[0.25em] uppercase text-black/40 mb-2">
                  Order Details
                </p>

                <h2 className="text-2xl font-light">
                  #
                  {selectedOrder._id
                    .slice(-8)
                    .toUpperCase()}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedOrder(null)
                }
                className="w-10 h-10 border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition"
              >
                <X size={17} strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-7 md:p-10 space-y-10">
              {/* CUSTOMER + STATUS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-4">
                    Customer
                  </p>

                  <h3 className="text-lg font-light">
                    {selectedOrder.user?.name ||
                      "Customer"}
                  </h3>

                  <p className="text-sm text-black/50 mt-2">
                    {selectedOrder.email}
                  </p>

                  <p className="text-sm text-black/50 mt-1">
                    {selectedOrder.phone}
                  </p>
                </div>

                <div>
                  <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-4">
                    Order Status
                  </p>

                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(event) =>
                      updateOrderStatus(
                        selectedOrder._id,
                        event.target.value
                      )
                    }
                    className={`px-4 py-3 text-[9px] tracking-[0.15em] uppercase outline-none ${getStatusClass(
                      selectedOrder.orderStatus
                    )}`}
                  >
                    <option value="pending">
                      Pending
                    </option>

                    <option value="confirmed">
                      Confirmed
                    </option>

                    <option value="shipped">
                      Shipped
                    </option>

                    <option value="delivered">
                      Delivered
                    </option>

                    <option value="cancelled">
                      Cancelled
                    </option>
                  </select>
                </div>
              </div>

              {/* SHIPPING ADDRESS */}
              <div className="border-t border-black/10 pt-8">
                <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-5">
                  Shipping Address
                </p>

                <div className="text-sm leading-7 text-black/60">
                  <p>
                    {selectedOrder.shippingAddress
                      ?.firstName}{" "}
                    {selectedOrder.shippingAddress
                      ?.lastName}
                  </p>

                  <p>
                    {selectedOrder.shippingAddress
                      ?.address}
                  </p>

                  {selectedOrder.shippingAddress
                    ?.apartment && (
                    <p>
                      {
                        selectedOrder.shippingAddress
                          .apartment
                      }
                    </p>
                  )}

                  <p>
                    {selectedOrder.shippingAddress
                      ?.city}
                    ,{" "}
                    {selectedOrder.shippingAddress
                      ?.state}{" "}
                    -{" "}
                    {selectedOrder.shippingAddress
                      ?.pinCode}
                  </p>
                </div>
              </div>

              {/* PRODUCTS */}
              <div className="border-t border-black/10 pt-8">
                <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-5">
                  Products
                </p>

                <div className="space-y-5">
                  {selectedOrder.items?.map(
                    (item, index) => (
                      <div
                        key={`${item.product?._id || item.product}-${index}`}
                        className="flex gap-5 border-b border-black/10 pb-5 last:border-b-0"
                      >
                        <div className="w-20 h-24 bg-black/5 overflow-hidden shrink-0">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-[8px] uppercase tracking-wider text-black/30">
                                No Image
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1">
                          <h4 className="text-sm">
                            {item.name}
                          </h4>

                          <p className="text-[10px] text-black/40 mt-2">
                            Size: {item.size}
                          </p>

                          <p className="text-[10px] text-black/40 mt-1">
                            Quantity: {item.quantity}
                          </p>

                          <p className="text-sm mt-3">
                            ₹
                            {Number(
                              item.price
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* PRICE SUMMARY */}
              <div className="border-t border-black/10 pt-8">
                <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-5">
                  Payment Summary
                </p>

                <div className="max-w-sm ml-auto space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-black/50">
                      Subtotal
                    </span>

                    <span>
                      ₹
                      {Number(
                        selectedOrder.subtotal
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-black/50">
                      Shipping
                    </span>

                    <span>
                      ₹
                      {Number(
                        selectedOrder.shippingCost
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="border-t border-black/10 pt-4 flex justify-between">
                    <span className="text-sm">
                      Total
                    </span>

                    <span className="text-lg">
                      ₹
                      {Number(
                        selectedOrder.totalAmount
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {/* PAYMENT DETAILS */}
              <div className="border-t border-black/10 pt-8">
                <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-5">
                  Payment
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <p className="text-[9px] uppercase tracking-wider text-black/35">
                      Method
                    </p>

                    <p className="text-sm mt-2 capitalize">
                      {selectedOrder.paymentMethod}
                    </p>
                  </div>

                  <div>
                    <p className="text-[9px] uppercase tracking-wider text-black/35">
                      Payment Status
                    </p>

                    <p className="text-sm mt-2 capitalize">
                      {selectedOrder.paymentStatus}
                    </p>
                  </div>

                  {selectedOrder.razorpayOrderId && (
                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-black/35">
                        Razorpay Order ID
                      </p>

                      <p className="text-xs mt-2 break-all">
                        {selectedOrder.razorpayOrderId}
                      </p>
                    </div>
                  )}

                  {selectedOrder.razorpayPaymentId && (
                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-black/35">
                        Razorpay Payment ID
                      </p>

                      <p className="text-xs mt-2 break-all">
                        {selectedOrder.razorpayPaymentId}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* DATE */}
              <div className="border-t border-black/10 pt-8">
                <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-2">
                  Order Date
                </p>

                <p className="text-sm text-black/60">
                  {new Date(
                    selectedOrder.createdAt
                  ).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;