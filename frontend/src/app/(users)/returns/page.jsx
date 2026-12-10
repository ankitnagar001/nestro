import Link from "next/link";
import React from "react";
import { FaUndoAlt, FaCheckCircle, FaWallet } from "react-icons/fa";

export default function ReturnsPage() {
  return (
    <div className="bg-[#FAF7F4] min-h-screen py-10 px-4 sm:px-6 font-inter">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="bg-[#2c2016] text-white rounded-2xl p-6 sm:p-10">
          <p className="uppercase text-[11px] tracking-[2px] text-[#c6a27e]">
            Customer Promise
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold mt-2">
            Returns, Refunds &amp; Exchanges
          </h1>
          <p className="text-sm text-white/70 mt-3 max-w-2xl">
            Shop with peace of mind. If something isn&apos;t right for your space, we make returns effortless.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#e8e0d5] rounded-2xl p-5 space-y-2">
            <FaUndoAlt className="text-[#8b5e3c]" size={20} />
            <h2 className="font-semibold text-[#1e1e1e]">30-Day Return Window</h2>
            <p className="text-xs sm:text-sm text-gray-600">
              Initiate a return or exchange within 30 days of delivery for eligible standard items.
            </p>
          </div>
          <div className="bg-white border border-[#e8e0d5] rounded-2xl p-5 space-y-2">
            <FaCheckCircle className="text-[#8b5e3c]" size={20} />
            <h2 className="font-semibold text-[#1e1e1e]">Free Damage Replacement</h2>
            <p className="text-xs sm:text-sm text-gray-600">
              Any transit damage or manufacturing defect reported within 48 hours is replaced free of charge.
            </p>
          </div>
          <div className="bg-white border border-[#e8e0d5] rounded-2xl p-5 space-y-2">
            <FaWallet className="text-[#8b5e3c]" size={20} />
            <h2 className="font-semibold text-[#1e1e1e]">5–7 Day Refunds</h2>
            <p className="text-xs sm:text-sm text-gray-600">
              Refunds are processed to your original payment method within 5–7 business days after pickup.
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#e8e0d5] rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-lg font-semibold text-[#1e1e1e]">Return Guidelines</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Returned furniture must be unused, unwashed, and in original condition with tags and packaging where applicable.</li>
            <li>Custom-made or personalized upholstery pieces are non-returnable unless damaged on arrival.</li>
            <li>To schedule a return pickup, share your Order ID via our{" "}
              <Link href="/contact" className="text-[#8b5e3c] underline">
                Contact page
              </Link>
              .
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
