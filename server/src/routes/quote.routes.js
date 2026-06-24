import express from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import Product from "../models/Product.js";
import QuoteRequest from "../models/QuoteRequest.js";

const router = express.Router();

const quoteSchema = z.object({
  productId: z.string().optional(),
  productName: z.string().min(2),
  productCategory: z.string().optional(),
  quantity: z.string().optional(),
  message: z.string().min(5),
  phone: z.string().min(5).optional()
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const data = quoteSchema.parse(req.body);

    if (!req.user.phone && data.phone) {
      req.user.phone = data.phone;
      await req.user.save();
    }
    if (!req.user.phone) {
      return res.status(400).json({ message: "Complete your phone number in your account first" });
    }

    let productName = data.productName;
    let productCategory = data.productCategory;
    let productId = data.productId;

    if (data.productId) {
      const product = await Product.findById(data.productId);
      if (product) {
        productName = product.name;
        productCategory = product.category;
        productId = product._id;
      }
    }

    const saved = await QuoteRequest.create({
      user: req.user._id,
      product: productId,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      productName,
      productCategory,
      quantity: data.quantity?.trim() || "1",
      message: data.message
    });

    res.status(201).json(saved);
  } catch (error) {
    next(error);
  }
});

export default router;
