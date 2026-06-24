import express from "express";
import Engineer from "../models/Engineer.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = req.query.specialization ? { specialization: req.query.specialization } : {};
    const engineers = await Engineer.find(filter).populate("user", "name email phone avatar").sort({ rating: -1 });
    res.json(engineers);
  } catch (error) {
    next(error);
  }
});

export default router;
