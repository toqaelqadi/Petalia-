import mongoose from "mongoose";
import "dotenv/config";

export async function connectDB() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is required");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    return mongoose.connection.db;
  } catch (error) {
    console.error(
      `Database connection failed (${error.name || "Error"})`
    );
    throw error;
  }
}
