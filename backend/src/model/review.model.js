import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "products",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },
    reviewerName: { type: String, required: true, trim: true },
    reviewerEmail: { type: String, trim: true, lowercase: true, default: "" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, default: "" },
    comment: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Approved", "Pending", "Hidden"],
      default: "Approved",
    },
  },
  { timestamps: true }
);

const reviewModel = mongoose.model("review", reviewSchema);
export default reviewModel;
