"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  FaBoxOpen,
  FaEdit,
  FaLock,
  FaRegEnvelope,
  FaShoppingBag,
  FaUser,
} from "react-icons/fa";

const NAV_ITEMS = [
  { href: "/profile", label: "Account Overview", icon: FaUser, exact: true },
  { href: "/profile/orders", label: "My Orders", icon: FaBoxOpen },
  { href: "/profile/enquiries", label: "My Enquiries", icon: FaRegEnvelope },
  { href: "/profile/settings", label: "Profile & Addresses", icon: FaEdit },
  { href: "/profile/security", label: "Security", icon: FaLock },
];

export default function ProfileSidebar({ bagCount = 0 }) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#e8e0d5] rounded-2xl p-3 sticky top-20">
      <div className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname?.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition ${
                active
                  ? "bg-[#F5EDE4] text-[#8b5e3c]"
                  : "text-gray-600 hover:bg-[#FAF7F4]"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={13} />
                {item.label}
              </span>
              <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            </Link>
          );
        })}

        <Link
          href="/cart"
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-[#FAF7F4] transition"
        >
          <span className="flex items-center gap-3">
            <FaShoppingBag size={13} />
            Shopping Bag ({bagCount})
          </span>
          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
        </Link>
      </div>
    </aside>
  );
}
