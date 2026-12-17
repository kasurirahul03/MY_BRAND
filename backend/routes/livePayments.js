import express from "express";
import axios from "axios";
import mongoose from "mongoose";
import { createHash } from "node:crypto";
import connectDB from "../config/db.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";
import { signed, captured, quote, quantities, subtractPurchased } from "./paymentChecks.mjs";

const router = express.Router();
const hash = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const invalid = (res, message) => res.status(409).json({ message });
const unavailable = res => res.status(503).json({ message: "Payment service unavailable. If debited, do not pay again. Contact AELITE." });

function gateway() {
  const { RAZORPAY_KEY_ID: username, RAZORPAY_KEY_SECRET: password,
    RAZORPAY_WEBHOOK_SECRET: webhookKey } = process.env;
  if (!username?.startsWith("rzp_live_") || !password || !webhookKey || webhookKey === password)
    throw new Error("Missing live payment configuration");
  return axios.create({ baseURL: "https://api.razorpay.com/v1/", auth: { username, password },
    timeout: 8000, maxRedirects: 0 });
}

function contact(body) {
  const clean = key => typeof body[key] === "string" ? body[key].trim() : "";
  const email = clean("email").toLowerCase();
  const phone = clean("phone").replace(/[\s-]/g, "").replace(/^0(?=[6-9]\d{9}$)/, "");
  const shippingAddress = {};
  for (const key of ["firstName","lastName","address","apartment","city","state","pinCode"]) {
    const value = clean(key);
    if ((!value && key !== "apartment") || value.length > 250) return null;
    shippingAddress[key] = value;
  }
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254 ||
      !/^(?:\+?91)?[6-9]\d{9}$/.test(phone) || !/^[1-9]\d{5}$/.test(shippingAddress.pinCode)) return null;
  return { email, phone, shippingAddress };
}

function summary(order) {
  return { orderId: order.id, paid: order.paymentStatus === "paid", review: order.paymentReview };
}

router.get("/delivery", async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const previous = await Order.findOne({ user: req.user.userId, paymentStatus: "paid",
      paymentReview: { $ne: true }, orderStatus: { $ne: "cancelled" } })
      .sort({ createdAt: -1 }).select("email phone shippingAddress").lean();
    const address = previous && contact({ ...previous.shippingAddress, email: previous.email, phone: previous.phone });
    return res.json(address || null);
  } catch { return res.sendStatus(503); }
});

router.post("/", async (req, res) => {
  const cod = req.body?.paymentMethod === "cod";
  if (!cod && req.body?.paymentMethod !== undefined && req.body.paymentMethod !== "razorpay")
    return invalid(res, "Choose a payment method.");
  let stage = "configuration";
  try {
    const api = cod ? null : gateway();
    stage = "database";
    const details = contact(req.body || {});
    if (!details) return invalid(res, "Check your contact details and Indian delivery address.");
    const user = req.user.userId;
    const directPurchase = req.body.purchaseId !== undefined;
    let cart, lines;
    if (directPurchase) {
      const line = req.body.items?.[0];
      if (typeof req.body.purchaseId !== "string" || !/^[a-f0-9-]{36}$/.test(req.body.purchaseId) ||
          !Array.isArray(req.body.items) || req.body.items.length !== 1 ||
          typeof line?.product !== "string" || !/^[a-f0-9]{24}$/.test(line.product) ||
          typeof line.size !== "string" || line.size.length > 80 ||
          !Number.isSafeInteger(line.quantity) || line.quantity < 1)
        return invalid(res, "Check the selected item.");
      lines = [{ product: line.product, quantity: line.quantity, size: line.size }];
    } else {
      cart = await Cart.findOne({ user }).lean();
      if (!cart?.items.length || !cart.updatedAt) return invalid(res, "Refresh your bag.");
      lines = cart.items.map(i => ({ product: String(i.product), quantity: i.quantity, size: i.size || "" }));
      if (hash(lines) !== hash(req.body.items)) return invalid(res, "Your bag changed. Refresh before paying.");
    }
    const _id = hash(directPurchase ? [user, "direct", req.body.purchaseId] : [user, cart._id, cart.updatedAt, lines]).slice(0, 24);
    let order = await Order.findById(_id);
    if (order && (order.paymentMethod === "cod") !== cod)
      return invalid(res, "A checkout already exists with another payment method. Check My Orders before starting again.");
    if (order?.paymentMethod === "cod") {
      if (order.orderStatus === "cancelled") return invalid(res, "This order was cancelled. Start a new checkout.");
      return res.json({ orderId: order.id, cod: true, total: order.totalAmount });
    }
    if (order?.paymentStatus === "paid") return res.json(summary(order));
    const products = await Product.find({ _id: { $in: lines.map(i => i.product) } }).lean();
    const amount = quote(lines, products);
    if (!amount || amount !== Math.round(req.body.totalAmount * 100))
      return invalid(res, "Price, size or availability changed. Review your bag.");
    const items = lines.map(line => {
      const p = products.find(row => String(row._id) === line.product);
      return { ...line, name: p.name, image: p.images?.[0] || "", price: p.price, size: line.size || "One size" };
    });
    // A single cart revision reuses the same payable Razorpay order across retries.
    const checkoutHash = hash([details, amount, items]);
    if (!order) {
      const candidate = new Order({ _id, user, directPurchase,
        paymentMethod: cod ? "cod" : "razorpay", paymentStatus: "pending",
        orderStatus: cod ? "confirmed" : "pending", ...details, items: items.map(item=>{
          const p=products.find(row=>String(row._id)===String(item.product));
          return {...item,listPrice:Math.max(item.price,Number(p?.oldPrice)||0)};
        }), checkoutHash, checkoutSizes: lines.map(i => i.size),
        subtotal: amount / 100, totalAmount: amount / 100, shippingCost: 0 });
      await candidate.validate();
      // Fail before exposing Checkout on MongoDB deployments without transactions.
      await mongoose.connection.transaction(async session => {
        const bag = directPurchase ? null : await Cart.findOne({ _id: cart._id, user, updatedAt: cart.updatedAt }).session(session).orFail();
        if (cod) {
          for (const [id, count] of quantities(items)) {
            const original = products.find(p => String(p._id) === id);
            const changed = await Product.updateOne({
              _id: id, isActive: true, price: original.price, stock: { $gte: count },
              ...(original.sizes?.length ? { sizes: original.sizes } : {}),
            }, { $inc: { stock: -count } }, { session });
            if (changed.modifiedCount !== 1) throw new Error("Product changed");
          }
          if (bag) {
            bag.items = [];
            await bag.save({ session });
          }
        }
        await candidate.save({ session });
      });
      order = candidate;
      if (cod) return res.status(201).json({ orderId: order.id, cod: true, total: order.totalAmount });
    }
    if (order.paymentStatus === "paid") return res.json(summary(order));
    if (order.checkoutHash !== checkoutHash || order.orderStatus !== "pending")
      return invalid(res, "Checkout changed. Check previous payments before editing your bag to start again.");
    if (!order.razorpayOrderId) {
      stage = "razorpay";
      const { data } = await api.post("orders", { amount, currency: "INR", receipt: order.id });
      if (!/^order_[a-zA-Z0-9]+$/.test(data.id) || data.amount !== amount || data.currency !== "INR")
        return unavailable(res);
      stage = "database";
      order = await Order.findOneAndUpdate({ _id, razorpayOrderId: "" },
        { $set: { razorpayOrderId: data.id } }, { new: true }) || await Order.findById(_id);
    }
    return res.json({ key: process.env.RAZORPAY_KEY_ID, amount, order_id: order.razorpayOrderId, orderId: order.id });
  } catch (e) {
    if (cod) {
      console.error("COD checkout", e.name, e.code);
      if (e.message === "Product changed" || e.name === "DocumentNotFoundError")
        return invalid(res, "Your items changed. Refresh and check availability.");
      return res.status(503).json({ message: "Could not confirm this COD order. Check My Orders before retrying." });
    }
    const status = e.response?.status;
    console.error("Checkout creation", stage, e.name, e.code, status);
    if (process.env.NODE_ENV !== "production") {
      const reason = stage === "configuration" ? "Check live key ID, key secret and separate webhook secret in backend/.env. Restart the backend."
        : stage === "razorpay" ? (status === 401 ? "Razorpay rejected the live key pair." : "Razorpay order request failed. Check account activation and connectivity.")
        : e.code === 20 ? "MongoDB requires a replica set or Atlas for checkout."
        : "Database or order validation failed. Check the backend terminal.";
      return res.status(503).json({ message: reason });
    }
    return unavailable(res);
  }
});

// Both the signed webhook and the signed browser callback use the same transaction.
async function settle(order, payment) {
  if (order.paymentStatus === "paid") return order;
  const { data } = await gateway().get("payments/" + payment);
  const expected = { gatewayId: order.razorpayOrderId, amount: Math.round(order.totalAmount * 100) };
  if (!captured(expected, payment, data)) return null;
  return mongoose.connection.transaction(async session => {
    const current = await Order.findById(order._id).session(session).orFail();
    if (current.paymentStatus === "paid") return current;
    if (current.paymentStatus === "refunded") throw new Error("Refunded");
    const totals = quantities(current.items);
    const products = await Product.find({ _id: { $in: [...totals.keys()] } }).session(session);
    const available = products.length === totals.size && products.every(p => p.isActive && p.stock >= totals.get(p.id));
    current.paymentStatus = "paid";
    current.razorpayPaymentId = payment;
    current.paymentReview = !available || current.orderStatus !== "pending";
    if (!current.paymentReview) {
      for (const p of products) {
        const n = totals.get(p.id);
        const result = await Product.updateOne({ _id: p._id, stock: { $gte: n } },
          { $inc: { stock: -n } }, { session });
        if (result.modifiedCount !== 1) throw new Error("Stock conflict");
      }
      current.orderStatus = "confirmed";
      const cart = !current.directPurchase && await Cart.findOne({ user: current.user }).session(session);
      if (cart) {
        const purchased = current.items.map((i, index) => ({ product: i.product, size: current.checkoutSizes[index], quantity: i.quantity }));
        cart.items = subtractPurchased(cart.toObject().items, purchased);
        await cart.save({ session });
      }
    }
    await current.save({ session });
    return current;
  });
}

router.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id: id, razorpay_payment_id: payment, razorpay_signature: sig } = req.body || {};
    if (typeof id !== "string" || !/^order_[a-zA-Z0-9]+$/.test(id) ||
        typeof payment !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(payment)) return res.sendStatus(400);
    const order = await Order.findOne({ user: req.user.userId, razorpayOrderId: id, checkoutHash: { $exists: true } });
    if (!order || !signed(order.razorpayOrderId + "|" + payment, sig, process.env.RAZORPAY_KEY_SECRET))
      return res.sendStatus(403);
    const result = await settle(order, payment);
    return result ? res.json(summary(result)) : res.status(202).json(summary(order));
  } catch { return unavailable(res); }
});

export async function webhook(req, res) {
  try {
    if (!Buffer.isBuffer(req.body) ||
        !signed(req.body, req.get("x-razorpay-signature"), process.env.RAZORPAY_WEBHOOK_SECRET))
      return res.sendStatus(401);
    const event = JSON.parse(req.body.toString("utf8"));
    if (!["payment.captured","order.paid","payment.failed"].includes(event.event)) return res.sendStatus(204);
    const p = event.payload?.payment?.entity;
    if (!p?.order_id || !/^pay_[a-zA-Z0-9]+$/.test(p.id)) return res.sendStatus(204);
    await connectDB();
    const order = await Order.findOne({ razorpayOrderId: p.order_id, checkoutHash: { $exists: true } });
    if (!order) return res.sendStatus(204);
    if (event.event === "payment.failed") {
      await Order.updateOne({ _id: order._id, paymentStatus: "pending" }, { $set: { paymentStatus: "failed" } });
    } else {
      const result = await settle(order, p.id);
      if (!result) return res.sendStatus(503);
      if (result.paymentReview) console.error("Paid order requires review", result.id);
    }
    return res.sendStatus(204);
  } catch { return res.sendStatus(503); }
}

export default router;
