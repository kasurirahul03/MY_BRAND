import { Link } from "react-router-dom";
import AdminFilters, { useAdminFilter } from "./AdminFilters";
import { useEffect, useState } from "react";
import API from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const filter = useAdminFilter(customers, {}, c => [c.name, c.mobile]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/api/customers/admin/all"
      );

      setCustomers(response.data);
    } catch (error) {
      console.error(
        "Customers Fetch Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Unable to load customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <p className="text-sm text-black/50">
          Loading customers...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <p className="text-sm text-red-500">
          {error}
        </p>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.25em] uppercase text-black/40 mb-2">
          Admin
        </p>

        <h1 className="text-3xl font-medium tracking-tight">
          Customers
        </h1>

        <p className="text-sm text-black/50 mt-2">
          View your registered customers, carts and orders.
        </p>
      </div>

      {/* CUSTOMER COUNT */}
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-black/40">
          Total Customers
        </p>

        <p className="text-2xl mt-1">
          {customers.length}
        </p>
      </div>

      {/* CUSTOMER TABLE */}
      <AdminFilters filter={filter} hint="Customer name or mobile"/>
      <div className="border border-black/10 bg-white overflow-x-auto">
        {/* TABLE HEADER */}
        <div className="min-w-[620px] grid grid-cols-[1.5fr_1fr_0.7fr_0.8fr] border-b border-black/10 px-6 py-4 text-[10px] uppercase tracking-[0.18em] text-black/40">
          <div>Customer</div>
          <div>Mobile</div>
          <div>Cart</div>
          <div>Ordered</div>
        </div>

        {/* CUSTOMERS */}
        {filter.count === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-black/40">
              No customers found.
            </p>
          </div>
        ) : (
          filter.rows.map((customer) => (
            <div
              key={customer.id}
              className="min-w-[620px] grid grid-cols-[1.5fr_1fr_0.7fr_0.8fr] items-center px-6 py-5 border-b border-black/5 last:border-b-0 hover:bg-black/[0.02] transition"
            >
              {/* NAME */}
              <div>
                <p className="text-sm font-medium uppercase tracking-wide">
                  <Link className="underline underline-offset-4" title="See orders" to={"/admin/orders?q="+customer.id}>{customer.name || "View orders"}</Link>
                </p>
              </div>

              {/* MOBILE */}
              <div>
                <p className="text-sm text-black/60">
                  {String(customer.mobile || "").replace(
                    /^91/,
                    ""
                  )}
                </p>
              </div>

              {/* CART */}
              <div>
                <span className="inline-flex items-center gap-1.5 text-sm">
                  <span className="font-medium">
                    {customer.cartCount}
                  </span>

                  <span className="text-[10px] uppercase tracking-wider text-black/40">
                    Cart
                  </span>
                </span>
              </div>

              {/* ORDERED */}
              <div>
                <span className="inline-flex items-center gap-1.5 text-sm">
                  <span className="font-medium">
                    {customer.orderCount}
                  </span>

                  <span className="text-[10px] uppercase tracking-wider text-black/40">
                    Ordered
                  </span>
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Customers;