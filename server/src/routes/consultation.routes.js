import express from "express";
import { z } from "zod";
import { uploadToCloudinary } from "../lib/cloudinary.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import Consultation from "../models/Consultation.js";
import { matchEngineer } from "../services/matching.service.js";
import Engineer from "../models/Engineer.js";
import AssignmentRequest from "../models/AssignmentRequest.js";

const router = express.Router();

const consultationSchema = z.object({
  phone: z.string().min(5).optional(),
  contactPreference: z.enum(["whatsapp", "email"]).default("whatsapp"),
  location: z.string().min(2).optional(),
  cropType: z.string().min(2),
  problemDescription: z.string().min(10)
});

router.get("/", requireAuth, async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === "admin") {
      filter = {};
    } else if (req.user.role === "freelancer") {
      const engineer = await Engineer.findOne({ user: req.user._id });
      if (engineer) {
        filter = {
          $or: [
            { assignedEngineer: null },
            { assignedEngineer: { $exists: false } },
            { assignedEngineer: engineer._id }
          ]
        };
      } else {
        filter = {
          $or: [
            { assignedEngineer: null },
            { assignedEngineer: { $exists: false } }
          ]
        };
      }
    } else {
      filter = { farmer: req.user._id };
    }

    const consultations = await Consultation.find(filter)
      .populate({
        path: "assignedEngineer",
        populate: { path: "user", select: "name email phone avatar" }
      })
      .sort({ createdAt: -1 });

    if (req.user.role === "freelancer") {
      const engineer = await Engineer.findOne({ user: req.user._id });
      if (engineer) {
        const requests = await AssignmentRequest.find({ engineer: engineer._id });
        const requestMap = {};
        requests.forEach((r) => {
          requestMap[r.consultation.toString()] = r.status;
        });

        const modified = consultations.map((c) => {
          const obj = c.toObject();
          obj.assignmentRequestStatus = requestMap[c._id.toString()] || null;
          return obj;
        });
        return res.json(modified);
      }
    }

    res.json(consultations);
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, upload.array("images", 6), async (req, res, next) => {
  try {
    const data = consultationSchema.parse(req.body);
    if (!req.user.phone && data.phone) req.user.phone = data.phone;
    if (!req.user.location && data.location) req.user.location = data.location;
    if (req.user.isModified()) await req.user.save();

    const location = req.user.location || data.location;
    if (!req.user.phone || !location) {
      return res.status(400).json({ message: "Complete your phone number and location in your account first" });
    }
    const images = await Promise.all((req.files || []).map(uploadToCloudinary));
    const { specialization, engineer } = await matchEngineer(data);
    const consultation = await Consultation.create({
      ...data,
      name: req.user.name,
      phone: req.user.phone,
      email: req.user.email,
      location,
      farmer: req.user._id,
      images,
      specialization,
      assignedEngineer: engineer?._id,
      status: engineer ? "Assigned" : "Pending"
    });

    req.app.get("io").emit("consultation:created", consultation);
    if (consultation.farmer) {
      req.app.get("io").to(`farmer:${consultation.farmer}`).emit("consultation:created", consultation);
    }
    res.status(201).json(consultation);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/request-assignment", requireAuth, requireRole("freelancer"), async (req, res, next) => {
  try {
    const engineer = await Engineer.findOne({ user: req.user._id });
    if (!engineer) {
      return res.status(404).json({ message: "Engineer profile not found for this freelancer" });
    }

    const consultation = await Consultation.findById(req.params.id);
    if (!consultation) {
      return res.status(404).json({ message: "Consultation not found" });
    }

    if (consultation.assignedEngineer) {
      return res.status(400).json({ message: "Consultation is already assigned to an engineer" });
    }

    const existing = await AssignmentRequest.findOne({
      consultation: consultation._id,
      engineer: engineer._id
    });

    if (existing) {
      if (existing.status === "Pending") {
        return res.status(400).json({ message: "You have already requested assignment for this consultation" });
      } else if (existing.status === "Approved") {
        return res.status(400).json({ message: "You are already assigned to this consultation" });
      } else {
        existing.status = "Pending";
        await existing.save();
        return res.status(200).json(existing);
      }
    }

    const request = await AssignmentRequest.create({
      consultation: consultation._id,
      engineer: engineer._id,
      status: "Pending"
    });

    res.status(201).json(request);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/status", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    const { status } = z.object({ status: z.enum(["Pending", "Assigned", "In Progress", "Solved"]) }).parse(req.body);
    const consultation = await Consultation.findByIdAndUpdate(req.params.id, { status }, { new: true });
    const io = req.app.get("io");
    io.to(req.params.id).emit("consultation:status", consultation);
    if (consultation?.farmer) io.to(`farmer:${consultation.farmer}`).emit("consultation:status", consultation);
    res.json(consultation);
  } catch (error) {
    next(error);
  }
});

export default router;
