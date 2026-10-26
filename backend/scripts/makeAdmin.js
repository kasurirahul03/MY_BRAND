import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";

dotenv.config();

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "kasurirahul6@gmail.com";

    const user = await User.findOne({ email });

    if (!user) {
      console.log("User not found.");
      process.exit(1);
    }

    user.role = "admin";

    await user.save();

    console.log(`Admin access granted to: ${user.email}`);

    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

makeAdmin();