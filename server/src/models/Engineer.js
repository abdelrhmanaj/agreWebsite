import mongoose from "mongoose";

const engineerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    specialization: {
      type: String,
      enum: ["Plant Diseases", "Soil Analysis", "Irrigation Systems", "Greenhouses", "Fruit Crops", "Vegetable Crops", "Smart Agriculture"],
      required: true
    },
    yearsOfExperience: { type: Number, default: 0 },
    rating: { type: Number, default: 5 },
    availabilityStatus: { type: String, enum: ["available", "busy", "offline"], default: "available" },
    bio: String,
    portfolio: [String]
  },
  { timestamps: true }
);

engineerSchema.virtual("name").get(function () {
  return this.user?.name || "";
});

engineerSchema.set("toJSON", { virtuals: true });
engineerSchema.set("toObject", { virtuals: true });

export default mongoose.model("Engineer", engineerSchema);
