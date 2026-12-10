import express from "express";
import {
  createOrder,
  createRazorpayOrder,
  getAllOrders,
  getMyOrders,
  processRazorpayReturnRefund,
  requestOrderReturn,
  updateOrderReturnStatus,
  updateOrderStatus,
  verifyRazorpayPayment,
} from "../controllers/order.controller.js";
import { authorized, protect } from "../middleware/protect.js";

const orderRouter = express.Router();

orderRouter.post("/create", protect, createOrder);
orderRouter.post("/razorpay/create-order", protect, createRazorpayOrder);
orderRouter.post("/razorpay/verify", protect, verifyRazorpayPayment);
orderRouter.get("/my-orders", protect, getMyOrders);
orderRouter.get("/all", getAllOrders);
orderRouter.patch("/status/:id", protect, authorized("admin", "superAdmin"), updateOrderStatus);
orderRouter.post("/return/:id", protect, requestOrderReturn);
orderRouter.patch("/return/:id", protect, authorized("admin", "superAdmin"), updateOrderReturnStatus);
orderRouter.post(
  "/return/refund/:id",
  protect,
  authorized("admin", "superAdmin"),
  processRazorpayReturnRefund
);

export default orderRouter;
