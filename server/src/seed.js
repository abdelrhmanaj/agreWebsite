import dotenv from "dotenv";
import { connectDB } from "./lib/db.js";
import { seedProducts, seedServices } from "./data/catalog.seed.js";
import Engineer from "./models/Engineer.js";
import Product from "./models/Product.js";
import Service from "./models/Service.js";
import User from "./models/User.js";

dotenv.config();

await connectDB();

async function upsertUser({ email, name, password, role, locale = "ar", phone, location }) {
  let user = await User.findOne({ email });
  if (!user) user = new User({ email });
  user.name = name;
  user.password = password;
  user.role = role;
  user.locale = locale;
  user.phone = phone;
  user.location = location;
  await user.save();
  return user;
}

const adminEmail = process.env.ADMIN_EMAIL || "abdelrhmanaja@gmail.com";
const adminPassword = process.env.ADMIN_PASSWORD || "Admin12345!";

await User.deleteMany({ role: "admin", email: { $ne: adminEmail } });

const admin = await upsertUser({
  name: "مدير تكنوبلانت",
  email: adminEmail,
  password: adminPassword,
  role: "admin",
  phone: "01020187889",
  location: "القاهرة"
});

const engineerUser = await upsertUser({
  name: "د. لينا حسن",
  email: "lina@technoplant.io",
  password: "Password123!",
  role: "freelancer",
  phone: "01000000000",
  location: "القاهرة"
});

await Engineer.findOneAndUpdate(
  { user: engineerUser._id },
  { user: engineerUser._id, specialization: "Plant Diseases", yearsOfExperience: 12, rating: 4.9, availabilityStatus: "available" },
  { upsert: true }
);

await Promise.all([Product.deleteMany({}), Service.deleteMany({})]);

await Product.insertMany(seedProducts);
await Service.insertMany(seedServices);

console.log(`Seeded TechnoPlant: ${seedProducts.length} products, ${seedServices.length} services. Admin: ${admin.email}`);
process.exit(0);
