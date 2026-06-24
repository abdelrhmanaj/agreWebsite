import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    engineer: { type: mongoose.Schema.Types.ObjectId, ref: "Engineer", required: true },
    consultation: { type: mongoose.Schema.Types.ObjectId, ref: "Consultation" },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: String
  },
  { timestamps: true }
);

export default mongoose.model("Review", reviewSchema);
