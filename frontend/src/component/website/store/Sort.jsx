"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";

export default function Sort({ total = 0 }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentSort = searchParams.get("sort") || "newest";

  const activeCategory = searchParams.get("category")?.split(",").filter(Boolean) || [];
  const activeRoom = searchParams.get("room")?.split(",").filter(Boolean) || [];
  const activeSearch = searchParams.get("search") || "";
  const activeMin = searchParams.get("min");
  const activeMax = searchParams.get("max");
  const activeStock = searchParams.get("stock");

  const handleSort = (value) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", value);
    params.delete("page");
    router.push(`/store?${params.toString()}`);
  };

  const removeFilterChip = (key, val) => {
    const params = new URLSearchParams(searchParams.toString());
    if (key === "price") {
      params.delete("min");
      params.delete("max");
    } else if (val && (key === "category" || key === "room")) {
      const updated = (params.get(key)?.split(",") || []).filter((x) => x !== val);
      if (updated.length > 0) params.set(key, updated.join(","));
      else params.delete(key);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/store?${params.toString()}`);
  };

  return (
    <div className="px-4 sm:px-5 py-4 bg-white rounded-xl border border-[#e8e0d5] font-inter">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
        {/* Products Count */}
        <div className="text-[14px] flex items-center gap-1.5">
          <span className="font-semibold text-[#1e1e1e]">{total}</span>
          <span className="text-[#6b7280] text-[13px]">
            {total === 1 ? "product found" : "products found"}
          </span>
        </div>

        {/* Filters + Sort */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
          {/* Active Filter Tags */}
          <div className="flex flex-wrap gap-2">
            {activeCategory.map((c) => (
              <button
                key={`cat-${c}`}
                type="button"
                onClick={() => removeFilterChip("category", c)}
                className="bg-[#f5ede4] rounded-full py-1 px-3 text-[#8b5e3c] text-[12px] cursor-pointer hover:bg-[#e8d9c8]"
              >
                {c} ×
              </button>
            ))}
            {activeRoom.map((r) => (
              <button
                key={`room-${r}`}
                type="button"
                onClick={() => removeFilterChip("room", r)}
                className="bg-[#f5ede4] rounded-full py-1 px-3 text-[#8b5e3c] text-[12px] cursor-pointer hover:bg-[#e8d9c8]"
              >
                {r} ×
              </button>
            ))}
            {(activeMin || activeMax) && (
              <button
                type="button"
                onClick={() => removeFilterChip("price")}
                className="bg-[#f5ede4] rounded-full py-1 px-3 text-[#8b5e3c] text-[12px] cursor-pointer hover:bg-[#e8d9c8]"
              >
                ₹{activeMin || 0} - ₹{activeMax || "∞"} ×
              </button>
            )}
            {activeStock && (
              <button
                type="button"
                onClick={() => removeFilterChip("stock")}
                className="bg-[#f5ede4] rounded-full py-1 px-3 text-[#8b5e3c] text-[12px] cursor-pointer hover:bg-[#e8d9c8]"
              >
                In Stock ×
              </button>
            )}
            {activeSearch && (
              <button
                type="button"
                onClick={() => removeFilterChip("search")}
                className="bg-[#f5ede4] rounded-full py-1 px-3 text-[#8b5e3c] text-[12px] cursor-pointer hover:bg-[#e8d9c8]"
              >
                &ldquo;{activeSearch}&rdquo; ×
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <select
            value={currentSort}
            onChange={(e) => handleSort(e.target.value)}
            className="w-full sm:w-auto outline-none border px-3 py-2 text-[13px] rounded-md bg-[#fafaf9] border-[#e8e0d5] cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="featured">Sort: Featured</option>
            <option value="asc">Price: Low to High</option>
            <option value="desc">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
}