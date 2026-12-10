"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function SidebarContent({ category = [], rooms = [] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedCategories = searchParams.get("category")?.split(",").filter(Boolean) || [];
  const selectedRooms = searchParams.get("room")?.split(",").filter(Boolean) || [];
  const selectedStock = searchParams.get("stock") || "";

  const [minPrice, setMinPrice] = useState(searchParams.get("min") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("max") || "");

  useEffect(() => {
    setMinPrice(searchParams.get("min") || "");
    setMaxPrice(searchParams.get("max") || "");
  }, [searchParams]);

  const toggleMultiParam = (key, slug) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = params.get(key)?.split(",").filter(Boolean) || [];
    const updated = current.includes(slug)
      ? current.filter((v) => v !== slug)
      : [...current, slug];

    if (updated.length > 0) {
      params.set(key, updated.join(","));
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/store?${params.toString()}`);
  };

  const applyPrice = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice) params.set("min", minPrice);
    else params.delete("min");
    if (maxPrice) params.set("max", maxPrice);
    else params.delete("max");
    params.delete("page");
    router.push(`/store?${params.toString()}`);
  };

  const toggleStock = (checked) => {
    const params = new URLSearchParams(searchParams.toString());
    if (checked) params.set("stock", "inStock");
    else params.delete("stock");
    params.delete("page");
    router.push(`/store?${params.toString()}`);
  };

  const clearAll = () => {
    setMinPrice("");
    setMaxPrice("");
    router.push("/store");
  };

  return (
    <aside className="w-full pb-6 pt-4 rounded-xl border border-[#e8e0d5] bg-white lg:sticky lg:top-20">
      <div className="flex justify-between items-center px-5 pb-4 mb-5 border-b border-[#e8e0d5] font-inter text-[14px]">
        <p className="font-semibold text-[#1e1e1e]">Filters</p>
        <button
          type="button"
          onClick={clearAll}
          className="cursor-pointer text-xs text-[#8b5e3c] hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* Category */}
      <FilterGroup label="Category">
        {category.map((item) => (
          <CheckboxRow
            key={item._id}
            name={item.name}
            checked={selectedCategories.includes(item.slug)}
            onChange={() => toggleMultiParam("category", item.slug)}
          />
        ))}
      </FilterGroup>

      {/* Room */}
      <FilterGroup label="Room">
        {rooms.map((item) => (
          <CheckboxRow
            key={item._id}
            name={item.name}
            checked={selectedRooms.includes(item.slug)}
            onChange={() => toggleMultiParam("room", item.slug)}
          />
        ))}
      </FilterGroup>

      {/* Availability */}
      <FilterGroup label="Availability">
        <CheckboxRow
          name="In Stock Only"
          checked={selectedStock === "inStock"}
          onChange={(e) => toggleStock(e.target.checked)}
        />
      </FilterGroup>

      {/* Price */}
      <FilterGroup label="Price Range (₹)">
        <div className="flex gap-2 px-5 items-center">
          <input
            type="number"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-1/2 border border-[#e8e0d5] rounded p-2 text-xs outline-none focus:border-[#8b5e3c]"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-1/2 border border-[#e8e0d5] rounded p-2 text-xs outline-none focus:border-[#8b5e3c]"
          />
        </div>

        <div className="flex justify-center gap-3 mt-4 px-5 text-xs">
          <button
            type="button"
            onClick={applyPrice}
            className="flex-1 bg-[#8b5e3c] text-white py-2 rounded cursor-pointer hover:opacity-90 transition"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="flex-1 border border-[#e8e0d5] text-[#444] py-2 rounded cursor-pointer hover:bg-[#fafaf9]"
          >
            Reset
          </button>
        </div>
      </FilterGroup>
    </aside>
  );
}

function FilterGroup({ label, children }) {
  return (
    <div className="mb-5">
      <p className="px-5 text-xs uppercase tracking-[1px] font-semibold text-[#1e1e1e] mb-2.5 font-inter">
        {label}
      </p>
      {children}
    </div>
  );
}

function CheckboxRow({ name, checked, onChange }) {
  return (
    <label className="flex justify-between items-center px-5 py-1.5 cursor-pointer hover:bg-[#faf8f5] transition">
      <div className="flex items-center gap-2.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="w-4 h-4 accent-[#8B5E3C] cursor-pointer"
        />
        <span className="text-[13px] text-[#444] break-words">{name}</span>
      </div>
    </label>
  );
}