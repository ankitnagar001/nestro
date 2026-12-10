"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  HelpCircle,
  Loader2,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import client from "@/utils/helper";
import OrderStatusStepper from "@/component/website/orders/OrderStatusStepper";
import ReturnStatusStepper from "@/component/website/orders/ReturnStatusStepper";
import ProfileSidebar from "@/component/website/profile/ProfileSidebar";
import ProfileSubHeader from "@/component/website/profile/ProfileSubHeader";

const RETURN_REASONS = [
  "Damaged or defective item",
  "Wrong product delivered",
  "Color or finish mismatch",
  "Size did not fit space",
  "Changed mind / Other",
];

export default function OrderDetailsPage({ params }) {
  const { orderId } = use(params);
  const cartItems = useSelector((store) => store.cart?.items) || [];
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [returnOpen, setReturnOpen] = useState(false);
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [returnComments, setReturnComments] = useState("");
  const [refundMethod, setRefundMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  useEffect(() => {
    let active = true;
    client
      .get("/order/my-orders")
      .then((res) => {
        if (!active || !res.data?.success) return;
        const found = (res.data.orders || []).find((o) => o._id === orderId);
        setOrder(found || null);
        if (found?.paymentMethod === "ONLINE") {
          setRefundMethod("Original Payment");
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  const copyId = () => {
    if (!order?._id) return;
    navigator.clipboard?.writeText(order._id);
    setCopied(true);
    toast.success("Order ID copied");
    setTimeout(() => setCopied(false), 1600);
  };

  const handleRequestReturn = async (e) => {
    e.preventDefault();
    if (submittingReturn) return;

    if (refundMethod === "UPI" && !upiId.trim()) {
      toast.error("Please enter your UPI ID for refund");
      return;
    }
    if (
      refundMethod === "Bank Transfer" &&
      (!accountHolderName.trim() || !accountNumber.trim() || !ifscCode.trim())
    ) {
      toast.error("Please fill account holder name, account number, and IFSC code");
      return;
    }

    try {
      setSubmittingReturn(true);
      const res = await client.post(`/order/return/${order._id}`, {
        reason: returnReason,
        comments: returnComments,
        refundMethod,
        upiId,
        accountHolderName,
        bankName,
        accountNumber,
        ifscCode,
      });
      if (res.data?.success && res.data.order) {
        setOrder(res.data.order);
        setReturnOpen(false);
        setReturnComments("");
        setUpiId("");
        setAccountHolderName("");
        setBankName("");
        setAccountNumber("");
        setIfscCode("");
        toast.success("Return request submitted");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to request return");
    } finally {
      setSubmittingReturn(false);
    }
  };

  const addr = order?.shippingAddress || {};
  const hasReturn =
    order?.returnInfo?.status && order.returnInfo.status !== "None";
  const canRequestReturn = order?.orderStatus === "Delivered" && !hasReturn;

  return (
    <div className="min-h-screen bg-[#FAF7F4] py-6 sm:py-10 px-3 sm:px-6 font-inter">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ProfileSidebar bagCount={cartItems.length} />

          <main className="lg:col-span-9 space-y-4">
            <ProfileSubHeader
              title="Order Details"
              subtitle={
                order?._id
                  ? `Order #${order._id.slice(-6).toUpperCase()}`
                  : undefined
              }
              backHref="/profile/orders"
              backLabel="Back to My Orders"
              rightAction={
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e8e0d5] text-xs font-semibold text-[#2c2016] hover:bg-[#FAF7F4] transition"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#8b5e3c]" />
                  Help
                </Link>
              }
            />

            {loading ? (
              <div className="bg-white border border-[#e8e0d5] rounded-2xl py-16 flex flex-col items-center justify-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-[#8b5e3c]" />
                <p className="text-xs text-gray-500">Loading order details...</p>
              </div>
            ) : !order ? (
              <div className="bg-white border border-[#e8e0d5] rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-[#1e1e1e]">
                  Order not found
                </p>
                <Link
                  href="/profile/orders"
                  className="inline-block bg-[#8b5e3c] text-white px-5 py-2 rounded-lg text-xs font-semibold"
                >
                  Back to My Orders
                </Link>
              </div>
            ) : (
              <>
                {/* Order ID, Delivery Stepper & Return Section */}
                <div className="bg-white border border-[#e8e0d5] rounded-2xl p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#efe7dd]">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-mono font-semibold text-[#1e1e1e]">
                        Order #{order._id?.slice(-6).toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={copyId}
                        className="text-[#8b5e3c] hover:text-[#6f482b] cursor-pointer inline-flex items-center gap-1"
                        title="Copy full Order ID"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <span className="text-[11px] text-gray-500">
                      Placed{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <OrderStatusStepper
                    status={order.orderStatus}
                    updatedAt={order.updatedAt}
                  />

                  {/* Return Request Option OR Active Return Tracking Steps */}
                  {canRequestReturn && (
                    <div className="pt-3 border-t border-[#efe7dd]">
                      {!returnOpen ? (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs text-gray-500">
                            Need to return an item from this delivered order?
                          </p>
                          <button
                            type="button"
                            onClick={() => setReturnOpen(true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#8b5e3c]/40 text-xs font-semibold text-[#8b5e3c] hover:bg-[#FAF7F4] transition cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Return Order
                          </button>
                        </div>
                      ) : (
                        <form
                          onSubmit={handleRequestReturn}
                          className="rounded-xl border border-[#e8e0d5] bg-[#FAF7F4] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-semibold text-[#1e1e1e]">
                              Request Order Return
                            </h3>
                            <button
                              type="button"
                              onClick={() => setReturnOpen(false)}
                              className="text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-gray-600 mb-1">
                              Reason for Return *
                            </label>
                            <select
                              value={returnReason}
                              onChange={(e) => setReturnReason(e.target.value)}
                              className="w-full h-9 rounded-lg border border-[#e8e0d5] bg-white px-3 text-xs outline-none focus:border-[#8b5e3c]"
                            >
                              {RETURN_REASONS.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-gray-600 mb-1">
                              Comments (Optional)
                            </label>
                            <textarea
                              rows={2}
                              value={returnComments}
                              onChange={(e) =>
                                setReturnComments(e.target.value)
                              }
                              placeholder="Share any helpful details for pickup..."
                              className="w-full rounded-lg border border-[#e8e0d5] bg-white px-3 py-2 text-xs outline-none focus:border-[#8b5e3c]"
                            />
                          </div>

                          {/* Refund Account Details */}
                          <div className="pt-2 border-t border-[#e8e0d5] space-y-2.5">
                            <p className="text-[11px] font-semibold text-[#1e1e1e]">
                              Where should we send your refund? *
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {[
                                ...(order?.paymentMethod === "ONLINE"
                                  ? ["Original Payment"]
                                  : []),
                                "UPI",
                                "Bank Transfer",
                              ].map((method) => (
                                <button
                                  key={method}
                                  type="button"
                                  onClick={() => setRefundMethod(method)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                                    refundMethod === method
                                      ? "bg-[#2c2016] text-white border-[#2c2016]"
                                      : "bg-white text-gray-700 border-[#e8e0d5] hover:bg-gray-50"
                                  }`}
                                >
                                  {method === "Original Payment"
                                    ? "Original Payment (Same Source)"
                                    : method}
                                </button>
                              ))}
                            </div>

                            {refundMethod === "UPI" && (
                              <div>
                                <label className="block text-[11px] font-medium text-gray-600 mb-1">
                                  UPI ID *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={upiId}
                                  onChange={(e) => setUpiId(e.target.value)}
                                  placeholder="example@okaxis / 9876543210@ybl"
                                  className="w-full h-9 rounded-lg border border-[#e8e0d5] bg-white px-3 text-xs outline-none focus:border-[#8b5e3c]"
                                />
                              </div>
                            )}

                            {refundMethod === "Bank Transfer" && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                  <label className="block text-[11px] font-medium text-gray-600 mb-1">
                                    Account Holder Name *
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={accountHolderName}
                                    onChange={(e) =>
                                      setAccountHolderName(e.target.value)
                                    }
                                    placeholder="As per bank passbook"
                                    className="w-full h-9 rounded-lg border border-[#e8e0d5] bg-white px-3 text-xs outline-none focus:border-[#8b5e3c]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-medium text-gray-600 mb-1">
                                    Bank Name (Optional)
                                  </label>
                                  <input
                                    type="text"
                                    value={bankName}
                                    onChange={(e) => setBankName(e.target.value)}
                                    placeholder="e.g. HDFC Bank / SBI"
                                    className="w-full h-9 rounded-lg border border-[#e8e0d5] bg-white px-3 text-xs outline-none focus:border-[#8b5e3c]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-medium text-gray-600 mb-1">
                                    Account Number *
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={accountNumber}
                                    onChange={(e) =>
                                      setAccountNumber(e.target.value)
                                    }
                                    placeholder="Enter bank account number"
                                    className="w-full h-9 rounded-lg border border-[#e8e0d5] bg-white px-3 text-xs font-mono outline-none focus:border-[#8b5e3c]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-medium text-gray-600 mb-1">
                                    IFSC Code *
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={ifscCode}
                                    onChange={(e) =>
                                      setIfscCode(e.target.value.toUpperCase())
                                    }
                                    placeholder="e.g. HDFC0001234"
                                    className="w-full h-9 rounded-lg border border-[#e8e0d5] bg-white px-3 text-xs font-mono uppercase outline-none focus:border-[#8b5e3c]"
                                  />
                                </div>
                              </div>
                            )}

                            {refundMethod === "Original Payment" && (
                              <p className="text-[11px] text-gray-600 bg-white border border-[#e8e0d5] rounded-lg px-3 py-2">
                                Refund will be sent directly back to the Razorpay / UPI / Card method used for this order.
                              </p>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={submittingReturn}
                              className="bg-[#8b5e3c] hover:bg-[#734b2e] text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
                            >
                              {submittingReturn && (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              )}
                              {submittingReturn
                                ? "Submitting..."
                                : "Submit Return Request"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setReturnOpen(false)}
                              className="border border-[#e8e0d5] bg-white px-3.5 py-2 rounded-lg text-xs text-gray-600 hover:bg-gray-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}

                  {hasReturn && (
                    <div className="pt-4 border-t border-[#efe7dd] space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#1e1e1e] flex items-center gap-1.5">
                          <RotateCcw className="h-3.5 w-3.5 text-[#8b5e3c]" />
                          Return Tracking
                        </p>
                        <span className="text-[11px] font-semibold text-[#8b5e3c]">
                          {order.returnInfo.status}
                        </span>
                      </div>
                      <ReturnStatusStepper returnInfo={order.returnInfo} />
                    </div>
                  )}
                </div>

                {/* Ordered Items */}
                <div className="bg-white border border-[#e8e0d5] rounded-2xl overflow-hidden">
                  <div className="px-4 sm:px-6 py-3.5 border-b border-[#efe7dd]">
                    <h2 className="text-sm font-semibold text-[#1e1e1e]">
                      Items in this order ({order.items?.length || 0})
                    </h2>
                  </div>
                  <div className="divide-y divide-[#efe7dd]">
                    {(order.items || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={item.thumbnail || "/placeholder.png"}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover border border-[#e8e0d5] shrink-0"
                          />
                          <div className="min-w-0">
                            {item.productId ? (
                              <Link
                                href={`/store/product_deatils/${item.productId}`}
                                className="text-sm font-medium text-[#1e1e1e] hover:text-[#8b5e3c] line-clamp-1"
                              >
                                {item.name}
                              </Link>
                            ) : (
                              <p className="text-sm font-medium text-[#1e1e1e] line-clamp-1">
                                {item.name}
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-0.5">
                              Qty: {item.qty} × ₹
                              {Number(item.salePrice || 0).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm font-semibold text-[#1e1e1e] whitespace-nowrap">
                          ₹
                          {Number(
                            (item.salePrice || 0) * (item.qty || 1)
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Address & Price Details (No Payment ID shown here) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border border-[#e8e0d5] rounded-2xl p-4 sm:p-5 space-y-2">
                    <p className="text-xs font-semibold text-[#1e1e1e] flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#8b5e3c]" />
                      Delivery Address
                    </p>
                    <p className="text-sm font-semibold text-[#1e1e1e] pt-1">
                      {addr.firstName} {addr.lastName}
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {addr.address}
                    </p>
                    <p className="text-xs text-gray-600">
                      {addr.city}
                      {addr.zip ? ` - ${addr.zip}` : ""}
                    </p>
                    <p className="text-xs text-gray-500 pt-0.5">
                      Phone:{" "}
                      <span className="font-medium text-[#1e1e1e]">
                        {addr.phone}
                      </span>
                    </p>
                  </div>

                  <div className="bg-white border border-[#e8e0d5] rounded-2xl p-4 sm:p-5 space-y-2 text-xs">
                    <p className="text-xs font-semibold text-[#1e1e1e] pb-1 border-b border-[#efe7dd]">
                      Price &amp; Payment Details
                    </p>
                    <div className="flex justify-between text-gray-600 pt-1">
                      <span>Subtotal</span>
                      <span>
                        ₹{Number(order.subtotal || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span>
                        {Number(order.shippingFee || 0) === 0
                          ? "Free"
                          : `₹${Number(order.shippingFee).toLocaleString("en-IN")}`}
                      </span>
                    </div>
                    {Number(order.discountAmount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>
                          Coupon{" "}
                          {order.couponCode ? `(${order.couponCode})` : ""}
                        </span>
                        <span>
                          -₹
                          {Number(order.discountAmount).toLocaleString("en-IN")}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-sm text-[#1e1e1e] border-t border-[#efe7dd] pt-2 mt-1">
                      <span>Total ({order.paymentMethod || "COD"})</span>
                      <span>
                        ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
