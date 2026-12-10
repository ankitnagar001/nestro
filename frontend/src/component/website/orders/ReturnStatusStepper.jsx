"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Package,
  RotateCcw,
  Truck,
  Wallet,
  X,
} from "lucide-react";

const RETURN_STEPS = [
  {
    key: "Return Requested",
    label: "Return Requested",
    hint: "Request logged",
    icon: RotateCcw,
  },
  {
    key: "Return Approved",
    label: "Approved",
    hint: "Verified by team",
    icon: ClipboardCheck,
  },
  {
    key: "Pickup Scheduled",
    label: "Pickup Scheduled",
    hint: "Partner assigned",
    icon: Truck,
  },
  {
    key: "Picked Up",
    label: "Picked Up",
    hint: "In return transit",
    icon: CheckCircle2,
  },
  {
    key: "Refunded",
    label: "Refunded",
    hint: "Amount settled",
    icon: Wallet,
  },
];

export default function ReturnStatusStepper({ returnInfo }) {
  const status = returnInfo?.status;
  if (!status || status === "None") return null;

  if (status === "Rejected") {
    return (
      <div className="flex items-center gap-3.5 rounded-xl border border-[#e8e0d5] bg-white px-3.5 py-2.5">
        <div className="relative w-10 h-10 rounded-lg bg-[#f3f4f6] border border-[#e5e7eb] flex items-center justify-center shrink-0">
          <Package className="h-5 w-5 text-[#6b7280]" strokeWidth={1.75} />
          <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-[#dc2626] text-white flex items-center justify-center ring-2 ring-white">
            <X className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#c93b2b] leading-tight">
            Return Request Rejected
          </p>
          <p className="text-xs text-[#646970] mt-0.5">
            {returnInfo?.reason
              ? `Reason: ${returnInfo.reason}`
              : "Contact support for further details"}
          </p>
        </div>
      </div>
    );
  }

  const currentIdx = Math.max(
    0,
    RETURN_STEPS.findIndex((s) => s.key.toLowerCase() === status.toLowerCase())
  );
  const progressPct = (currentIdx / (RETURN_STEPS.length - 1)) * 100;

  return (
    <div className="py-2 space-y-4">
      {/* Desktop 5-Step Return Progress */}
      <div className="relative">
        <div className="hidden sm:block absolute left-[10%] right-[10%] top-4.5 h-1 rounded-full bg-[#ebe2d6] overflow-hidden">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-[#8b5e3c] to-emerald-600"
          />
        </div>

        <div className="hidden sm:grid grid-cols-5 gap-2 relative z-10">
          {RETURN_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted =
              idx < currentIdx || (status === "Refunded" && idx === currentIdx);
            const isActive = idx === currentIdx && status !== "Refunded";

            return (
              <div key={step.key} className="flex flex-col items-center text-center">
                <div className="relative flex items-center justify-center">
                  {isActive && (
                    <motion.span
                      animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{
                        repeat: Infinity,
                        duration: 2,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-0 rounded-full bg-[#8b5e3c]/40"
                    />
                  )}
                  <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      delay: idx * 0.06,
                    }}
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center shadow-2xs ${
                      isCompleted
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : isActive
                        ? "bg-[#8b5e3c] border-[#8b5e3c] text-white"
                        : "bg-white border-[#ddd1c3] text-[#9c8c7c]"
                    }`}
                  >
                    {isCompleted && idx < currentIdx ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </motion.div>
                </div>
                <p
                  className={`mt-2 text-[11px] font-semibold ${
                    isCompleted
                      ? "text-emerald-700"
                      : isActive
                      ? "text-[#8b5e3c]"
                      : "text-[#8b7d6f]"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[10px] text-[#7a6b5c] mt-0.5">{step.hint}</p>
              </div>
            );
          })}
        </div>

        {/* Mobile Compact Vertical Return Stepper */}
        <div className="sm:hidden space-y-2.5">
          {RETURN_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted =
              idx < currentIdx || (status === "Refunded" && idx === currentIdx);
            const isActive = idx === currentIdx && status !== "Refunded";

            return (
              <div key={step.key} className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 ${
                    isCompleted
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : isActive
                      ? "bg-[#8b5e3c] border-[#8b5e3c] text-white"
                      : "bg-white border-[#ddd1c3] text-[#9c8c7c]"
                  }`}
                >
                  {isCompleted && idx < currentIdx ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                </div>
                <div className="flex-1 flex items-center justify-between text-xs">
                  <span
                    className={`font-semibold ${
                      isCompleted
                        ? "text-emerald-700"
                        : isActive
                        ? "text-[#8b5e3c]"
                        : "text-[#8b7d6f]"
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="text-[11px] text-[#7a6b5c]">
                    {isActive ? "In progress" : isCompleted ? "Done" : "Upcoming"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {returnInfo?.reason && (
        <div className="rounded-xl bg-[#FAF7F4] border border-[#e8e0d5] px-3.5 py-2.5 text-xs space-y-1">
          <p className="text-gray-500">
            Return Reason:{" "}
            <span className="font-medium text-[#1e1e1e]">
              {returnInfo.reason}
            </span>
          </p>
          {returnInfo.comments && (
            <p className="text-gray-500">
              Note:{" "}
              <span className="text-[#1e1e1e]">{returnInfo.comments}</span>
            </p>
          )}
          {returnInfo.refundMethod && (
            <p className="text-gray-500">
              Refund To:{" "}
              <span className="font-medium text-[#1e1e1e]">
                {returnInfo.refundMethod === "UPI" && returnInfo.upiId
                  ? `UPI (${returnInfo.upiId})`
                  : returnInfo.refundMethod === "Bank Transfer" &&
                    returnInfo.accountNumber
                  ? `${returnInfo.accountHolderName} • A/C ****${String(
                      returnInfo.accountNumber
                    ).slice(-4)} (${returnInfo.ifscCode})`
                  : "Original Payment Method"}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
