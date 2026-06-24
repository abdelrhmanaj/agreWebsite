import express from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import ContactMessage from "../models/ContactMessage.js";

const router = express.Router();

const contactSchema = z.object({
  phone: z.string().min(5).optional(),
  message: z.string().min(10),
  contactPreference: z.enum(["whatsapp", "email"]).default("whatsapp")
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const data = contactSchema.parse(req.body);
    if (!req.user.phone && data.phone) {
      req.user.phone = data.phone;
      await req.user.save();
    }
    if (!req.user.phone) {
      return res.status(400).json({ message: "Complete your phone number in your account first" });
    }
    const saved = await ContactMessage.create({
      ...data,
      user: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone
    });
    res.status(201).json(saved);
  } catch (error) {
    next(error);
  }
});

export default router;
