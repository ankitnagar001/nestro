"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { FiAlertTriangle, FiArrowLeft, FiRotateCcw } from "react-icons/fi";

export default function AdminError({ error, reset }) {
  useEffect(() => {
    console.error("Admin Error Boundary:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="admin-card rounded-2xl p-8 max-w-md w-full text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
          <FiAlertTriangle size={26} />
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-widest font-semibold text-rose-400">
            Admin Workspace Error
          </p>
          <h1 className="text-xl font-bold tracking-tight">
            Something went wrong
          </h1>
          <p className="text-xs admin-muted leading-relaxed">
            {error?.message ||
              "We ran into an unexpected problem loading this admin view."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 bg-amber-600 hover:bg-amber-500 text-white py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <FiRotateCcw size={14} />
            Try Again
          </button>
          <Link
            href="/admin"
            className="flex-1 admin-card-2 hover:border-amber-500/40 py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
          >
            <FiArrowLeft size={14} />
            Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
