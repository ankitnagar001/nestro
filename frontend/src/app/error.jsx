"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { FiAlertCircle, FiHome, FiRotateCcw } from "react-icons/fi";

export default function StorefrontError({ error, reset }) {
  useEffect(() => {
    console.error("Storefront Error Boundary:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#FAF7F4] text-[#2c2016] flex items-center justify-center px-5 py-16">
      <div className="max-w-md w-full bg-white border border-[#e8dfd4] rounded-3xl p-8 sm:p-10 shadow-[0_20px_60px_rgba(44,32,22,0.06)] text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
          <FiAlertCircle size={26} />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#8b5e3c]">
            Unexpected Error
          </p>
          <h1 className="text-2xl font-bold tracking-tight">
            Something interrupted this page
          </h1>
          <p className="text-sm text-[#6d5c4d] leading-relaxed">
            {error?.message ||
              "We encountered a temporary issue while loading this page."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 bg-[#2c2016] hover:bg-[#3f2e20] text-white py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <FiRotateCcw size={15} />
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 bg-[#FAF7F4] hover:bg-[#f2ebe2] border border-[#e2d6c7] text-[#2c2016] py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
          >
            <FiHome size={15} />
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
