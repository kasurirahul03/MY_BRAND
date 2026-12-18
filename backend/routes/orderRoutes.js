// AELITE order tracking v1
import User from "../models/User.js";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { quantities } from "./paymentChecks.mjs";
import livePayments from "./livePayments.js";
import express from "express";
import Order from "../models/Order.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();
router.get("/admin/:id/shipping", authMiddleware, adminMiddleware, async (req, res) => {
  res.set("Cache-Control", "private, no-store");
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.sendStatus(400);
  try {
    const order = await Order.findOne({
      _id: req.params.id, orderStatus: "confirmed", paymentReview: { $ne: true },
      $or: [{ paymentStatus: "paid" }, { paymentMethod: "cod", paymentStatus: "pending" }]
    }).select("shippingAddress email phone items.name items.size items.quantity paymentStatus paymentMethod orderStatus totalAmount createdAt").lean();
    if (!order) return res.status(409).json({ message: "Order unavailable for shipping. Refresh orders to check its status." });
    return res.json(order);
  } catch {
    return res.status(500).json({ message: "Unable to load delivery details." });
  }
});

router.get("/admin/summary", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [groups, recent, stock, inventory, customers] = await Promise.all([
      Order.aggregate([{ $group: {
        _id: { method: "$paymentMethod", payment: "$paymentStatus", status: "$orderStatus", review: "$paymentReview", checked: { $ne: [{ $ifNull: ["$refundCheckedAt", null] }, null] } },
        count: { $sum: 1 }, amount: { $sum: "$totalAmount" }
      } }]),
      Order.find({}).sort({ createdAt: -1 }).limit(6)
        .select("createdAt paymentMethod paymentStatus paymentReview orderStatus totalAmount shippingAddress.firstName").lean(),
      Product.find({ isActive: true, stock: { $lte: 5 } }).sort({ stock: 1, name: 1 })
        .select("name stock").limit(6).lean(),
      Product.aggregate([{ $group: { _id: null, total: { $sum: 1 },
        active: { $sum: { $cond: ["$isActive", 1, 0] } },
        low: { $sum: { $cond: [{ $and: ["$isActive", { $lte: ["$stock", 5] }] }, 1, 0] } }
      } }]),
      User.countDocuments({ role: "customer" })
    ]);
    const totals = { collected: 0, cash: 0, due: 0, outstanding: 0, orders: 0, review: 0, refunds: 0, ready: 0 };
    for (const { _id: g, count, amount } of groups) {
      totals.orders += count;
      if (g.review) totals.review += count;
      if (g.payment === "paid") {
        if (g.status === "cancelled" && g.method === "razorpay" && !g.checked) totals.refunds += count;
        totals.collected += amount;
        if (g.method === "cod") totals.cash += amount;
      }
      if (g.method === "cod" && g.payment === "pending" && g.status !== "cancelled") {
        totals.due += amount;
        totals.outstanding += count;
      }
      if (!g.review && g.status === "confirmed" && (g.payment === "paid" || g.method === "cod")) totals.ready += count;
    }
    res.set("Cache-Control", "no-store");
    res.json({ totals, recent, stock, inventory: inventory[0] || { total: 0, active: 0, low: 0 }, customers });
  } catch {
    res.status(500).json({ message: "Unable to load the store summary." });
  }
});

router.use("/live", authMiddleware, livePayments);
router.post("/", authMiddleware, (req, res) =>
  res.status(410).json({ message: "Refresh the store to use secure checkout." })
);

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
      .select("+adminHistory").lean()
      .populate("items.product", "name images")
      .sort({ createdAt: -1 });

    res.set("Cache-Control","private, no-store");
    const fields="createdAt shippingAddress email phone paymentMethod paymentStatus paymentReview orderStatus courier trackingNumber items subtotal discount creditPaise couponCode shippingCost totalAmount _id".split(" ");
    res.status(200).json(orders.map(order=>{
      const milestones={};
      for(const h of order.adminHistory||[]){
        if(["reserve","ship","out","deliver","cancel","cancelHold"].includes(h.action)&&h.at) milestones[h.action]=h.at;
      }
      const visible={milestones};
      for(const key of fields)visible[key]=order[key];
      return visible;
    }));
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
      res.set("Cache-Control", "no-store");
      const orders = await Order.find({})
        .populate("user", "name email phone")
        .select("user email phone shippingAddress items couponCode subtotal discount shippingCost totalAmount paymentMethod paymentStatus orderStatus razorpayOrderId razorpayPaymentId paymentReview createdAt courier trackingNumber adminHistory refundCheckedAt")
        .sort({ createdAt: -1 }).lean();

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
router.patch("/:id/status", authMiddleware, adminMiddleware, async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.sendStatus(400);
  const body = req.body || {};
  const text = (field, max) => typeof body[field] === "string" && body[field].length <= max ? body[field].trim() : "";
  const action = body.action;
  const note = text("note", 400);
  const courier = text("courier", 70);
  const tracking = text("tracking", 90);
  try {
    const saved = await mongoose.connection.transaction(async session => {
      const o = await Order.findById(req.params.id).select("+adminHistory +refundCheckedAt").session(session);
      if (!o || o.orderStatus !== body.expectedStatus || (o.adminHistory?.length || 0) !== body.revision) return null;
      const cod = o.paymentMethod === "cod";
      const paid = o.paymentStatus === "paid";
      const open = ["confirmed","shipped"].includes(o.orderStatus) && !o.paymentReview &&
        (cod ? o.paymentStatus === "pending" : paid);
      const record = { action, operator: req.user.userId, at: new Date() };
      if (action === "note" && note) {
        record.note = note;
      } else if (action === "ship" && open && o.orderStatus === "confirmed" && courier && tracking) {
        o.courier = courier;
        o.trackingNumber = tracking;
        o.orderStatus = "shipped";
        record.note = courier + " · " + tracking;
      } else if (action === "tracking" && open && o.orderStatus === "shipped" && courier && tracking) {
        o.courier = courier;
        o.trackingNumber = tracking;
        record.note = courier + " · " + tracking;
      } else if (action === "out" && open && o.orderStatus==="shipped" && o.trackingNumber && !o.adminHistory.some(h=>h.action==="out")) {
        record.note="Out for delivery";
      } else if (action === "deliver" && open && o.orderStatus === "shipped") {
        if (cod && body.cashCollected !== true) return null;
        if (cod) { o.paymentStatus = "paid"; record.note = "Cash collected"; }
        o.orderStatus = "delivered";
      } else if (action === "cancel" && open && note) {
        if (o.orderStatus === "shipped" && body.returned !== true) return null;
        for (const [id, count] of quantities(o.items)) {
          const r = await Product.updateOne({ _id: id }, { $inc: { stock: count } }, { session });
          if (r.modifiedCount !== 1) throw new Error("Product missing");
        }
        if (cod) o.paymentStatus = "cancelled";
        o.orderStatus = "cancelled";
        record.note = note;
      } else if (action === "reserve" && !cod && paid && o.paymentReview && o.orderStatus === "pending") {
        // The capture handler reserved no inventory for a held payment.
        for (const [id, count] of quantities(o.items)) {
          const r = await Product.updateOne({ _id: id, isActive: true, stock: { $gte: count } },
            { $inc: { stock: -count } }, { session });
          if (r.modifiedCount !== 1) throw new Error("Stock unavailable");
        }
        o.paymentReview = false;
        o.orderStatus = "confirmed";
      } else if (action === "cancelHold" && !cod && paid && o.paymentReview && o.orderStatus === "pending" && note) {
        // No inventory was taken for this held order.
        o.paymentReview = false;
        o.orderStatus = "cancelled";
        record.note = note;
      } else if (action === "refundCheck" && !cod && paid && o.orderStatus === "cancelled" && !o.refundCheckedAt && note) {
        o.refundCheckedAt = new Date();
        record.note = note;
      } else return null;
      o.adminHistory.push(record);
      await o.save({ session });
      return o;
    });
    if (!saved) return res.status(409).json({ message: "Order changed or action unavailable. Refresh before trying again." });
    const { orderStatus, paymentStatus, paymentReview, trackingNumber, courier: savedCourier, adminHistory, refundCheckedAt } = saved;
    res.json({ order: { orderStatus, paymentStatus, paymentReview, trackingNumber, courier: savedCourier, adminHistory, refundCheckedAt } });
  } catch (e) {
    res.status(409).json({ message: e.message === "Stock unavailable" ? "Restock all items before releasing this order." : "Could not save. Refresh the order and check inventory." });
  }
});

// AELITE item reviews v2
router.patch("/:id/items/:itemId/rating", authMiddleware, async (req,res)=>{
  const {id,itemId}=req.params;
  const {stars,review}=req.body||{};
  if(review!==undefined&&(typeof review!=="string"||review.length>800))
    return res.status(400).json({message:"Use up to 800 characters."});
  const changes={"items.$.rating":stars};
  if(review!==undefined)changes["items.$.reviewText"]=review.trim();
  if(![id,itemId].every(v=>/^[a-f0-9]{24}$/i.test(v))||!Number.isInteger(stars)||stars<1||stars>5)
    return res.status(400).json({message:"Select one to five stars."});
  if(!req.user?.userId)return res.sendStatus(401);
  try{
    const result=await Order.updateOne(
      {_id:id,user:req.user.userId,orderStatus:"delivered","items._id":itemId},
      {$set:changes},
      {runValidators:true}
    );
    if(!result.matchedCount)return res.status(404).json({message:"Delivered item unavailable."});
    return res.json({stars,review:review?.trim()});
  }catch{
    return res.status(500).json({message:"Unable to save rating."});
  }
});
export default router;
