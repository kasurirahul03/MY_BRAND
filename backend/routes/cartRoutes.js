import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

async function withListPrices(cart) {
  const result = cart.toObject();
  if (!result.items.length) return result;
  try {
    const rows = await Product.find({ _id: { $in: result.items.map(i=>i.product) }, isActive:true })
      .select("price oldPrice").lean();
    const index = new Map(rows.map(p=>[String(p._id),p]));
    for (const item of result.items) {
      const p = index.get(String(item.product));
      if (p && p.price === item.price && p.oldPrice > item.price) item.oldPrice = p.oldPrice;
    }
  } catch { /* A missing comparison price must not interrupt a cart update. */ }
  return result;
}


/*
  GET /api/cart
  Get logged-in user's cart
*/
router.get("/", authMiddleware, async (req, res) => {
  try {
    let cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      cart = await Cart.create({
        user: req.user.userId,
        items: [],
      });
    }

    res.status(200).json(await withListPrices(cart));
  } catch (error) {
    console.error("Get Cart Error:", error);
    res.status(500).json({
      message: "Unable to fetch cart",
    });
  }
});


/*
  POST /api/cart
  Add product to cart
*/
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { productId, size, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be at least 1",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (!product.isActive) {
      return res.status(400).json({
        message: "Product is currently unavailable",
      });
    }

    if (product.stock <= 0) {
      return res.status(400).json({
        message: "Product is out of stock",
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} items available`,
      });
    }

    if (product.sizes?.length > 0 && !size) {
      return res.status(400).json({
        message: "Please select a size",
      });
    }

    let cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      cart = new Cart({
        user: req.user.userId,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === productId &&
        item.size === (size || "")
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > product.stock) {
        return res.status(400).json({
          message: `Only ${product.stock} items available`,
        });
      }

      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        size: size || "",
        quantity,
      });
    }

    await cart.save();

    res.status(200).json({
      message: "Product added to cart",
      cart: await withListPrices(cart),
    });
  } catch (error) {
    console.error("Add Cart Error:", error);

    res.status(500).json({
      message: "Unable to add product to cart",
    });
  }
});


/*
  PUT /api/cart/item
  Update cart item quantity
*/
router.put("/item", authMiddleware, async (req, res) => {
  try {
    const { productId, size, quantity } = req.body;

    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be at least 1",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} items available`,
      });
    }

    const cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.find(
      (item) =>
        item.product.toString() === productId &&
        item.size === (size || "")
    );

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    item.quantity = quantity;

    await cart.save();

    res.status(200).json({
      message: "Cart updated",
      cart: await withListPrices(cart),
    });
  } catch (error) {
    console.error("Update Cart Error:", error);

    res.status(500).json({
      message: "Unable to update cart",
    });
  }
});


/*
  DELETE /api/cart/item
  Remove one product from cart
*/
router.delete("/item", authMiddleware, async (req, res) => {
  try {
    const { productId, size } = req.body;

    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    const cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    cart.items = cart.items.filter(
      (item) =>
        !(
          item.product.toString() === productId &&
          item.size === (size || "")
        )
    );

    await cart.save();

    res.status(200).json({
      message: "Product removed from cart",
      cart: await withListPrices(cart),
    });
  } catch (error) {
    console.error("Remove Cart Item Error:", error);

    res.status(500).json({
      message: "Unable to remove cart item",
    });
  }
});


/*
  DELETE /api/cart/clear
  Clear entire cart
*/
router.delete("/clear", authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      return res.status(200).json({
        message: "Cart already empty",
        cart: {
          items: [],
        },
      });
    }

    cart.items = [];

    await cart.save();

    res.status(200).json({
      message: "Cart cleared",
      cart: await withListPrices(cart),
    });
  } catch (error) {
    console.error("Clear Cart Error:", error);

    res.status(500).json({
      message: "Unable to clear cart",
    });
  }
});


export default router;