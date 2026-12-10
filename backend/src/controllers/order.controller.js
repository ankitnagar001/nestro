import crypto from "crypto";
import Razorpay from "razorpay";
import orderModel from "../model/order.model.js";
import cartModel from "../model/cart.model.js";
import couponModel from "../model/coupon.model.js";
import transactionModel from "../model/transaction.model.js";
import { sendBadRequest, sendNotFound, sendServerError, sendSuccess } from "../utils/respose.js";

function getRazorpayClient() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error("Razorpay credentials are not configured in backend .env");
  }
  return new Razorpay({ key_id, key_secret });
}

function validateShippingInput(items, shippingAddress) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    return "Cart is empty";
  }
  if (
    !shippingAddress?.firstName ||
    !shippingAddress?.phone ||
    !shippingAddress?.address ||
    !shippingAddress?.city ||
    !shippingAddress?.zip
  ) {
    return "Complete shipping details are required";
  }
  return null;
}

async function calculateOrderTotals({ items, subtotal, shippingFee, couponCode }) {
  const computedSubtotal = items.reduce(
    (sum, item) => sum + Number(item.salePrice || 0) * (Number(item.qty) || 1),
    0
  );
  const effectiveSubtotal = computedSubtotal > 0 ? computedSubtotal : Number(subtotal || 0);
  const effectiveShipping = effectiveSubtotal >= 50000 ? 0 : Number(shippingFee ?? 499);

  let appliedCode = "";
  let discountAmount = 0;
  let couponDoc = null;

  if (couponCode && String(couponCode).trim()) {
    const normalized = String(couponCode).trim().toUpperCase();
    const coupon = await couponModel.findOne({ code: normalized });
    if (!coupon || !coupon.isActive) {
      return { error: "Coupon is invalid or inactive" };
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return { error: "This coupon has expired" };
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return { error: "Coupon usage limit reached" };
    }
    if (effectiveSubtotal < coupon.minOrderAmount) {
      return {
        error: `Minimum order of ₹${coupon.minOrderAmount.toLocaleString("en-IN")} required for ${normalized}`,
      };
    }

    discountAmount =
      coupon.discountType === "percentage"
        ? Math.round((effectiveSubtotal * coupon.discountValue) / 100)
        : coupon.discountValue;

    if (coupon.discountType === "percentage" && coupon.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
    discountAmount = Math.min(discountAmount, effectiveSubtotal);
    appliedCode = normalized;
    couponDoc = coupon;
  }

  const finalTotal = Math.max(0, effectiveSubtotal + effectiveShipping - discountAmount);

  return {
    effectiveSubtotal,
    effectiveShipping,
    appliedCode,
    discountAmount,
    finalTotal,
    couponDoc,
  };
}

function buildOrderItems(items) {
  return items.map((item) => ({
    productId: item.id || item.productId,
    name: item.name,
    thumbnail: item.thumbnail,
    salePrice: Number(item.salePrice),
    originalPrice: Number(item.originalPrice) || Number(item.salePrice),
    qty: Number(item.qty) || 1,
  }));
}

export const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, subtotal, shippingFee, couponCode, paymentMethod } = req.body;
    const validationError = validateShippingInput(items, shippingAddress);
    if (validationError) {
      return sendBadRequest(res, validationError);
    }

    const totals = await calculateOrderTotals({ items, subtotal, shippingFee, couponCode });
    if (totals.error) {
      return sendBadRequest(res, totals.error);
    }

    if (totals.couponDoc) {
      await couponModel.findByIdAndUpdate(totals.couponDoc._id, {
        $inc: { usedCount: 1 },
      });
    }

    const order = await orderModel.create({
      userId: req.user._id,
      items: buildOrderItems(items),
      shippingAddress,
      subtotal: totals.effectiveSubtotal,
      shippingFee: totals.effectiveShipping,
      couponCode: totals.appliedCode,
      discountAmount: totals.discountAmount,
      totalAmount: totals.finalTotal,
      paymentMethod: paymentMethod || "COD",
      paymentStatus: "Pending",
    });

    await cartModel.deleteMany({ userId: req.user._id });

    await transactionModel.findOneAndUpdate(
      { orderId: order._id },
      {
        $setOnInsert: {
          orderId: order._id,
          userId: req.user._id,
          amount: totals.finalTotal,
          currency: "INR",
          paymentMethod: order.paymentMethod || "COD",
          gateway: "COD",
          status: "Pending",
          customerName: `${shippingAddress.firstName || ""} ${shippingAddress.lastName || ""}`.trim(),
          customerEmail: shippingAddress.email || "",
          customerPhone: shippingAddress.phone || "",
        },
      },
      { upsert: true }
    );

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    console.log(error.message);
    return sendServerError(res, error.message);
  }
};

export const createRazorpayOrder = async (req, res) => {
  try {
    const { items, shippingAddress, subtotal, shippingFee, couponCode } = req.body;
    const validationError = validateShippingInput(items, shippingAddress);
    if (validationError) {
      return sendBadRequest(res, validationError);
    }

    const totals = await calculateOrderTotals({ items, subtotal, shippingFee, couponCode });
    if (totals.error) {
      return sendBadRequest(res, totals.error);
    }

    const amountInPaise = Math.round(totals.finalTotal * 100);
    if (amountInPaise < 100) {
      return sendBadRequest(res, "Order total must be at least ₹1 for online payment");
    }

    const razorpay = getRazorpayClient();
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `nestro_${Date.now()}`,
      notes: {
        userId: String(req.user._id),
        couponCode: totals.appliedCode || "",
      },
    });

    return res.status(200).json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      razorpayOrder,
      amount: totals.finalTotal,
    });
  } catch (error) {
    console.log("Razorpay create-order error:", error.message);
    return sendServerError(res, error.message || "Failed to initiate Razorpay payment");
  }
};

export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
      shippingAddress,
      subtotal,
      shippingFee,
      couponCode,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return sendBadRequest(res, "Missing Razorpay payment verification details");
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return sendServerError(res, "Razorpay secret is not configured");
    }

    // Generate HMAC-SHA256 signature on our server and compare safely with Razorpay's signature
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    const receivedBuffer = Buffer.from(String(razorpay_signature), "utf8");
    const isAuthentic =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!isAuthentic) {
      return sendBadRequest(res, "Payment signature verification failed");
    }

    // Prevent duplicate order creation if verify endpoint is called twice for the same payment
    const existingOrder = await orderModel.findOne({ razorpayPaymentId: razorpay_payment_id });
    if (existingOrder) {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        order: existingOrder,
      });
    }

    const validationError = validateShippingInput(items, shippingAddress);
    if (validationError) {
      return sendBadRequest(res, validationError);
    }

    const totals = await calculateOrderTotals({ items, subtotal, shippingFee, couponCode });
    if (totals.error) {
      return sendBadRequest(res, totals.error);
    }

    if (totals.couponDoc) {
      await couponModel.findByIdAndUpdate(totals.couponDoc._id, {
        $inc: { usedCount: 1 },
      });
    }

    const order = await orderModel.create({
      userId: req.user._id,
      items: buildOrderItems(items),
      shippingAddress,
      subtotal: totals.effectiveSubtotal,
      shippingFee: totals.effectiveShipping,
      couponCode: totals.appliedCode,
      discountAmount: totals.discountAmount,
      totalAmount: totals.finalTotal,
      paymentMethod: "ONLINE",
      paymentStatus: "Paid",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      orderStatus: "Confirmed",
    });

    await cartModel.deleteMany({ userId: req.user._id });

    await transactionModel.findOneAndUpdate(
      { orderId: order._id },
      {
        $setOnInsert: {
          orderId: order._id,
          userId: req.user._id,
          amount: totals.finalTotal,
          currency: "INR",
          paymentMethod: "ONLINE",
          gateway: "Razorpay",
          status: "Success",
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          customerName: `${shippingAddress.firstName || ""} ${shippingAddress.lastName || ""}`.trim(),
          customerEmail: shippingAddress.email || "",
          customerPhone: shippingAddress.phone || "",
          paidAt: new Date(),
        },
      },
      { upsert: true }
    );

    return res.status(201).json({
      success: true,
      message: "Payment verified & order confirmed!",
      order,
    });
  } catch (error) {
    console.log("Razorpay verify error:", error.message);
    return sendServerError(res, error.message || "Payment verification failed");
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return sendServerError(res);
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await orderModel
      .find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return sendServerError(res);
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;
    const order = await orderModel.findByIdAndUpdate(
      id,
      { $set: { orderStatus } },
      { new: true }
    );
    if (!order) return sendNotFound(res, "Order not found");
    return sendSuccess(res, "Order status updated");
  } catch (error) {
    return sendServerError(res);
  }
};

export const requestOrderReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      reason,
      comments = "",
      refundMethod = "UPI",
      upiId = "",
      accountHolderName = "",
      bankName = "",
      accountNumber = "",
      ifscCode = "",
    } = req.body || {};

    if (!reason || !String(reason).trim()) {
      return sendBadRequest(res, "Please select a return reason");
    }

    if (refundMethod === "UPI" && !String(upiId).trim()) {
      return sendBadRequest(res, "Please enter your UPI ID for refund");
    }

    if (
      refundMethod === "Bank Transfer" &&
      (!String(accountHolderName).trim() ||
        !String(accountNumber).trim() ||
        !String(ifscCode).trim())
    ) {
      return sendBadRequest(
        res,
        "Please enter account holder name, account number, and IFSC code"
      );
    }

    const order = await orderModel.findOne({ _id: id, userId: req.user._id });
    if (!order) {
      return sendNotFound(res, "Order not found");
    }

    if (order.orderStatus !== "Delivered") {
      return sendBadRequest(res, "Returns can only be requested for delivered orders");
    }

    if (order.returnInfo?.status && order.returnInfo.status !== "None") {
      return sendBadRequest(res, "Return has already been requested for this order");
    }

    order.returnInfo = {
      status: "Return Requested",
      reason: String(reason).trim(),
      comments: String(comments).trim(),
      refundMethod: ["UPI", "Bank Transfer", "Original Payment"].includes(refundMethod)
        ? refundMethod
        : "UPI",
      upiId: String(upiId).trim(),
      accountHolderName: String(accountHolderName).trim(),
      bankName: String(bankName).trim(),
      accountNumber: String(accountNumber).trim(),
      ifscCode: String(ifscCode).trim().toUpperCase(),
      requestedAt: new Date(),
      updatedAt: new Date(),
    };
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return request submitted successfully",
      order,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const updateOrderReturnStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    const allowed = [
      "None",
      "Return Requested",
      "Return Approved",
      "Pickup Scheduled",
      "Picked Up",
      "Refunded",
      "Rejected",
    ];
    if (!status || !allowed.includes(status)) {
      return sendBadRequest(res, "Invalid return status");
    }

    const order = await orderModel.findById(id).populate("userId", "name email");
    if (!order) return sendNotFound(res, "Order not found");

    order.returnInfo = {
      ...(order.returnInfo?.toObject?.() || order.returnInfo || {}),
      status,
      updatedAt: new Date(),
    };
    await order.save();

    if (status === "Refunded") {
      await transactionModel.findOneAndUpdate(
        { orderId: order._id },
        {
          $set: {
            status: "Refunded",
            adminNote: "Refund processed for returned order",
          },
        }
      );
    }

    return res.status(200).json({
      success: true,
      message: `Return status updated to ${status}`,
      order,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const processRazorpayReturnRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderModel.findById(id).populate("userId", "name email");
    if (!order) return sendNotFound(res, "Order not found");

    if (order.paymentMethod !== "ONLINE" || !order.razorpayPaymentId) {
      return sendBadRequest(
        res,
        "Razorpay refund is only available for online Razorpay orders"
      );
    }

    if (!order.returnInfo?.status || order.returnInfo.status === "None") {
      return sendBadRequest(res, "No return request exists for this order");
    }

    if (order.returnInfo.razorpayRefundId) {
      return sendBadRequest(
        res,
        `Refund already processed (${order.returnInfo.razorpayRefundId})`
      );
    }

    const razorpay = getRazorpayClient();
    const amountInPaise = Math.round(Number(order.totalAmount || 0) * 100);
    if (amountInPaise < 100) {
      return sendBadRequest(res, "Invalid refund amount");
    }

    const refund = await razorpay.payments.refund(order.razorpayPaymentId, {
      amount: amountInPaise,
      notes: {
        orderId: String(order._id),
        reason: order.returnInfo?.reason || "Order return refund",
        approvedBy: String(req.user._id),
      },
    });

    order.returnInfo = {
      ...(order.returnInfo?.toObject?.() || order.returnInfo || {}),
      status: "Refunded",
      razorpayRefundId: refund.id,
      refundedAt: new Date(),
      updatedAt: new Date(),
    };
    await order.save();

    await transactionModel.findOneAndUpdate(
      { orderId: order._id },
      {
        $set: {
          status: "Refunded",
          adminNote: `Razorpay Refund ID: ${refund.id}`,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: `Razorpay refund approved & issued (${refund.id})`,
      refund,
      order,
    });
  } catch (error) {
    const rzpMsg = error?.error?.description || error?.message || "Razorpay refund failed";
    console.log("Razorpay refund error:", rzpMsg);
    return sendServerError(res, rzpMsg);
  }
};
