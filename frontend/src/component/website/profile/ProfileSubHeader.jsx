"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ProfileSubHeader({
  title,
  subtitle = "",
  backHref = "/profile",
  backLabel = "Back",
  rightAction = null,
}) {
  return (
    <div className="bg-white border border-[#e8e0d5] rounded-2xl px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href={backHref}
          aria-label={backLabel}
          className="w-9 h-9 rounded-xl border border-[#e8e0d5] bg-[#FAF7F4] hover:bg-[#F0EBE3] text-[#1e1e1e] flex items-center justify-center shrink-0 transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-[#1e1e1e] truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-gray-500 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      {rightAction && <div className="shrink-0">{rightAction}</div>}
    </div>
  );
}
