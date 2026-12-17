import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import API from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export function CartProvider({ children }) {
  const { isAuthenticated, logout } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);


  /* =====================================================
     FETCH CART FROM MONGODB
  ====================================================== */

  const fetchCart = async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }

    try {
      setLoading(true);

      const response = await API.get("/api/cart");

      const items = response.data?.items || [];

      const formattedItems = items.map((item) => ({
        id: item.product,
        product: item.product,
        name: item.name,
        image: item.image,
        price: item.price,
        oldPrice: item.oldPrice,
        size: item.size || "",
        quantity: item.quantity,
      }));

      setCartItems(formattedItems);
    } catch (error) {
      console.error(
        "Fetch Cart Error:",
        error.response?.data || error.message
      );

      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };


  /* =====================================================
     FETCH CART WHEN USER LOGS IN
  ====================================================== */

  useEffect(() => {
    fetchCart();
  }, [isAuthenticated]);


  /* =====================================================
     ADD TO CART
  ====================================================== */

  const addToCart = async (product) => {
    if (!isAuthenticated) {
      return { success: false, loginRequired: true };
    }

    try {
      const productId = product._id || product.id;

      const response = await API.post("/api/cart", {
        productId,
        size: product.size || "",
        quantity: product.quantity || 1,
      });

      const items = response.data?.cart?.items || [];

      const formattedItems = items.map((item) => ({
        id: item.product,
        product: item.product,
        name: item.name,
        image: item.image,
        price: item.price,
        oldPrice: item.oldPrice,
        size: item.size || "",
        quantity: item.quantity,
      }));

      setCartItems(formattedItems);

      return {
        success: true,
      };
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
        return { success: false, loginRequired: true };
      }
      console.error(
        "Add To Cart Error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Unable to add product to cart."
      );

      return {
        success: false,
      };
    }
  };


  /* =====================================================
     REMOVE FROM CART
  ====================================================== */

  const removeFromCart = async (id, size) => {
    try {
      const response = await API.delete("/api/cart/item", {
        data: {
          productId: id,
          size: size || "",
        },
      });

      const items = response.data?.cart?.items || [];

      const formattedItems = items.map((item) => ({
        id: item.product,
        product: item.product,
        name: item.name,
        image: item.image,
        price: item.price,
        oldPrice: item.oldPrice,
        size: item.size || "",
        quantity: item.quantity,
      }));

      setCartItems(formattedItems);
    } catch (error) {
      console.error(
        "Remove Cart Error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Unable to remove product."
      );
    }
  };


  /* =====================================================
     UPDATE QUANTITY
  ====================================================== */

  const updateQuantity = async (
    id,
    size,
    quantity
  ) => {
    if (quantity < 1) return;

    try {
      const response = await API.put("/api/cart/item", {
        productId: id,
        size: size || "",
        quantity,
      });

      const items = response.data?.cart?.items || [];

      const formattedItems = items.map((item) => ({
        id: item.product,
        product: item.product,
        name: item.name,
        image: item.image,
        price: item.price,
        oldPrice: item.oldPrice,
        size: item.size || "",
        quantity: item.quantity,
      }));

      setCartItems(formattedItems);
    } catch (error) {
      console.error(
        "Update Cart Error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Unable to update quantity."
      );
    }
  };


  /* =====================================================
     CLEAR CART
  ====================================================== */

  const clearCart = async () => {
    try {
      await API.delete("/api/cart/clear");

      setCartItems([]);
    } catch (error) {
      console.error(
        "Clear Cart Error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Unable to clear cart."
      );
    }
  };


  /* =====================================================
     CART COUNT
  ====================================================== */

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );


  /* =====================================================
     CART TOTAL
  ====================================================== */

  const cartTotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.price) * item.quantity,
    0
  );


  /* =====================================================
     PROVIDER
  ====================================================== */

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        loading,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}


export function useCart() {
  return useContext(CartContext);
}