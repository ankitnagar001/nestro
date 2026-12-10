import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    tag: { type: String, trim: true, default: "Featured Collection" },
    title: { type: String, required: true, trim: true },
    accent: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    imageUrl: { type: String, required: true, trim: true },
    ctaText: { type: String, trim: true, default: "Shop Collection" },
    ctaHref: { type: String, trim: true, default: "/store" },
    placement: {
      type: String,
      enum: ["hero", "store-offer"],
      default: "hero",
    },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const bannerModel = mongoose.model("banner", bannerSchema);
export default bannerModel;
