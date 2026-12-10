import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    ticketId: { type: String, unique: true, sparse: true, trim: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, trim: true, default: "" },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, default: "General Enquiry" },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ["New", "Resolved"], default: "New" },
    adminReply: { type: String, trim: true, default: "" },
    repliedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const contactModel = mongoose.model("contact", contactSchema);
export default contactModel;
