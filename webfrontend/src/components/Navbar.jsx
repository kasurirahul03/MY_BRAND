import { useEffect, useState } from "react";
import { Search, UserRound, Heart, ShoppingBag, Menu } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import logo from "../assets/logo.png";

function Navbar() {
  const { cartCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);

  // Only the home page has the full-screen hero
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [location.pathname]);

  // Transparent (white text) only on home while at the top
  const transparent = isHome && !scrolled;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const iconBtn =
    "w-9 h-9 flex items-center justify-center hover:opacity-50 transition-opacity duration-200";

  return (
    <header
      className={`
        top-0 left-0 w-full z-50 transition-colors duration-300
        ${isHome ? "fixed" : "sticky"}
        ${transparent ? "bg-transparent text-white" : "bg-[#f8f7f4] text-[#111111]"}
      `}
    >
      {/* ================= ANNOUNCEMENT BAR ================= */}
      <div className="bg-[#111111] text-white text-[9px] tracking-[0.22em] text-center py-2 uppercase">
        Free shipping on orders above ₹1999
      </div>

      {/* ================= DESKTOP NAVBAR ================= */}
      <nav
        className={`hidden md:flex items-center min-h-[68px] px-8 border-b transition-colors duration-300 ${
          transparent ? "border-transparent" : "border-black/10"
        }`}
      >
        {/* LOGO */}
        <div className="flex-1 flex items-center">
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="REIGN"
              className={`w-20 h-auto object-contain transition-all duration-300 ${
                transparent ? "brightness-0 invert" : ""
              }`}
            />
          </Link>
        </div>

        {/* NAVIGATION */}
        <div className="flex items-center justify-center gap-8 text-[11px] tracking-[0.16em] uppercase">
          <Link to="/" className="hover:opacity-50 transition-opacity duration-200">Home</Link>
          <Link to="/shop" className="hover:opacity-50 transition-opacity duration-200">Shop</Link>
          <Link to="/men" className="hover:opacity-50 transition-opacity duration-200">Men</Link>
          <Link to="/accessories" className="hover:opacity-50 transition-opacity duration-200">Accessories</Link>
          <Link to="/footwear" className="hover:opacity-50 transition-opacity duration-200">Footwear</Link>
          <Link to="/about" className="hover:opacity-50 transition-opacity duration-200">About</Link>
        </div>

        {/* ACTIONS */}
        <div className="flex-1 flex items-center justify-end">
          <div className="flex items-center gap-5">

            {/* SEARCH */}
            <button type="button" className={iconBtn} aria-label="Search">
              <Search size={18} strokeWidth={1.4} />
            </button>

            {/* ACCOUNT */}
            {isAuthenticated ? (
              <div className="relative group">
                <button type="button" className={iconBtn} aria-label="Account">
                  <UserRound size={18} strokeWidth={1.4} />
                </button>

                {/* ACCOUNT DROPDOWN (forced dark text so it is readable over the hero) */}
                <div className="absolute right-0 top-full pt-3 hidden group-hover:block z-50 text-[#111111]">
                  <div className="w-52 bg-white border border-black/10 shadow-lg p-5">
                    <p className="text-xs mb-1">Hello, {user?.name}</p>
                    <p className="text-[10px] text-black/40 mb-5">{user?.email}</p>

                    <div className="border-t border-black/10 pt-4 space-y-4">
                      <Link
                        to="/account"
                        className="block text-[10px] tracking-[0.15em] uppercase hover:opacity-50"
                      >
                        My Account
                      </Link>

                      <Link
                        to="/orders"
                        className="block text-[10px] tracking-[0.15em] uppercase hover:opacity-50"
                      >
                        My Orders
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="text-[10px] tracking-[0.15em] uppercase hover:opacity-50"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <Link to="/login" className={iconBtn} aria-label="Login">
                <UserRound size={18} strokeWidth={1.4} />
              </Link>
            )}

            {/* WISHLIST */}
            <button type="button" className={iconBtn} aria-label="Wishlist">
              <Heart size={18} strokeWidth={1.4} />
            </button>

            {/* CART */}
            <Link to="/cart" className={`relative ${iconBtn}`} aria-label="Shopping cart">
              <ShoppingBag size={18} strokeWidth={1.4} />

              {cartCount > 0 && (
                <span
                  className={`absolute top-0 right-0 text-[7px] w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors duration-300 ${
                    transparent ? "bg-white text-black" : "bg-black text-white"
                  }`}
                >
                  {cartCount}
                </span>
              )}
            </Link>

          </div>
        </div>
      </nav>

      {/* ================= MOBILE NAVBAR ================= */}
      <nav
        className={`flex md:hidden items-center justify-between px-5 py-3 border-b transition-colors duration-300 ${
          transparent ? "border-transparent" : "border-black/10"
        }`}
      >
        {/* MENU */}
        <button type="button" aria-label="Open menu" className={iconBtn}>
          <Menu size={20} strokeWidth={1.4} />
        </button>

        {/* LOGO */}
        <Link to="/" className="flex items-center">
          <img
            src={logo}
            alt="REIGN"
            className={`w-20 h-auto object-contain transition-all duration-300 ${
              transparent ? "brightness-0 invert" : ""
            }`}
          />
        </Link>

        {/* CART */}
        <Link to="/cart" className="relative w-9 h-9 flex items-center justify-center" aria-label="Shopping cart">
          <ShoppingBag size={20} strokeWidth={1.4} />

          {cartCount > 0 && (
            <span
              className={`absolute top-0 right-0 text-[7px] w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors duration-300 ${
                transparent ? "bg-white text-black" : "bg-black text-white"
              }`}
            >
              {cartCount}
            </span>
          )}
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
