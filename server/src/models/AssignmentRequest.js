import mongoose from "mongoose";

const assignmentRequestSchema = new mongoose.Schema(
  {
    consultation: { type: mongoose.Schema.Types.ObjectId, ref: "Consultation", required: true },
    engineer: { type: mongoose.Schema.Types.ObjectId, ref: "Engineer", required: true },
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }
  },
  { timestamps: true }
);

export default mongoose.model("AssignmentRequest", assignmentRequestSchema);
