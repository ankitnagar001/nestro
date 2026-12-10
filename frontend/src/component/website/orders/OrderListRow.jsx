"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function getOrderHeadline(order) {
  const retStatus = order?.returnInfo?.status;
  if (retStatus && retStatus !== "None") {
    return `Return: ${retStatus}`;
  }

  const dateSource =
    order?.orderStatus === "Delivered" || order?.orderStatus === "Cancelled"
      ? order.updatedAt || order.createdAt
      : order?.createdAt;
  const formattedDate = dateSource
    ? new Date(dateSource).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      })
    : "";

  switch (order?.orderStatus) {
    case "Delivered":
      return `Delivered on ${formattedDate}`;
    case "Cancelled":
      return `Cancelled on ${formattedDate}`;
    case "Shipped":
      return "Shipped • Out for delivery";
    case "Confirmed":
      return "Confirmed • Preparing dispatch";
    default:
      return `Order placed on ${formattedDate}`;
  }
}

export default function OrderListRow({ order, href }) {
  const items = order?.items || [];
  const firstItem = items[0];
  const extraCount = Math.max(0, items.length - 1);
  const isCancelled =
    order?.orderStatus === "Cancelled" ||
    order?.returnInfo?.status === "Rejected";
  const isDelivered =
    order?.orderStatus === "Delivered" &&
    (!order?.returnInfo?.status || order?.returnInfo?.status === "None");

  return (
    <Link
      href={href || `/profile/orders/${order?._id}`}
      className="w-full flex items-center gap-3.5 sm:gap-4 px-4 sm:px-5 py-4 text-left hover:bg-[#FAF7F4]/80 transition"
    >
      {/* Thumbnail or 2x2 Mini Collage */}
      {items.length <= 1 ? (
        <div className="w-14 h-14 rounded-xl border border-[#e8e0d5] bg-[#FAF7F4] overflow-hidden shrink-0">
          <img
            src={firstItem?.thumbnail || "/placeholder.png"}
            alt={firstItem?.name || "Order item"}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-14 h-14 rounded-xl border border-[#e8e0d5] bg-[#FAF7F4] p-0.5 grid grid-cols-2 grid-rows-2 gap-0.5 shrink-0 overflow-hidden">
          {items.slice(0, 3).map((item, idx) => (
            <img
              key={idx}
              src={item.thumbnail || "/placeholder.png"}
              alt={item.name}
              className="w-full h-full object-cover rounded-[4px]"
            />
          ))}
          {items.length > 4 ? (
            <div className="w-full h-full rounded-[4px] bg-[#EFE7DD] text-[#2c2016] text-[10px] font-bold flex items-center justify-center">
              +{items.length - 3}
            </div>
          ) : (
            <img
              src={items[3]?.thumbnail || "/placeholder.png"}
              alt={items[3]?.name || "Item"}
              className="w-full h-full object-cover rounded-[4px]"
            />
          )}
        </div>
      )}

      {/* Status + Summary */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-semibold truncate ${
            isCancelled
              ? "text-[#c93b2b]"
              : isDelivered
              ? "text-emerald-700"
              : "text-[#1e1e1e]"
          }`}
        >
          {getOrderHeadline(order)}
        </p>
        <p className="text-xs text-gray-500 truncate mt-0.5">
          {firstItem?.name || `Order #${order?._id?.slice(-6).toUpperCase()}`}
          {extraCount > 0 ? ` + ${extraCount} more` : ""}
        </p>
        <p className="text-[11px] text-gray-400 mt-0.5">
          #{order?._id?.slice(-6).toUpperCase()} • ₹
          {Number(order?.totalAmount || 0).toLocaleString("en-IN")} •{" "}
          {order?.paymentMethod || "COD"}
        </p>
      </div>

      <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
    </Link>
  );
}
