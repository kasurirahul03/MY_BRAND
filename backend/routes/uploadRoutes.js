import express from "express";
import multer from "multer";

import cloudinary from "../config/cloudinary.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

/*
  Store uploaded images temporarily in memory.
  They will be sent directly to Cloudinary.
*/
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});


router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),

  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "No image provided",
        });
      }

      const uploadStream =
        cloudinary.uploader.upload_stream(
          {
            folder: "AELITE/products",
            resource_type: "image",
          },

          (error, result) => {
            if (error) {
              console.error(
                "Cloudinary Upload Error:",
                error
              );

              return res.status(500).json({
                message: "Image upload failed",
              });
            }

            return res.status(200).json({
              message: "Image uploaded successfully",
              imageUrl: result.secure_url,
              publicId: result.public_id,
            });
          }
        );

      uploadStream.end(req.file.buffer);

    } catch (error) {
      console.error("Upload Error:", error);

      res.status(500).json({
        message: "Failed to upload image",
      });
    }
  }
);

export default router;