import Link from "next/link";
import { FiArrowLeft, FiCompass, FiGrid } from "react-icons/fi";

export default function AdminNotFound() {
  return (
    <div className="min-h-[72vh] flex items-center justify-center p-6">
      <div className="admin-card rounded-2xl p-8 sm:p-10 max-w-lg w-full text-center space-y-5 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
          <FiCompass size={26} />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full admin-card-2 text-[11px] font-mono tracking-widest admin-muted">
            ERROR 404
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Admin route not found
          </h1>
          <p className="text-xs sm:text-sm admin-muted max-w-sm mx-auto leading-relaxed">
            The admin resource or item you requested does not exist, may have been
            removed, or its URL changed.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/admin"
            className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition"
          >
            <FiGrid size={14} />
            Back to Overview
          </Link>
          <Link
            href="/admin/products"
            className="admin-card-2 hover:border-amber-500/40 px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition"
          >
            <FiArrowLeft size={14} />
            Manage Products
          </Link>
        </div>
      </div>
    </div>
  );
}
