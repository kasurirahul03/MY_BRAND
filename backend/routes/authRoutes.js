import express from "express";
import jwt from "jsonwebtoken";
import axios from "axios";
import rateLimit from "express-rate-limit";

import User from "../models/User.js";

const router = express.Router();


// ======================================================
// LOGIN RATE LIMITER
// ======================================================

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    message: "Too many login attempts. Please try again later.",
  },
});


// ======================================================
// EXTRACT VERIFIED MOBILE
// ======================================================

const extractVerifiedMobile = (data, accessToken) => {
  const candidates = [
    data?.message?.identifier,
    data?.identifier,
    data?.data?.identifier,
    data?.mobile,
    data?.phone,
    data?.data?.mobile,
    data?.data?.phone,
  ];

  // Try reading the JWT payload
  try {
    const parts = String(accessToken).split(".");

    if (parts.length === 3) {
      const payload = JSON.parse(
        Buffer.from(parts[1], "base64url").toString()
      );

      candidates.push(
        payload?.identifier,
        payload?.mobile,
        payload?.phone
      );
    }
  } catch {
    // Ignore if token payload cannot be decoded
  }

  const found = candidates.find(
    (value) =>
      value &&
      /^\d{10,13}$/.test(String(value))
  );

  return found ? String(found) : null;
};


// ======================================================
// NORMALIZE ADMIN MOBILE
// ======================================================

const getAdminMobile = () => {
  const adminMobile = String(
    process.env.ADMIN_MOBILE || ""
  ).replace(/\D/g, "");

  if (!adminMobile) {
    return null;
  }

  // If .env contains 10 digits
  if (/^\d{10}$/.test(adminMobile)) {
    return `91${adminMobile}`;
  }

  // If .env contains 12 digits starting with 91
  if (/^91\d{10}$/.test(adminMobile)) {
    return adminMobile;
  }

  return null;
};


// ======================================================
// VERIFY MSG91 ACCESS TOKEN
// ======================================================

router.post(
  "/verify-msg91-token",
  loginLimiter,
  async (req, res) => {
    try {
      const {
        name,
        mobile,
        accessToken,
      } = req.body;


      // --------------------------------------------------
      // BASIC VALIDATION
      // --------------------------------------------------

      if (!name || !mobile || !accessToken) {
        return res.status(400).json({
          message:
            "Name, mobile number and access token are required",
        });
      }


      // --------------------------------------------------
      // MOBILE VALIDATION
      // --------------------------------------------------

      const cleanMobile = String(mobile).replace(/\D/g, "");

      if (!/^91\d{10}$/.test(cleanMobile)) {
        return res.status(400).json({
          message: "Invalid mobile number",
        });
      }


      // --------------------------------------------------
      // MSG91 AUTH KEY CHECK
      // --------------------------------------------------

      if (!process.env.MSG91_AUTH_KEY) {
        console.error(
          "MSG91_AUTH_KEY is missing"
        );

        return res.status(500).json({
          message:
            "MSG91 is not configured on server",
        });
      }


      // --------------------------------------------------
      // JWT SECRET CHECK
      // --------------------------------------------------

      if (!process.env.JWT_SECRET) {
        console.error(
          "JWT_SECRET is missing"
        );

        return res.status(500).json({
          message:
            "JWT secret is not configured on server",
        });
      }


      // --------------------------------------------------
      // ADMIN MOBILE CHECK
      // --------------------------------------------------

      const adminMobile = getAdminMobile();

      if (!adminMobile) {
        console.error(
          "ADMIN_MOBILE is missing or invalid"
        );

        return res.status(500).json({
          message:
            "Admin mobile is not configured correctly on server",
        });
      }


      // --------------------------------------------------
      // VERIFY ACCESS TOKEN WITH MSG91
      // --------------------------------------------------

      let msg91Response;

      try {
        msg91Response = await axios.post(
          "https://control.msg91.com/api/v5/widget/verifyAccessToken",
          {
            authkey:
              process.env.MSG91_AUTH_KEY,

            "access-token":
              accessToken,
          },
          {
            headers: {
              "Content-Type":
                "application/json",
            },

            timeout: 15000,
          }
        );
      } catch (error) {
        console.error(
          "MSG91 verification request failed"
        );

        console.error(
          "Status:",
          error.response?.status
        );

        console.error(
          "Response:",
          error.response?.data
        );

        console.error(
          "Message:",
          error.message
        );

        return res.status(401).json({
          message:
            "MSG91 access token verification failed",
        });
      }


      // --------------------------------------------------
      // LOG MSG91 RESPONSE
      // --------------------------------------------------

      console.log(
        "MSG91 verification response:",
        msg91Response.data
      );


      // --------------------------------------------------
      // CHECK MSG91 RESPONSE
      // --------------------------------------------------

      if (
        !msg91Response.data ||
        msg91Response.data.type === "error" ||
        msg91Response.data.success === false
      ) {
        return res.status(401).json({
          message:
            "MSG91 access token verification failed",
        });
      }


      // --------------------------------------------------
      // CHECK VERIFIED MOBILE
      // --------------------------------------------------

      const verifiedMobile =
        extractVerifiedMobile(
          msg91Response.data,
          accessToken
        );


      if (verifiedMobile) {
        const normalizedVerifiedMobile =
          verifiedMobile.startsWith("91")
            ? verifiedMobile
            : `91${verifiedMobile}`;

        if (
          normalizedVerifiedMobile !==
          cleanMobile
        ) {
          console.error(
            "Mobile number mismatch:",
            {
              requested:
                cleanMobile,

              verified:
                normalizedVerifiedMobile,
            }
          );

          return res.status(401).json({
            message:
              "Mobile number mismatch",
          });
        }
      } else {
        console.warn(
          "MSG91 response did not contain a mobile identifier."
        );
      }


      // --------------------------------------------------
      // DETERMINE ROLE
      // --------------------------------------------------

      const isAdmin =
        cleanMobile === adminMobile;

      const role =
        isAdmin
          ? "admin"
          : "customer";


      console.log(
        "Login role:",
        {
          mobile:
            cleanMobile,

          role,
        }
      );


      // --------------------------------------------------
      // FIND USER
      // --------------------------------------------------

      let user =
        await User.findOne({
          mobile: cleanMobile,
        });


      // --------------------------------------------------
      // CREATE USER
      // --------------------------------------------------

      if (!user) {
        user = await User.create({
          name: String(name)
            .trim()
            .slice(0, 80),

          mobile: cleanMobile,

          role,
        });

        console.log(
          `New ${role} created:`,
          user._id.toString()
        );
      }


      // --------------------------------------------------
      // ENSURE ADMIN ROLE
      // --------------------------------------------------

      if (
        isAdmin &&
        user.role !== "admin"
      ) {
        user.role = "admin";

        await user.save();

        console.log(
          "Admin role assigned:",
          user._id.toString()
        );
      }


      // --------------------------------------------------
      // CREATE JWT
      // --------------------------------------------------

      const token = jwt.sign(
        {
          userId: user._id,
          role: user.role,
        },

        process.env.JWT_SECRET,

        {
          expiresIn: "7d",
        }
      );


      // --------------------------------------------------
      // SUCCESS RESPONSE
      // --------------------------------------------------

      return res.status(200).json({
        message:
          "Login successful",

        token,

        user: {
          id: user._id,
          name: user.name,
          mobile: user.mobile,
          role: user.role,
        },
      });

    } catch (error) {
      console.error(
        "MSG91 authentication error:",
        error.response?.data ||
          error.message
      );

      return res.status(500).json({
        message:
          "Unable to authenticate with MSG91",
      });
    }
  }
);


export default router;