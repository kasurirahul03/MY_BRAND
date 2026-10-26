import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

/*
========================================
CREATE ORDER
========================================
POST /api/orders
*/
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      email,
      phone,
      shippingAddress,
      items,
      subtotal,
      shippingCost,
      totalAmount,
    } = req.body;

    // Validate required fields
    if (
      !email ||
      !phone ||
      !shippingAddress ||
      !items ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Required order details are missing",
      });
    }

    // Validate products and stock
    for (const item of items) {
      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({
          message: `Product not found: ${item.name}`,
        });
      }

      if (!product.isActive) {
        return res.status(400).json({
          message: `${product.name} is currently unavailable`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}`,
        });
      }
    }

    // Create order
    const order = await Order.create({
      user: req.user.userId,

      email,
      phone,

      shippingAddress,

      items,

      subtotal,
      shippingCost: shippingCost || 0,
      totalAmount,

      paymentMethod: "razorpay",
      paymentStatus: "pending",
      orderStatus: "pending",
    });

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    console.error("Create Order Error:", error);

    res.status(500).json({
      message: "Failed to create order",
    });
  }
});


/*
========================================
GET MY ORDERS
========================================
GET /api/orders/my
*/
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({
    user: req.user.userId,
    })
      .populate("items.product", "name images")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    console.error("Get My Orders Error:", error);

    res.status(500).json({
      message: "Failed to fetch orders",
    });
  }
});


/*
========================================
GET SINGLE MY ORDER
========================================
GET /api/orders/:id
*/
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({
  _id: req.params.id,
  user: req.user.userId,
    })

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error("Get Order Error:", error);

    res.status(500).json({
      message: "Failed to fetch order",
    });
  }
});


/*
========================================
GET ALL ORDERS FOR ADMIN
========================================
GET /api/orders/admin/all
*/
router.get(
  "/admin/all",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const orders = await Order.find({})
        .populate("user", "name email phone")
        .populate("items.product", "name images")
        .sort({ createdAt: -1 });

      res.status(200).json(orders);
    } catch (error) {
      console.error("Get Admin Orders Error:", error);

      res.status(500).json({
        message: "Failed to fetch admin orders",
      });
    }
  }
);


/*
========================================
UPDATE ORDER STATUS
========================================
PATCH /api/orders/:id/status
*/
router.patch(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { orderStatus } = req.body;

      const allowedStatuses = [
        "pending",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled",
      ];

      if (!allowedStatuses.includes(orderStatus)) {
        return res.status(400).json({
          message: "Invalid order status",
        });
      }

      const order = await Order.findById(req.params.id);

      if (!order) {
        return res.status(404).json({
          message: "Order not found",
        });
      }

      order.orderStatus = orderStatus;

      await order.save();

      res.status(200).json({
        message: "Order status updated successfully",
        order,
      });
    } catch (error) {
      console.error("Update Order Status Error:", error);

      res.status(500).json({
        message: "Failed to update order status",
      });
    }
  }
);


export default router;