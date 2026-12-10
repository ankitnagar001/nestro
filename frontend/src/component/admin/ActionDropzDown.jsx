"use client";

import client from "@/utils/helper";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit2, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ActionDropdown({
  module,
  id,
  veiw,
  editPath,
  showEdit = true,
}) {
  const router = useRouter();

  async function deleteHandler() {
    if (!confirm("Are you sure you want to delete this item?")) return;
    try {
      const res = await client.delete(`/${module}/delete/${id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        router.refresh();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  }

  return (
    <div className="inline-flex items-center gap-1">
      {veiw && (
        <Link
          href={`/admin/${veiw}/veiw/${id}`}
          className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-sky-500 transition"
          title="View"
        >
          <Eye className="h-4 w-4" />
        </Link>
      )}

      {showEdit && (
        <Link
          href={editPath || `/admin/${module}/edit/${id}`}
          className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-emerald-500 transition"
          title="Edit"
        >
          <Edit2 className="h-4 w-4" />
        </Link>
      )}

      <button
        type="button"
        onClick={deleteHandler}
        className="p-2 rounded-lg text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 transition cursor-pointer"
        title="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
