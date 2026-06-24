import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/User.js";
import Engineer from "./src/models/Engineer.js";

dotenv.config();

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/technoplant";
  await mongoose.connect(uri);
  console.log("Connected to DB");

  const users = await User.find({});
  console.log("=== USERS ===");
  users.forEach(u => {
    console.log(`- Name: ${u.name}, Email: ${u.email}, Role: ${u.role}, ID: ${u._id}`);
  });

  const engineers = await Engineer.find({}).populate("user");
  console.log("=== ENGINEERS ===");
  engineers.forEach(e => {
    console.log(`- User Name: ${e.user?.name || "N/A"}, User Email: ${e.user?.email || "N/A"}, Specialization: ${e.specialization}, ID: ${e._id}`);
  });

  await mongoose.disconnect();
}

run().catch(console.error);
