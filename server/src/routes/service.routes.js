import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import Service from "../models/Service.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    res.json(await Service.find({ active: true }).sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    res.status(201).json(await Service.create(req.body));
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    res.json(await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    await Service.findByIdAndUpdate(req.params.id, { active: false });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
