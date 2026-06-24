import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    body: String,
    read: { type: Boolean, default: false },
    type: { type: String, enum: ["consultation", "contact", "product", "system"], default: "system" }
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
