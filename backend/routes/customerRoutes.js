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

      const [carts, counts] = await Promise.all([
        Cart.aggregate([{ $group: { _id: "$user", total: { $sum: { $sum: "$items.quantity" } } } }]),
        Order.aggregate([{ $group: { _id: "$user", total: { $sum: 1 } } }])
      ]);
      const byUser = rows => new Map(rows.map(row => [String(row._id), row.total]));
      const cartTotals = byUser(carts);
      const orderTotals = byUser(counts);
      const customerData = customers.map(({ _id, name, mobile }) => ({
        id: _id, name, mobile, cartCount: cartTotals.get(String(_id)) || 0,
        orderCount: orderTotals.get(String(_id)) || 0
      }));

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