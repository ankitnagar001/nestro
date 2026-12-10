"use client";

import client from "@/utils/helper";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function ProductBtn({ status, flag, id, lable }) {
  const router = useRouter();

  async function statusUpdate() {
    try {
      const res = await client.put(`/product/status/${id}`, { flag });
      if (res.data.success) {
        toast.success(res.data.message);
        router.refresh();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  }

  const isStock = flag === "stock";
  const labelText = status
    ? lable
    : isStock
    ? "Out of Stock"
    : lable;

  return (
    <button
      type="button"
      onClick={statusUpdate}
      title={`Click to toggle ${lable}`}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition cursor-pointer",
        status
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
          : isStock
          ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
          : "border-border bg-muted/60 text-muted-foreground hover:bg-accent hover:text-foreground"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full shrink-0",
          status
            ? "bg-emerald-500"
            : isStock
            ? "bg-rose-500"
            : "bg-muted-foreground/60"
        )}
      />
      <span>{labelText}</span>
    </button>
  );
}
