
import mongoose from "mongoose";
import config from "./config.js";
import dns from 'node:dns';

dns.setServers(['8.8.8.8','8.8.4.4'])
const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
