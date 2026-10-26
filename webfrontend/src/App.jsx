import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Account from "./pages/Account";
import MyOrders from "./pages/Myorders";

import Men from "./pages/Men";
import About from "./pages/About";
import Footwear from "./pages/Footwear";
import Accessories from "./pages/Accessories";
import Contact from "./smallpages/Contact";


import ReturnExchange from "./pages/ReturnExchange";
import OurStory from "./pages/OurStory";
import Privacy from "./pages/Privacy";
import Terms from './pages/Terms';
import FAQ from './smallpages/FAQ';
import Shipping from "./smallpages/Shipping";

import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/Dashboard";
import AdminProducts from "./admin/Products";
import AddProduct from "./admin/AddProduct";
import EditProduct from "./admin/EditProduct";
import Orders from "./admin/Orders";

import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>

          <div className="min-h-screen bg-[#f8f7f4]">

            <Navbar />

            <Routes>

              {/* ========================= */}
              {/* PUBLIC ROUTES              */}
              {/* ========================= */}

              <Route
                path="/"
                element={<Home />}
              />

              <Route
                path="/shop"
                element={<Shop />}
              />

              <Route
                path="/product/:id"
                element={<ProductDetails />}
              />

              <Route
                path="/cart"
                element={<Cart />}
              />

              <Route
                path="/login"
                element={<Login />}
              />

              <Route
                path="/register"
                element={<Register />}
              />

              <Route
                path="/men"
                element={<Men />}
              />

              <Route
                path="/about"
                element={<About />}
              />

              <Route
                path="/footwear"
                element={<Footwear />}
              />

              <Route
                path="/accessories"
                element={<Accessories />}
              />
              <Route
                path="/returns"
                element={<ReturnExchange />}
              />
              <Route
                path="/story"
                element={<OurStory />}
              />
              <Route
                path="/privacy"
                element={<Privacy />}
              />
              <Route
                path="/terms"
                element={<Terms />}
              />
              <Route
                path="/faq"
                element={<FAQ />}
              />
              <Route
                path="/shipping"
                element={<Shipping />}
              />
              <Route
                path="/contact"
                element={<Contact />}
              />

              {/* ========================= */}
              {/* CUSTOMER PROTECTED ROUTES */}
              {/* ========================= */}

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

              {/* ========================= */}
              {/* ADMIN ROUTES              */}
              {/* ========================= */}

              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >

                {/* /admin */}
                <Route
                  index
                  element={<AdminDashboard />}
                />

                {/* /admin/products */}
                <Route
                  path="products"
                  element={<AdminProducts />}
                />

                {/* /admin/products/add */}
                <Route
                  path="products/add"
                  element={<AddProduct />}
                />

                {/* /admin/products/edit/:id */}
                <Route
                  path="products/edit/:id"
                  element={<EditProduct />}
                />

                {/* /admin/orders */}
                <Route
                  path="orders"
                  element={<Orders />}
                />

              </Route>

            </Routes>

          </div>

        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;