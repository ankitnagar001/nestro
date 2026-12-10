import React from "react";

export default function ProductDetailsLoading() {
  return (
    <div className="bg-[#FAF7F4] min-h-screen">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-10 animate-pulse">
        {/* Breadcrumb */}
        <div className="flex justify-between items-center">
          <div className="h-4 w-56 bg-[#e8e0d5] rounded" />
          <div className="h-4 w-14 bg-[#e8e0d5] rounded" />
        </div>

        {/* Main 2-col */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          <div className="lg:col-span-6 space-y-3">
            <div className="h-[320px] sm:h-[440px] lg:h-[500px] rounded-xl bg-[#e8e0d5]/70" />
            <div className="flex gap-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[#e8e0d5]/70" />
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-xl border border-[#e8e0d5] p-5 space-y-4">
              <div className="h-4 w-28 bg-[#e8e0d5] rounded" />
              <div className="h-7 w-3/4 bg-[#e8e0d5] rounded" />
              <div className="h-7 w-1/2 bg-[#e8e0d5] rounded" />
              <div className="grid grid-cols-2 gap-3 pt-4">
                <div className="h-11 bg-[#e8e0d5]/70 rounded-lg" />
                <div className="h-11 bg-[#e8e0d5]/70 rounded-lg" />
              </div>
            </div>
            <div className="bg-white rounded-xl border border-[#e8e0d5] p-5 space-y-3">
              <div className="h-4 w-36 bg-[#e8e0d5] rounded" />
              <div className="h-10 w-full bg-[#e8e0d5]/60 rounded-lg" />
              <div className="h-4 w-5/6 bg-[#e8e0d5]/60 rounded" />
              <div className="h-4 w-2/3 bg-[#e8e0d5]/60 rounded" />
            </div>
          </div>
        </div>

        {/* Similar Products Skeleton */}
        <div>
          <div className="h-6 w-40 bg-[#e8e0d5] rounded mb-4" />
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
                  <div className="h-8 w-full bg-[#e8e0d5]/60 rounded-lg mt-2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
