import mongoose from "mongoose";

const quoteRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    productName: { type: String, required: true, trim: true },
    productCategory: { type: String, trim: true },
    quantity: { type: String, trim: true, default: "1" },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ["new", "contacted", "closed"], default: "new" }
  },
  { timestamps: true }
);

export default mongoose.model("QuoteRequest", quoteRequestSchema);
