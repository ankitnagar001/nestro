import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "products",
        },
        name: { type: String, required: true },
        thumbnail: { type: String },
        salePrice: { type: Number, required: true },
        originalPrice: { type: Number },
        qty: { type: Number, required: true, min: 1 },
      },
    ],
    shippingAddress: {
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      zip: { type: String, required: true },
      preferredDelivery: { type: String, default: "" },
    },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    couponCode: { type: String, trim: true, uppercase: true, default: "" },
    discountAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ["COD", "ONLINE"],
      default: "COD",
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending",
    },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    razorpaySignature: { type: String, default: "" },
    orderStatus: {
      type: String,
      enum: ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    returnInfo: {
      status: {
        type: String,
        enum: [
          "None",
          "Return Requested",
          "Return Approved",
          "Pickup Scheduled",
          "Picked Up",
          "Refunded",
          "Rejected",
        ],
        default: "None",
      },
      reason: { type: String, default: "" },
      comments: { type: String, default: "" },
      refundMethod: {
        type: String,
        enum: ["", "UPI", "Bank Transfer", "Original Payment"],
        default: "",
      },
      upiId: { type: String, default: "" },
      accountHolderName: { type: String, default: "" },
      bankName: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      ifscCode: { type: String, default: "" },
      razorpayRefundId: { type: String, default: "" },
      refundedAt: { type: Date, default: null },
      requestedAt: { type: Date, default: null },
      updatedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

const orderModel = mongoose.model("orders", orderSchema);
export default orderModel;
