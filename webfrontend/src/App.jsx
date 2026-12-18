import {Navigate as CustomizeRedirect} from "react-router-dom";
import { WishlistProvider } from "./context/Wishlist";
import WishlistPage from "./pages/WishlistPage";
import AeliteStoreGuide from "./pages/AeliteStoreGuide";
import { lazy, Suspense, useLayoutEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Account = lazy(() => import("./pages/Account"));
const Customize = lazy(()=>import("./pages/Customize"));
const TailorAdmin = lazy(()=>import("./pages/Customize").then(m=>({default:m.TailorAdmin})));
const MyOrders = lazy(() => import("./pages/Myorders"));

const Men = lazy(() => import("./pages/Men"));
const About = lazy(() => import("./pages/About"));
const Footwear = lazy(() => import("./pages/Footwear"));
const Contact = lazy(() => import("./smallpages/Contact"));

const ReturnExchange = lazy(() => import("./pages/ReturnExchange"));
const OurStory = lazy(() => import("./pages/OurStory"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const FAQ = lazy(() => import("./smallpages/FAQ"));
const Shipping = lazy(() => import("./smallpages/Shipping"));

const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./admin/Dashboard"));
const AdminProducts = lazy(() => import("./admin/Products"));
const AddProduct = lazy(() => import("./admin/AddProduct"));
const EditProduct = lazy(() => import("./admin/EditProduct"));
const Orders = lazy(() => import("./admin/Orders"));
const Customers = lazy(() => import("./admin/Customers"));

import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

/* Scrolls to the top every time the route changes */
function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <div className="min-h-screen bg-[#f8f7f4] flex flex-col">
      <ScrollToTop />

      {/* Navbar */}
      {!isAdminPage && <Navbar />}

      {/* Main Content - min-h keeps footer below the fold while pages load */}
      <main className="flex-1 min-h-[80vh]">
        <Suspense fallback={<div role="status" className="p-12 text-center">Loading…</div>}>
        <Routes>
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/fast-delivery" element={<AeliteStoreGuide delivery />} />
          <Route path="/verified-store" element={<AeliteStoreGuide />} />
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetails key={location.pathname} />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/men" element={<Men />} />
          <Route path="/about" element={<About />} />
          <Route path="/footwear" element={<Footwear />} />
          <Route path="/customize" element={<Customize />} />
          <Route path="/accessories" element={<CustomizeRedirect replace to="/customize" />} />
          <Route path="/returns" element={<ReturnExchange />} />
          <Route path="/story" element={<OurStory />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/shipping" element={<Shipping />} />
          <Route path="/contact" element={<Contact />} />

          {/* CUSTOMER PROTECTED ROUTES */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />

          {/* ADMIN ROUTES */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="customize" element={<TailorAdmin />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/add" element={<AddProduct />} />
            <Route path="products/edit/:id" element={<EditProduct />} />
            <Route path="orders" element={<Orders />} />
            <Route path="customers" element={<Customers />} />
          </Route>
        </Routes>
        </Suspense>
      </main>

      {/* Footer */}
      {!isAdminPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider><AppContent /></WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;