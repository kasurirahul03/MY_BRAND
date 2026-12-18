import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    // USER
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // CUSTOMER CONTACT
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    // DELIVERY ADDRESS
    shippingAddress: {
      firstName: {
        type: String,
        required: true,
        trim: true,
      },

      lastName: {
        type: String,
        required: true,
        trim: true,
      },

      address: {
        type: String,
        required: true,
        trim: true,
      },

      apartment: {
        type: String,
        default: "",
        trim: true,
      },

      city: {
        type: String,
        required: true,
        trim: true,
      },

      state: {
        type: String,
        required: true,
        trim: true,
      },

      pinCode: {
        type: String,
        required: true,
        trim: true,
      },
    },

    // ORDER ITEMS
    items: [
      {
        // AELITE item reviews v2
        reviewText: { type: String, trim: true, maxlength: 800 },
        rating: { type: Number, min: 1, max: 5, validate: Number.isInteger },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },

        name: {
          type: String,
          required: true,
        },

        image: {
          type: String,
          default: "",
        },

        listPrice: { type: Number, min: 0 },
        price: {
          type: Number,
          required: true,
          min: 0,
        },

        size: {
          type: String,
          required: true,
        },

        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],

    // PRICE
    couponCode:{type:String,index:true},
    discount:Number,
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    shippingCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // PAYMENT
    paymentMethod: {
      type: String,
      enum: ["razorpay", "cod"],
      default: "razorpay",
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "paid",
        "failed",
        "refunded",
        "cancelled",
      ],
      default: "pending",
    },

    paymentReview: { type: Boolean, default: false },
    directPurchase: Boolean,
    checkoutSizes: [String],
    checkoutHash: String,
    // RAZORPAY DETAILS
    razorpayOrderId: {
      type: String,
      default: "",
    },

    razorpayPaymentId: {
      type: String,
      default: "",
    },

    razorpaySignature: {
      type: String,
      default: "",
    },

    courier: String,
    trackingNumber: String,
    refundCheckedAt: { type: Date, select: false },
    adminHistory: {
      type: [{ action: String, operator: mongoose.Schema.Types.ObjectId, at: Date, note: String }],
      default: [], select: false,
    },
    // ORDER STATUS
    orderStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;