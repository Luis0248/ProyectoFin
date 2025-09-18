// src/config/mongo.js
import mongoose from "mongoose";

export async function connectMongo() {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/unified_db";
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(uri);
    console.log("[Mongo] connected");
  } catch (err) {
    console.error("[Mongo] connection error:", err.message);
    throw err;
  }
}
