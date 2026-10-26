import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    // Product category
    // Examples:
    // T-Shirts, Shirts, Pants, Belts, Chains, Wallets, Bracelets
    category: {
      type: String,
      required: true,
      trim: true,
    },

    // Product type
    // Used to separate Clothing, Accessories and Footwear
    productType: {
      type: String,
      enum: ["clothing", "accessory", "footwear"],
      default: "clothing",
    },

    // Gender
    gender: {
      type: String,
      enum: ["men", "unisex"],
      default: "men",
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    oldPrice: {
      type: Number,
      default: null,
    },

    images: [
      {
        type: String,
      },
    ],

    sizes: [
      {
        type: String,
      },
    ],

    colors: [
      {
        type: String,
      },
    ],

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    badge: {
      type: String,
      default: "",
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

export default Product;