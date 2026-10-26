import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Plus,
  ArrowLeft,
  LogOut,
} from "lucide-react";

import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      name: "Add Product",
      path: "/admin/products/add",
      icon: Plus,
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f3ef] text-[#111111] flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 min-h-screen bg-[#111111] text-white flex-col">

        {/* Logo */}
        <div className="px-8 py-8 border-b border-white/10">
          <Link
            to="/"
            className="text-xl tracking-[0.3em] font-medium"
          >
            REIGN
          </Link>

          <p className="text-[9px] tracking-[0.25em] uppercase text-white/40 mt-3">
            Administration
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-8">

          <p className="px-4 mb-4 text-[9px] tracking-[0.25em] uppercase text-white/30">
            Manage
          </p>

          <div className="space-y-1">

            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex items-center gap-4 px-4 py-3.5 text-[10px] tracking-[0.15em] uppercase text-white/60 hover:text-white hover:bg-white/5 transition"
                >
                  <Icon
                    size={16}
                    strokeWidth={1.5}
                  />

                  <span>{item.name}</span>
                </Link>
              );
            })}

          </div>

        </nav>

        {/* Bottom */}
        <div className="border-t border-white/10 p-5">

          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-3 text-[10px] tracking-[0.15em] uppercase text-white/50 hover:text-white transition"
          >
            <ArrowLeft
              size={15}
              strokeWidth={1.5}
            />

            Back to Store
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 text-[10px] tracking-[0.15em] uppercase text-white/50 hover:text-white transition"
          >
            <LogOut
              size={15}
              strokeWidth={1.5}
            />

            Logout
          </button>

        </div>

      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">

        {/* Top Header */}
        <header className="h-20 bg-[#f8f7f4] border-b border-black/10 flex items-center justify-between px-6 md:px-10">

          <div>
            <p className="text-[9px] tracking-[0.25em] uppercase text-black/40">
              REIGN
            </p>

            <h1 className="text-lg font-light mt-1">
              Admin Panel
            </h1>
          </div>

          <div className="text-right">

            <p className="text-sm">
              {user?.name}
            </p>

            <p className="text-[9px] tracking-[0.15em] uppercase text-black/40 mt-1">
              Administrator
            </p>

          </div>

        </header>

        {/* Page Content */}
        <main className="p-6 md:p-10">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;