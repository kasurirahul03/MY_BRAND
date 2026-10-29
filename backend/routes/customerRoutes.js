import express from "express";
import User from "../models/User.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

/*
========================================
GET ALL CUSTOMERS FOR ADMIN
========================================
GET /api/customers/admin/all
*/

router.get(
  "/admin/all",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      // Get only customers, not admins
      const customers = await User.find({
        role: "customer",
      })
        .select("name mobile createdAt")
        .sort({ createdAt: -1 })
        .lean();

      const customerData = await Promise.all(
        customers.map(async (customer) => {
          // Find customer's cart
          const cart = await Cart.findOne({
            user: customer._id,
          }).lean();

          // Calculate total quantity in cart
          const cartCount =
            cart?.items?.reduce(
              (total, item) =>
                total + Number(item.quantity || 0),
              0
            ) || 0;

          // Count customer's orders
          const orderCount = await Order.countDocuments({
            user: customer._id,
          });

          return {
            id: customer._id,
            name: customer.name,
            mobile: customer.mobile,
            cartCount,
            orderCount,
          };
        })
      );

      res.status(200).json(customerData);
    } catch (error) {
      console.error(
        "Get Admin Customers Error:",
        error
      );

      res.status(500).json({
        message: "Failed to fetch customers",
      });
    }
  }
);

export default router;