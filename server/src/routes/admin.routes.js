import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import Consultation from "../models/Consultation.js";
import ContactMessage from "../models/ContactMessage.js";
import QuoteRequest from "../models/QuoteRequest.js";
import Engineer from "../models/Engineer.js";
import Product from "../models/Product.js";
import Service from "../models/Service.js";
import User from "../models/User.js";
import AssignmentRequest from "../models/AssignmentRequest.js";

const router = express.Router();
router.use(requireAuth, requireRole("admin"));

router.get("/analytics", async (_req, res, next) => {
  try {
    const [users, engineers, consultations, messages, quotes, products, services] = await Promise.all([
      User.countDocuments(),
      Engineer.countDocuments(),
      Consultation.countDocuments(),
      ContactMessage.countDocuments(),
      QuoteRequest.countDocuments(),
      Product.countDocuments({ active: true }),
      Service.countDocuments({ active: true })
    ]);
    const byStatus = await Consultation.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
    res.json({ users, engineers, consultations, messages, quotes, products, services, byStatus });
  } catch (error) {
    next(error);
  }
});

function dateFilter(from, to) {
  if (!from && !to) return undefined;
  const createdAt = {};
  if (from) createdAt.$gte = new Date(`${from}T00:00:00.000Z`);
  if (to) createdAt.$lte = new Date(`${to}T23:59:59.999Z`);
  return createdAt;
}

router.get("/consultations", async (req, res, next) => {
  try {
    const { search = "", status = "", from = "", to = "" } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const createdAt = dateFilter(from, to);
    if (createdAt) filter.createdAt = createdAt;
    if (search.trim()) {
      const value = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: value },
        { phone: value },
        { email: value },
        { location: value },
        { cropType: value },
        { problemDescription: value }
      ];
    }

    const items = await Consultation.find(filter)
      .populate("farmer", "name email phone role")
      .populate({
        path: "assignedEngineer",
        populate: { path: "user", select: "name email phone avatar" }
      })
      .sort({ createdAt: -1 })
      .limit(500);

    const requests = await AssignmentRequest.find({ status: "Pending" })
      .populate({
        path: "engineer",
        populate: { path: "user", select: "name email phone" }
      });

    const requestsByConsultation = {};
    requests.forEach((r) => {
      if (!requestsByConsultation[r.consultation.toString()]) {
        requestsByConsultation[r.consultation.toString()] = [];
      }
      requestsByConsultation[r.consultation.toString()].push(r);
    });

    const modifiedItems = items.map((item) => {
      const obj = item.toObject();
      obj.assignmentRequests = requestsByConsultation[item._id.toString()] || [];
      return obj;
    });

    res.json(modifiedItems);
  } catch (error) {
    next(error);
  }
});

router.get("/messages", async (req, res, next) => {
  try {
    const { search = "", status = "", from = "", to = "" } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const createdAt = dateFilter(from, to);
    if (createdAt) filter.createdAt = createdAt;
    if (search.trim()) {
      const value = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: value }, { phone: value }, { email: value }, { message: value }];
    }

    const items = await ContactMessage.find(filter)
      .populate("user", "name email phone role")
      .sort({ createdAt: -1 })
      .limit(500);
    res.json(items);
  } catch (error) {
    next(error);
  }
});

router.patch("/consultations/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Assigned", "In Progress", "Solved"].includes(status)) {
      return res.status(400).json({ message: "Invalid consultation status" });
    }
    const item = await Consultation.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!item) return res.status(404).json({ message: "Consultation not found" });

    const io = req.app.get("io");
    io.to(req.params.id).emit("consultation:status", item);
    if (item.farmer) io.to(`farmer:${item.farmer}`).emit("consultation:status", item);

    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.get("/quotes", async (req, res, next) => {
  try {
    const { search = "", status = "", from = "", to = "" } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const createdAt = dateFilter(from, to);
    if (createdAt) filter.createdAt = createdAt;
    if (search.trim()) {
      const value = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: value },
        { phone: value },
        { email: value },
        { productName: value },
        { productCategory: value },
        { message: value },
        { quantity: value }
      ];
    }

    const items = await QuoteRequest.find(filter)
      .populate("product", "name category price")
      .populate("user", "name email phone role")
      .sort({ createdAt: -1 })
      .limit(500);
    res.json(items);
  } catch (error) {
    next(error);
  }
});

router.get("/products", async (_req, res, next) => {
  try {
    res.json(await Product.find().sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

router.get("/services", async (_req, res, next) => {
  try {
    res.json(await Service.find().sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

router.patch("/quotes/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["new", "contacted", "closed"].includes(status)) {
      return res.status(400).json({ message: "Invalid quote status" });
    }
    const item = await QuoteRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!item) return res.status(404).json({ message: "Quote request not found" });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.patch("/messages/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["new", "contacted", "closed"].includes(status)) {
      return res.status(400).json({ message: "Invalid message status" });
    }
    const item = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!item) return res.status(404).json({ message: "Message not found" });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.patch("/assignment-requests/:id/approve", async (req, res, next) => {
  try {
    const request = await AssignmentRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = "Approved";
    await request.save();

    const consultation = await Consultation.findByIdAndUpdate(
      request.consultation,
      {
        assignedEngineer: request.engineer,
        status: "Assigned"
      },
      { new: true }
    ).populate("farmer", "name email phone role")
     .populate({
       path: "assignedEngineer",
       populate: { path: "user", select: "name email phone avatar" }
     });

    await AssignmentRequest.updateMany(
      { consultation: request.consultation, _id: { $ne: request._id }, status: "Pending" },
      { status: "Rejected" }
    );

    const io = req.app.get("io");
    if (io) {
      io.to(request.consultation.toString()).emit("consultation:status", consultation);
      if (consultation.farmer) {
        io.to(`farmer:${consultation.farmer}`).emit("consultation:status", consultation);
      }
    }

    res.json({ message: "Request approved successfully", consultation });
  } catch (error) {
    next(error);
  }
});

router.patch("/assignment-requests/:id/reject", async (req, res, next) => {
  try {
    const request = await AssignmentRequest.findByIdAndUpdate(
      req.params.id,
      { status: "Rejected" },
      { new: true }
    );
    if (!request) return res.status(404).json({ message: "Request not found" });

    res.json({ message: "Request rejected successfully", request });
  } catch (error) {
    next(error);
  }
});

export default router;
