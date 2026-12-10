import Link from "next/link";
import { FiArrowLeft, FiCompass, FiShoppingBag } from "react-icons/fi";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#FAF7F4] text-[#2c2016] flex items-center justify-center px-5 py-16">
      <div className="max-w-xl w-full bg-white border border-[#e8dfd4] rounded-3xl p-8 sm:p-12 shadow-[0_20px_60px_rgba(44,32,22,0.06)] text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FAF7F4] border border-[#e8dfd4] text-[#8b5e3c] flex items-center justify-center mb-6">
          <FiCompass size={26} />
        </div>

        <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#8b5e3c]">
          404 · Page Not Found
        </p>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-3 text-[#2c2016]">
          We couldn&apos;t find that room
        </h1>

        <p className="text-sm sm:text-base text-[#6d5c4d] mt-3 max-w-md mx-auto leading-relaxed">
          The page or furniture piece you&apos;re looking for may have moved, been
          retired from our collection, or the URL might have a typo.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#2c2016] hover:bg-[#3f2e20] text-white px-6 py-3 rounded-xl text-sm font-semibold transition"
          >
            <FiArrowLeft size={16} />
            Back to Home
          </Link>
          <Link
            href="/store"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FAF7F4] hover:bg-[#f2ebe2] text-[#2c2016] border border-[#e2d6c7] px-6 py-3 rounded-xl text-sm font-semibold transition"
          >
            <FiShoppingBag size={16} />
            Explore Store
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-[#efe7dd] flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-medium text-[#7c6a5a]">
          <Link href="/store" className="hover:text-[#8b5e3c] transition">
            All Furniture
          </Link>
          <Link href="/shipping" className="hover:text-[#8b5e3c] transition">
            Shipping
          </Link>
          <Link href="/returns" className="hover:text-[#8b5e3c] transition">
            Returns
          </Link>
          <Link href="/contact" className="hover:text-[#8b5e3c] transition">
            Contact Us
          </Link>
        </div>
      </div>
    </main>
  );
}
