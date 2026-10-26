import { useEffect, useState } from "react";
import {
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react";

import API from "../services/api";

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] =
    useState(true);

  // ========================================
  // FETCH ADMIN PRODUCTS
  // ========================================
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);

      const response = await API.get(
        "/api/products/admin/all"
      );

      setProducts(response.data);
    } catch (error) {
      console.error(
        "Dashboard Products Error:",
        error
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ========================================
  // PRODUCT COUNTS
  // ========================================
  const totalProducts = products.length;

  const activeProducts = products.filter(
    (product) => product.isActive
  ).length;

  const inactiveProducts =
    products.filter(
      (product) => !product.isActive
    ).length;

  // ========================================
  // STATS
  // ========================================
  const stats = [
    {
      title: "Total Sales",
      value: "₹0",
      note: "No sales yet",
      icon: IndianRupee,
    },
    {
      title: "Orders",
      value: "0",
      note: "Total orders",
      icon: ShoppingBag,
    },
    {
      title: "Products",
      value: loadingProducts
        ? "—"
        : totalProducts,
      note: loadingProducts
        ? "Loading products..."
        : `${activeProducts} active products`,
      icon: Package,
    },
    {
      title: "Customers",
      value: "0",
      note: "Registered customers",
      icon: Users,
    },
  ];

  return (
    <div>

      {/* ========================================
          PAGE HEADING
          ======================================== */}
      <div className="mb-10">

        <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-3">
          Overview
        </p>

        <h1 className="text-3xl md:text-4xl font-light tracking-tight">
          Dashboard
        </h1>

        <p className="text-sm text-black/45 mt-3">
          Welcome to your REIGN store administration.
        </p>

      </div>


      {/* ========================================
          STATS
          ======================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-[#f8f7f4] border border-black/10 p-6"
            >

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
                    {stat.title}
                  </p>

                  <h2 className="text-3xl font-light mt-4">
                    {stat.value}
                  </h2>

                </div>

                <div className="w-9 h-9 border border-black/10 flex items-center justify-center">
                  <Icon
                    size={16}
                    strokeWidth={1.5}
                  />
                </div>

              </div>

              <p className="text-[10px] text-black/40 mt-5">
                {stat.note}
              </p>

            </div>
          );
        })}

      </div>


      {/* ========================================
          PRODUCT OVERVIEW
          ======================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-6">

        {/* PRODUCT STATUS */}
        <div className="xl:col-span-2 bg-[#f8f7f4] border border-black/10">

          <div className="flex items-center justify-between px-6 py-5 border-b border-black/10">

            <div>

              <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
                Inventory
              </p>

              <h2 className="text-lg font-light mt-1">
                Product Overview
              </h2>

            </div>

            <a
              href="/admin/products"
              className="text-[9px] tracking-[0.15em] uppercase hover:opacity-50 transition flex items-center gap-2"
            >
              Manage
              <ArrowUpRight size={13} />
            </a>

          </div>


          <div className="grid grid-cols-1 sm:grid-cols-3">

            {/* TOTAL */}
            <div className="px-6 py-8 border-b sm:border-b-0 sm:border-r border-black/10">

              <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
                Total
              </p>

              <h3 className="text-3xl font-light mt-4">
                {loadingProducts
                  ? "—"
                  : totalProducts}
              </h3>

              <p className="text-[10px] text-black/40 mt-3">
                All products
              </p>

            </div>


            {/* ACTIVE */}
            <div className="px-6 py-8 border-b sm:border-b-0 sm:border-r border-black/10">

              <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
                Active
              </p>

              <h3 className="text-3xl font-light mt-4">
                {loadingProducts
                  ? "—"
                  : activeProducts}
              </h3>

              <p className="text-[10px] text-black/40 mt-3">
                Visible in shop
              </p>

            </div>


            {/* INACTIVE */}
            <div className="px-6 py-8">

              <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
                Inactive
              </p>

              <h3 className="text-3xl font-light mt-4">
                {loadingProducts
                  ? "—"
                  : inactiveProducts}
              </h3>

              <p className="text-[10px] text-black/40 mt-3">
                Hidden from shop
              </p>

            </div>

          </div>

        </div>


        {/* ========================================
            QUICK ACTIONS
            ======================================== */}
        <div className="bg-[#111111] text-white p-7">

          <p className="text-[9px] tracking-[0.2em] uppercase text-white/40">
            Quick Actions
          </p>

          <h2 className="text-xl font-light mt-2">
            Manage REIGN
          </h2>


          <div className="mt-8 space-y-3">

            <a
              href="/admin/products/add"
              className="block border border-white/15 px-5 py-4 text-[10px] tracking-[0.15em] uppercase hover:bg-white hover:text-black transition"
            >
              Add New Product
            </a>

            <a
              href="/admin/products"
              className="block border border-white/15 px-5 py-4 text-[10px] tracking-[0.15em] uppercase hover:bg-white hover:text-black transition"
            >
              Manage Products
            </a>

            <a
              href="/admin/orders"
              className="block border border-white/15 px-5 py-4 text-[10px] tracking-[0.15em] uppercase hover:bg-white hover:text-black transition"
            >
              View Orders
            </a>

          </div>

        </div>

      </div>


      {/* ========================================
          RECENT ORDERS
          ======================================== */}
      <div className="mt-6 bg-[#f8f7f4] border border-black/10">

        <div className="flex items-center justify-between px-6 py-5 border-b border-black/10">

          <div>

            <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
              Orders
            </p>

            <h2 className="text-lg font-light mt-1">
              Recent Orders
            </h2>

          </div>

          <a
            href="/admin/orders"
            className="text-[9px] tracking-[0.15em] uppercase hover:opacity-50 transition flex items-center gap-2"
          >
            View All
            <ArrowUpRight size={13} />
          </a>

        </div>


        <div className="px-6 py-16 text-center">

          <ShoppingBag
            size={28}
            strokeWidth={1}
            className="mx-auto text-black/20"
          />

          <p className="text-sm text-black/50 mt-5">
            No orders yet
          </p>

          <p className="text-[10px] text-black/30 mt-2">
            Orders will appear here once customers start purchasing.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;