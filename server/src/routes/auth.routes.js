import express from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import User from "../models/User.js";
import Engineer from "../models/Engineer.js";

const router = express.Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5),
  location: z.string().min(2),
  password: z.string().min(8),
  role: z.enum(["farmer", "freelancer"]).default("farmer"),
  locale: z.enum(["en", "ar"]).optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

function sign(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    location: user.location || "",
    role: user.role
  };
}

router.get("/me", requireAuth, async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.post("/register", async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const exists = await User.exists({ email: data.email });
    if (exists) return res.status(409).json({ message: "Email is already registered" });
    const user = await User.create(data);
    if (user.role === "freelancer") {
      await Engineer.create({
        user: user._id,
        specialization: "Plant Diseases",
        yearsOfExperience: 0,
        rating: 5,
        availabilityStatus: "available"
      });
    }
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email });
    if (!user || !(await user.comparePassword(data.password))) return res.status(401).json({ message: "Invalid credentials" });
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

export default router;
