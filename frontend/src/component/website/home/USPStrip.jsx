import React from "react";
import { FaTruck, FaUndo, FaShieldAlt, FaHeadset } from "react-icons/fa";

const usps = [
  { Icon: FaTruck, title: "Free Shipping", subtitle: "On orders above ₹50,000" },
  { Icon: FaUndo, title: "30-Day Returns", subtitle: "Hassle-free returns" },
  { Icon: FaShieldAlt, title: "Secure Payment", subtitle: "100% protected checkout" },
  { Icon: FaHeadset, title: "Expert Support", subtitle: "Mon – Sat assistance" },
];

export default function USPStrip() {
  return (
    <section className="bg-white border border-[#e8e0d5] rounded-2xl p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {usps.map(({ Icon, title, subtitle }) => (
          <div key={title} className="flex flex-col items-center text-center gap-2">
            <div className="w-12 h-12 rounded-full bg-[#F0EBE3] flex items-center justify-center text-[#8b5e3c]">
              <Icon size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1e1e1e]">{title}</p>
              <p className="text-xs text-[#6b7280]">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
