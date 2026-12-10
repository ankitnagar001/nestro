"use client";

import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];

  if (currentPage > 3) {
    pages.push("ellipsis-start");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis-end");
  }

  pages.push(totalPages);
  return pages;
}

export function TablePagination({
  currentPage,
  totalItems,
  pageSize = 8,
  onPageChange,
  className,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const pageNumbers = getPageNumbers(safePage, totalPages);

  if (totalItems === 0) return null;

  return (
    <div
      className={cn(
        "border-t border-border px-4 sm:px-6 py-3.5 flex items-center justify-between gap-2 bg-card",
        className
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={safePage <= 1}
        onClick={() => onPageChange(safePage - 1)}
        className="h-9 px-3.5 rounded-lg text-xs font-medium gap-1.5 shadow-2xs"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Previous
      </Button>

      <div className="hidden sm:flex items-center gap-1">
        {pageNumbers.map((item, idx) =>
          typeof item === "string" ? (
            <span
              key={`${item}-${idx}`}
              className="w-9 h-9 flex items-center justify-center text-xs text-muted-foreground select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={cn(
                "w-9 h-9 rounded-lg text-xs font-medium transition cursor-pointer flex items-center justify-center",
                item === safePage
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              {item}
            </button>
          )
        )}
      </div>

      <span className="sm:hidden text-xs text-muted-foreground font-medium">
        {safePage} / {totalPages}
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={safePage >= totalPages}
        onClick={() => onPageChange(safePage + 1)}
        className="h-9 px-3.5 rounded-lg text-xs font-medium gap-1.5 shadow-2xs"
      >
        Next
        <ArrowRight className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
