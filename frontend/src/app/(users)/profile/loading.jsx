import React from "react";
import { Loader2 } from "lucide-react";

export default function ProfileLoading() {
  return (
    <div className="min-h-[65vh] bg-[#FAF7F4] flex flex-col items-center justify-center gap-3 px-4 font-inter">
      <Loader2 className="h-8 w-8 animate-spin text-[#8b5e3c]" />
      <p className="text-xs uppercase tracking-[2px] text-[#6d5c4d]">
        Loading...
      </p>
    </div>
  );
}
