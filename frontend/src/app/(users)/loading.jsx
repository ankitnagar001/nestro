import React from "react";

export default function HomeLoading() {
  return (
    <div className="w-[96%] max-w-7xl mx-auto pt-5 pb-16 space-y-12 animate-pulse">
      {/* Hero Skeleton */}
      <div className="w-full h-[380px] sm:h-[420px] lg:h-[440px] rounded-2xl bg-[#e8e0d5]/70" />

      {/* Categories Skeleton */}
      <div>
        <div className="h-3 w-20 bg-[#e8e0d5] rounded mb-2" />
        <div className="h-6 w-44 bg-[#e8e0d5] rounded mb-5" />
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-8 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className={`flex flex-col items-center gap-2 ${
                i >= 3 ? "hidden sm:flex" : ""
              } ${i >= 6 ? "sm:hidden lg:flex" : ""}`}
            >
              <div className="w-16 h-16 sm:w-22 sm:h-22 rounded-full bg-[#e8e0d5]/80" />
              <div className="h-3 w-14 bg-[#e8e0d5] rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Best Sellers Skeleton (2 cols mobile, 4 cols desktop) */}
      <div>
        <div className="h-3 w-28 bg-[#e8e0d5] rounded mb-2" />
        <div className="flex justify-between items-center mb-5">
          <div className="h-7 w-40 bg-[#e8e0d5] rounded" />
          <div className="h-4 w-16 bg-[#e8e0d5] rounded" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`bg-white border border-[#e8e0d5] rounded-xl overflow-hidden ${
                i === 2 ? "hidden sm:block" : ""
              } ${i === 3 ? "hidden lg:block" : ""}`}
            >
              <div className="h-40 sm:h-52 bg-[#e8e0d5]/70" />
              <div className="p-3 space-y-2">
                <div className="h-3 w-16 bg-[#e8e0d5] rounded" />
                <div className="h-4 w-3/4 bg-[#e8e0d5] rounded" />
                <div className="h-4 w-1/2 bg-[#e8e0d5] rounded" />
                <div className="h-8 w-full bg-[#e8e0d5]/60 rounded-lg mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Just Landed Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="h-[340px] rounded-2xl bg-[#e8e0d5]/70" />
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="h-[160px] rounded-xl bg-[#e8e0d5]/60" />
          <div className="h-[160px] rounded-xl bg-[#e8e0d5]/60" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="h-[160px] rounded-xl bg-[#e8e0d5]/60" />
          <div className="h-[160px] rounded-xl bg-[#e8e0d5]/60" />
        </div>
      </div>
    </div>
  );
}
