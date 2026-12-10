import React from "react";

export default function StoreLoading() {
  return (
    <div className="w-[95%] max-w-7xl mx-auto my-6 animate-pulse">
      {/* Store Hero Skeleton */}
      <div className="h-[290px] sm:h-[260px] rounded-2xl bg-[#e8e0d5]/70" />

      <div className="flex flex-col lg:flex-row gap-6 mt-6 lg:mt-10">
        {/* Desktop Sidebar Skeleton */}
        <div className="hidden lg:block w-72 shrink-0 bg-white border border-[#e8e0d5] rounded-xl p-5 space-y-6 h-[520px]">
          <div className="h-5 w-24 bg-[#e8e0d5] rounded" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-4 w-full bg-[#e8e0d5]/70 rounded" />
            ))}
          </div>
          <div className="space-y-3 pt-4 border-t border-[#e8e0d5]">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-4 w-5/6 bg-[#e8e0d5]/70 rounded" />
            ))}
          </div>
        </div>

        {/* Right Products Area */}
        <div className="flex-1 min-w-0">
          {/* Sort Bar Skeleton */}
          <div className="h-14 bg-white border border-[#e8e0d5] rounded-xl px-5 flex items-center justify-between">
            <div className="h-4 w-28 bg-[#e8e0d5] rounded" />
            <div className="h-8 w-36 bg-[#e8e0d5] rounded" />
          </div>

          {/* 2-col Mobile / 3-col Desktop Cards Skeleton */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#e8e0d5] rounded-2xl overflow-hidden"
              >
                <div className="h-40 sm:h-56 bg-[#e8e0d5]/70" />
                <div className="p-3 sm:p-4 space-y-2">
                  <div className="h-3 w-16 bg-[#e8e0d5] rounded" />
                  <div className="h-4 w-3/4 bg-[#e8e0d5] rounded" />
                  <div className="h-4 w-1/2 bg-[#e8e0d5] rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
