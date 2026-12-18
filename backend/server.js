import tailoring from "./routes/tailoring.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import { webhook } from "./routes/livePayments.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import connectDB from "./config/db.js";

dotenv.config({ override: true });

const app = express();

app.use(cors());
app.post("/api/razorpay/webhook", express.raw({ type: "application/json" }), webhook);
app.use(express.json());


// ======================================================
// CONNECT DATABASE BEFORE API REQUESTS
// ======================================================

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);

    return res.status(500).json({
      message: "Database connection failed",
    });
  }
});


// ======================================================
// ROUTES
// ======================================================

app.get("/", (req, res) => {
  res.json({
    message: "AELITE API is running",
  });
});

app.use("/api/tailoring",tailoring);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/customers", customerRoutes);


// ======================================================
// LOCAL SERVER ONLY
// ======================================================

if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 4000;

  app.listen(PORT, () => {
    console.log(
      `Server running on http://localhost:${PORT}`
    );
  });
}

  //  console.log("AUTHKEY ENDS WITH:", process.env.MSG91_AUTH_KEY?.slice(-4));

// ======================================================
// VERCEL
// ======================================================

export default app;