import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: String,
    category: {
      type: String,
      enum: ["Cane Harvesters", "Irrigation Systems", "Smart Farming Equipment", "Home Growing Systems", "Agricultural Machinery"],
      required: true
    },
    categoryAr: { type: String, trim: true },
    images: [{ url: String, publicId: String }],
    specifications: [String],
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
