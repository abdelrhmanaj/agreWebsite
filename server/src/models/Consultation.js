import mongoose from "mongoose";

const consultationSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    assignedEngineer: { type: mongoose.Schema.Types.ObjectId, ref: "Engineer" },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, trim: true, lowercase: true },
    contactPreference: { type: String, enum: ["whatsapp", "email"], default: "whatsapp" },
    location: { type: String, required: true },
    cropType: { type: String, required: true },
    problemDescription: { type: String, required: true },
    specialization: String,
    images: [{ url: String, publicId: String }],
    status: { type: String, enum: ["Pending", "Assigned", "In Progress", "Solved"], default: "Pending" },
    reports: [{ title: String, url: String, createdAt: { type: Date, default: Date.now } }]
  },
  { timestamps: true }
);

consultationSchema.index({ cropType: "text", problemDescription: "text", specialization: "text" });

export default mongoose.model("Consultation", consultationSchema);
