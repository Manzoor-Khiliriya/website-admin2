require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "admin@yourdomain.com";
    const password = "Admin@123456";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("User already exists!");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: "Super Admin",
      email,
      password: hashedPassword,
      role: "superadmin",
      sites: [],
    });

    console.log("Super Admin created successfully!");
    console.log("Email:", email);
    console.log("Password:", password);
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await mongoose.disconnect();
  }
};

createSuperAdmin();