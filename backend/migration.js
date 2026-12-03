import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./configs/db.js";
import { Admins } from "./modules/users/models/admin.model.js";
import { hashPassword } from "./utils/helper.js";

async function defaultAdmin() {
  try {
    const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_FIRST_NAME, ADMIN_LAST_NAME } = process.env;

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_FIRST_NAME || !ADMIN_LAST_NAME) {
      throw new Error("Admin environment variables are missing");
    }

    await connectDB();

    const email = ADMIN_EMAIL.trim().toLowerCase();
    const existingAdmin = await Admins.findOne({ email });
    if (existingAdmin) {
      console.log("default admin already exists");
      return;
    }

    await Admins.create({
      firstName: ADMIN_FIRST_NAME,
      lastName: ADMIN_LAST_NAME,
      email,
      password: await hashPassword(ADMIN_PASSWORD),
      role: "super_admin",
      isActive: true,
    });
    console.log("default admin added successfully");
  } catch (error) {
    console.error(`Migration failed (${error.name || "Error"})`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await defaultAdmin();
