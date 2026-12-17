import express from "express";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();


// ======================================================
// GET ALL PRODUCTS FOR ADMIN
// Includes ACTIVE + INACTIVE products
// IMPORTANT: Must be before /:id
// ======================================================

router.get(
  "/admin/all",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const products = await Product.find({})
        .sort({ createdAt: -1 });

      res.status(200).json(products);
    } catch (error) {
      console.error("Get Admin Products Error:", error);

      res.status(500).json({
        message: "Failed to fetch admin products",
      });
    }
  }
);


// ======================================================
// GET ALL ACTIVE PRODUCTS
// Used by customer/shop
// ======================================================

router.get("/", async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
    }).sort({
      createdAt: -1,
    }).lean();

    res.status(200).json(products);
  } catch (error) {
    console.error("Get Products Error:", error);

    res.status(500).json({
      message: "Failed to fetch products",
    });
  }
});


// ======================================================
// GET MEN'S PRODUCTS
// IMPORTANT: Must be before /:id
// ======================================================

router.get("/men", async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,

      productType: "clothing",

      $or: [
        {
          gender: "men",
        },
        {
          gender: {
            $exists: false,
          },
        },
      ],
    }).sort({
      createdAt: -1,
    }).lean();

    res.status(200).json(products);
  } catch (error) {
    console.error("Get Men's Products Error:", error);

    res.status(500).json({
      message: "Failed to fetch men's products",
    });
  }
});


// ======================================================
// GET ACCESSORIES
// IMPORTANT: Must be before /:id
// ======================================================

router.get("/accessories", async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      productType: "accessory",
    }).sort({
      createdAt: -1,
    }).lean();

    res.status(200).json(products);
  } catch (error) {
    console.error("Get Accessories Error:", error);

    res.status(500).json({
      message: "Failed to fetch accessories",
    });
  }
});


// ======================================================
// GET FOOTWEAR
// IMPORTANT: Must be before /:id
// ======================================================

router.get("/footwear", async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      productType: "footwear",
    }).sort({
      createdAt: -1,
    }).lean();

    res.status(200).json(products);
  } catch (error) {
    console.error("Get Footwear Error:", error);

    res.status(500).json({
      message: "Failed to fetch footwear",
    });
  }
});


// ======================================================
// GET RELATED PRODUCTS
// Used on Product Details page
// IMPORTANT: Must be BEFORE /:id
// ======================================================

router.get("/related/:id", async (req, res) => {
  try {
    const currentProduct = await Product.findById(
      req.params.id
    ).select("isActive productType category").lean();

    if (!currentProduct || !currentProduct.isActive) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const relatedProducts = await Product.find({
      isActive: true,

      // Do not show current product
      _id: {
        $ne: currentProduct._id,
      },

      // Same product type
      productType: currentProduct.productType,

      // Same category
      category: currentProduct.category,
    })
      .sort({
        createdAt: -1,
      })
      .limit(12).lean();

    res.status(200).json(relatedProducts);
  } catch (error) {
    console.error(
      "Get Related Products Error:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch related products",
    });
  }
});


// ======================================================
// GET BEST SELLING PRODUCTS
// Used on FeaturedCollection / Home page
// IMPORTANT: Must be BEFORE /:id
// ======================================================

router.get("/bestsellers", async (req, res) => {
  try {
    const bestSellers = await Order.aggregate([
      // Only count successful/non-cancelled orders
      {
        $match: {
          orderStatus: {
            $nin: ["cancelled"],
          },

          paymentStatus: "paid",
        },
      },

      // Separate every item in an order
      {
        $unwind: "$items",
      },

      // Group by product
      {
        $group: {
          _id: "$items.product",

          totalSold: {
            $sum: "$items.quantity",
          },
        },
      },

      // Highest sales first
      {
        $sort: {
          totalSold: -1,
        },
      },

      // We need 3 products for FeaturedCollection
      {
        $limit: 3,
      },
    ]);

    // No sales yet
    if (bestSellers.length === 0) {
      return res.status(200).json([]);
    }

    const productIds = bestSellers.map(
      (item) => item._id
    );

    // Fetch active products
    const products = await Product.find({
      _id: {
        $in: productIds,
      },

      isActive: true,
    });

    // Keep sales ranking order
    const orderedProducts = productIds
      .map((id) =>
        products.find(
          (product) =>
            product._id.toString() ===
            id.toString()
        )
      )
      .filter(Boolean);

    res.status(200).json(orderedProducts);
  } catch (error) {
    console.error(
      "Get Best Sellers Error:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch best sellers",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
});


// ======================================================
// GET SINGLE PRODUCT
// IMPORTANT:
// KEEP THIS AFTER ALL NAMED ROUTES
// ======================================================

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(
      req.params.id
    );

    if (!product || !product.isActive) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json(product);
  } catch (error) {
    console.error("Get Product Error:", error);

    res.status(500).json({
      message: "Failed to fetch product",
    });
  }
});


// ======================================================
// CREATE PRODUCT
// ======================================================

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const {
        name,
        slug,
        description,
        category,
        productType,
        gender,
        price,
        oldPrice,
        images,
        sizes,
        colors,
        stock,
        badge,
        isFeatured,
      } = req.body;

      if (
        !name ||
        !slug ||
        !description ||
        !category ||
        price === undefined
      ) {
        return res.status(400).json({
          message:
            "Required product fields are missing",
        });
      }

      const existingProduct =
        await Product.findOne({
          slug,
        });

      if (existingProduct) {
        return res.status(400).json({
          message:
            "A product with this slug already exists",
        });
      }

      const product = await Product.create({
        name,
        slug,
        description,
        category,

        productType:
          productType || "clothing",

        gender:
          gender || "men",

        price,

        oldPrice,

        images:
          images || [],

        sizes:
          sizes || [],

        colors:
          colors || [],

        stock:
          stock || 0,

        badge:
          badge || "",

        isFeatured:
          isFeatured || false,
      });

      res.status(201).json({
        message:
          "Product created successfully",

        product,
      });
    } catch (error) {
      console.error(
        "Create Product Error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to create product",
      });
    }
  }
);


// ======================================================
// UPDATE PRODUCT
// ======================================================

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const {
        name,
        slug,
        description,
        category,
        productType,
        gender,
        price,
        oldPrice,
        images,
        sizes,
        colors,
        stock,
        badge,
        isFeatured,
      } = req.body;

      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {
        return res.status(404).json({
          message:
            "Product not found",
        });
      }

      // Check duplicate slug
      const existingProduct =
        await Product.findOne({
          slug,
          _id: {
            $ne: req.params.id,
          },
        });

      if (existingProduct) {
        return res.status(400).json({
          message:
            "A product with this slug already exists",
        });
      }

      product.name =
        name;

      product.slug =
        slug;

      product.description =
        description;

      product.category =
        category;

      product.productType =
        productType || "clothing";

      product.gender =
        gender || "men";

      product.price =
        price;

      product.oldPrice =
        oldPrice;

      product.images =
        images || [];

      product.sizes =
        sizes || [];

      product.colors =
        colors || [];

      product.stock =
        stock || 0;

      product.badge =
        badge || "";

      product.isFeatured =
        isFeatured || false;

      const updatedProduct =
        await product.save();

      res.status(200).json({
        message:
          "Product updated successfully",

        product:
          updatedProduct,
      });
    } catch (error) {
      console.error(
        "Update Product Error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to update product",
      });
    }
  }
);


// ======================================================
// TOGGLE PRODUCT ACTIVE STATUS
// ======================================================

router.patch(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {
        return res.status(404).json({
          message:
            "Product not found",
        });
      }

      product.isActive =
        !product.isActive;

      await product.save();

      res.status(200).json({
        message:
          product.isActive
            ? "Product activated successfully"
            : "Product deactivated successfully",

        product,
      });
    } catch (error) {
      console.error(
        "Toggle Product Status Error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to update product status",
      });
    }
  }
);


// ======================================================
// DELETE PRODUCT
// ======================================================

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {
        return res.status(404).json({
          message:
            "Product not found",
        });
      }

      await Product.findByIdAndDelete(
        req.params.id
      );

      res.status(200).json({
        message:
          "Product deleted successfully",
      });
    } catch (error) {
      console.error(
        "Delete Product Error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to delete product",
      });
    }
  }
);


export default router;