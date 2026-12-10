"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function Pagination({ pages = 1 }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentPage = Number(searchParams.get("page")) || 1;
  const totalPages = Math.max(1, Number(pages) || 1);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`/store?${params.toString()}`);
  };

  if (totalPages <= 1) return null;

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="mx-auto text-center font-inter">
      <div className="text-[14px] flex gap-2 items-center justify-center">
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="w-9 h-9 border border-[#e8e0d5] bg-white flex items-center justify-center rounded-md hover:border-[#8b5e3c] disabled:opacity-40 cursor-pointer"
        >
          <FaChevronLeft size={12} />
        </button>

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => goToPage(num)}
            className={`border w-9 h-9 flex items-center justify-center rounded-md cursor-pointer transition ${
              currentPage === num
                ? "bg-[#8b5e3c] text-white border-[#8b5e3c]"
                : "border-[#e8e0d5] bg-white hover:border-[#8b5e3c] text-[#444]"
            }`}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="w-9 h-9 border border-[#e8e0d5] bg-white flex items-center justify-center rounded-md hover:border-[#8b5e3c] disabled:opacity-40 cursor-pointer"
        >
          <FaChevronRight size={12} />
        </button>
      </div>
    </div>
  );
}
