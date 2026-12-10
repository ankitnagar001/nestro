import orderModel from "../model/order.model.js";
import transactionModel from "../model/transaction.model.js";
import { sendServerError } from "../utils/respose.js";

function buildTxnPayloadFromOrder(order) {
  const addr = order.shippingAddress || {};
  const isOnline = order.paymentMethod === "ONLINE";
  const isPaid = order.paymentStatus === "Paid" || (isOnline && Boolean(order.razorpayPaymentId));

  let status = "Pending";
  if (isPaid) status = "Success";
  else if (order.paymentStatus === "Failed") status = "Failed";

  return {
    orderId: order._id,
    userId: order.userId?._id || order.userId,
    amount: Number(order.totalAmount || 0),
    currency: "INR",
    paymentMethod: order.paymentMethod || "COD",
    gateway: isOnline ? "Razorpay" : "COD",
    status,
    razorpayOrderId: order.razorpayOrderId || "",
    razorpayPaymentId: order.razorpayPaymentId || "",
    razorpaySignature: order.razorpaySignature || "",
    customerName: `${addr.firstName || ""} ${addr.lastName || ""}`.trim(),
    customerEmail: addr.email || order.userId?.email || "",
    customerPhone: addr.phone || "",
    paidAt: isPaid ? order.createdAt || new Date() : null,
  };
}

export const getAllTransactions = async (req, res) => {
  try {
    // Sync any orders that do not yet have a transaction record
    const existingOrderIds = await transactionModel.distinct("orderId");
    const missingOrders = await orderModel
      .find({ _id: { $nin: existingOrderIds } })
      .populate("userId", "name email")
      .lean();

    if (missingOrders.length > 0) {
      const ops = missingOrders.map((order) => ({
        updateOne: {
          filter: { orderId: order._id },
          update: { $setOnInsert: buildTxnPayloadFromOrder(order) },
          upsert: true,
        },
      }));
      await transactionModel.bulkWrite(ops, { ordered: false });
    }

    const txns = await transactionModel
      .find()
      .populate(
        "orderId",
        "items orderStatus paymentMethod paymentStatus shippingAddress subtotal shippingFee couponCode discountAmount totalAmount returnInfo razorpayPaymentId razorpayOrderId createdAt"
      )
      .populate("userId", "name email")
      .lean();

    // Build chronological Money In (credit) / Pending / Money Out (refund debit) ledger
    const ledger = [];

    for (const t of txns) {
      const order = t.orderId || {};
      const orderRefId = order._id ? String(order._id) : "";
      const customerName = t.customerName || t.userId?.name || "Customer";
      const customerEmail = t.customerEmail || t.userId?.email || "";
      const customerPhone = t.customerPhone || "";
      const isOnline = (t.paymentMethod || order.paymentMethod) === "ONLINE";
      const isCodCollected = !isOnline && (order.orderStatus === "Delivered" || t.status === "Success");
      const isCancelledBeforePay = !isOnline && order.orderStatus === "Cancelled";
      const isRefunded = order.returnInfo?.status === "Refunded" || t.status === "Refunded";

      if (isOnline && (t.razorpayPaymentId || t.status === "Success" || isRefunded)) {
        ledger.push({
          _id: `${t._id}_in`,
          txnId: t._id,
          orderId: orderRefId,
          flow: "credit",
          label: "Money In",
          description: "Online payment received via Razorpay",
          gateway: "Razorpay",
          refId: t.razorpayPaymentId || order.razorpayPaymentId || "",
          razorpayOrderId: t.razorpayOrderId || order.razorpayOrderId || "",
          signatureVerified: Boolean(t.razorpaySignature),
          amount: Number(t.amount || 0),
          customerName,
          customerEmail,
          customerPhone,
          createdAt: t.paidAt || t.createdAt,
          order,
        });
      } else if (isCodCollected) {
        ledger.push({
          _id: `${t._id}_in`,
          txnId: t._id,
          orderId: orderRefId,
          flow: "credit",
          label: "Money In",
          description: "Cash on Delivery collected",
          gateway: "COD",
          refId: orderRefId ? `COD-${orderRefId.slice(-6).toUpperCase()}` : "COD",
          razorpayOrderId: "",
          signatureVerified: false,
          amount: Number(t.amount || 0),
          customerName,
          customerEmail,
          customerPhone,
          createdAt: t.paidAt || t.updatedAt || t.createdAt,
          order,
        });
      } else if (!isCancelledBeforePay) {
        ledger.push({
          _id: `${t._id}_pending`,
          txnId: t._id,
          orderId: orderRefId,
          flow: "pending",
          label: "Pending",
          description: isOnline ? "Online payment pending" : "COD payable on delivery",
          gateway: isOnline ? "Razorpay" : "COD",
          refId: orderRefId ? `#${orderRefId.slice(-6).toUpperCase()}` : "",
          razorpayOrderId: t.razorpayOrderId || "",
          signatureVerified: false,
          amount: Number(t.amount || 0),
          customerName,
          customerEmail,
          customerPhone,
          createdAt: t.createdAt,
          order,
        });
      }

      if (isRefunded) {
        const ret = order.returnInfo || {};
        const viaRazorpay = Boolean(ret.razorpayRefundId);
        ledger.push({
          _id: `${t._id}_out`,
          txnId: t._id,
          orderId: orderRefId,
          flow: "debit",
          label: "Money Out",
          description: viaRazorpay
            ? "Refund issued via Razorpay"
            : `Refund settled (${ret.refundMethod || "Account"})`,
          gateway: viaRazorpay ? "Razorpay Refund" : ret.refundMethod || "Refund",
          refId:
            ret.razorpayRefundId ||
            ret.upiId ||
            (ret.accountNumber ? `A/C ****${String(ret.accountNumber).slice(-4)}` : "Refunded"),
          razorpayOrderId: t.razorpayOrderId || "",
          signatureVerified: viaRazorpay,
          amount: Number(t.amount || 0),
          customerName,
          customerEmail,
          customerPhone,
          createdAt: ret.refundedAt || ret.updatedAt || t.updatedAt || t.createdAt,
          order,
        });
      }
    }

    ledger.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      success: true,
      transactions: ledger,
    });
  } catch (error) {
    console.log("getAllTransactions error:", error.message);
    return sendServerError(res, error.message);
  }
};
