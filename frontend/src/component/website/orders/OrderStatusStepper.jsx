"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Check,
  Clock,
  Package,
  PackageCheck,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";

const STAGES = [
  {
    key: "Pending",
    label: "Order Placed",
    hint: "Awaiting confirmation",
    icon: Clock,
  },
  {
    key: "Confirmed",
    label: "Confirmed",
    hint: "Workshop inspection",
    icon: ShieldCheck,
  },
  {
    key: "Shipped",
    label: "Shipped",
    hint: "Out for delivery",
    icon: Truck,
  },
  {
    key: "Delivered",
    label: "Delivered",
    hint: "Setup complete",
    icon: PackageCheck,
  },
];

export default function OrderStatusStepper({
  status = "Pending",
  compact = false,
  updatedAt = null,
}) {
  if (status === "Cancelled") {
    const parsedDate = updatedAt ? new Date(updatedAt) : null;
    const cancelledDate =
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "2-digit",
            month: "short",
          })
        : null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex items-center gap-3.5 rounded-xl border border-[#e8e0d5] bg-white px-3.5 py-2.5"
      >
        <div className="relative w-10 h-10 rounded-lg bg-[#f3f4f6] border border-[#e5e7eb] flex items-center justify-center shrink-0">
          <Package className="h-5 w-5 text-[#6b7280]" strokeWidth={1.75} />
          <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-[#dc2626] text-white flex items-center justify-center ring-2 ring-white">
            <X className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#c93b2b] leading-tight">
            Order Cancelled
          </p>
          <p className="text-xs text-[#646970] mt-0.5">
            {cancelledDate
              ? `As per your request on ${cancelledDate}`
              : "As per your request"}
          </p>
        </div>
      </motion.div>
    );
  }

  const currentIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.key.toLowerCase() === status?.toLowerCase())
  );
  const progressPct = (currentIdx / (STAGES.length - 1)) * 100;

  return (
    <div className={compact ? "py-1" : "py-2"}>
      <div className="relative">
        {/* Track Background Line */}
        <div
          className={`hidden sm:block absolute left-[12%] right-[12%] ${
            compact ? "top-4" : "top-5"
          } h-1 rounded-full bg-[#ebe2d6] overflow-hidden`}
        >
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-[#8b5e3c] via-[#a36f47] to-emerald-600"
          />
        </div>

        {/* Desktop 4-Step Horizontal Row */}
        <div className="hidden sm:grid grid-cols-4 gap-2 relative z-10">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx < currentIdx || (status === "Delivered" && idx === currentIdx);
            const isActive = idx === currentIdx && status !== "Delivered";
            const isShippedActive = isActive && stage.key === "Shipped";

            return (
              <div
                key={stage.key}
                className="flex flex-col items-center text-center"
              >
                <div className="relative flex items-center justify-center">
                  {isActive && (
                    <motion.span
                      animate={{ scale: [1, 1.4, 1], opacity: [0.55, 0, 0.55] }}
                      transition={{
                        repeat: Infinity,
                        duration: 2,
                        ease: "easeInOut",
                      }}
                      className={`absolute inset-0 rounded-full ${
                        stage.key === "Shipped"
                          ? "bg-amber-500/40"
                          : "bg-[#8b5e3c]/40"
                      }`}
                    />
                  )}

                  <motion.div
                    initial={{ scale: 0.65, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      delay: idx * 0.08,
                    }}
                    className={`${
                      compact ? "w-8 h-8" : "w-10 h-10"
                    } rounded-full border-2 flex items-center justify-center transition-colors shadow-2xs ${
                      isCompleted
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : isActive
                        ? "bg-[#8b5e3c] border-[#8b5e3c] text-white"
                        : "bg-white border-[#ddd1c3] text-[#9c8c7c]"
                    }`}
                  >
                    {isCompleted && idx < currentIdx ? (
                      <Check className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
                    ) : isShippedActive ? (
                      <motion.div
                        animate={{ x: [-1.5, 2, -1.5] }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.4,
                          ease: "easeInOut",
                        }}
                      >
                        <Icon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
                      </motion.div>
                    ) : (
                      <Icon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
                    )}
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.08 }}
                  className="mt-2"
                >
                  <p
                    className={`text-xs font-semibold ${
                      isCompleted
                        ? "text-emerald-700"
                        : isActive
                        ? "text-[#8b5e3c]"
                        : "text-[#8b7d6f]"
                    }`}
                  >
                    {stage.label}
                  </p>
                  {!compact && (
                    <p className="text-[11px] text-[#7a6b5c] mt-0.5">
                      {stage.hint}
                    </p>
                  )}
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Mobile Compact Vertical Stepper */}
        <div className="sm:hidden space-y-2.5">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx < currentIdx || (status === "Delivered" && idx === currentIdx);
            const isActive = idx === currentIdx && status !== "Delivered";

            return (
              <motion.div
                key={stage.key}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.06 }}
                className="flex items-center gap-3"
              >
                <div className="relative flex items-center justify-center shrink-0">
                  {isActive && (
                    <motion.span
                      animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute inset-0 rounded-full bg-[#8b5e3c]/40"
                    />
                  )}
                  <div
                    className={`w-7 h-7 rounded-full border flex items-center justify-center ${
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
                    {stage.label}
                  </span>
                  <span className="text-[11px] text-[#7a6b5c]">
                    {isActive ? "In progress" : isCompleted ? "Done" : "Upcoming"}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
