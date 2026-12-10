"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HelpCircle, Loader2 } from "lucide-react";
import {
  FaBoxOpen,
  FaCheckCircle,
  FaChevronRight,
  FaLock,
  FaMapMarkerAlt,
  FaPhone,
  FaRegEnvelope,
  FaShieldAlt,
  FaShoppingBag,
  FaUser,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { emptyCart } from "@/redux/features/cartSlice";
import client from "@/utils/helper";
import ProfileSidebar from "@/component/website/profile/ProfileSidebar";
import OrderListRow from "@/component/website/orders/OrderListRow";

export default function ProfileClient({ initialUser }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const cartItems = useSelector((store) => store.cart?.items) || [];

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [enquiriesCount, setEnquiriesCount] = useState(0);

  useEffect(() => {
    let active = true;
    client
      .get("/order/my-orders")
      .then((res) => {
        if (active && res.data?.success) setOrders(res.data.orders || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    client
      .get("/contact/my-enquiries")
      .then((res) => {
        if (active && res.data?.success) {
          setEnquiriesCount((res.data.contacts || []).length);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      const res = await client.post("/user/logout");
      if (res.data.success) {
        localStorage.removeItem("cart");
        localStorage.removeItem("user");
        dispatch(emptyCart());
        toast.success("Logged out");
        router.push("/login");
        router.refresh();
      }
    } catch {
      toast.error("Logout failed");
    }
  };

  const savedAddresses = initialUser?.address || [];
  const defaultAddr =
    savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
  const fullAddress = defaultAddr
    ? `${defaultAddr.addressLine}, ${defaultAddr.city}, ${defaultAddr.state} - ${defaultAddr.pincode}`
    : null;

  const isAdmin = ["admin", "superadmin"].includes(
    initialUser?.role?.toLowerCase()
  );
  const initials = (initialUser?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAF7F4] py-6 sm:py-10 px-3 sm:px-6 font-inter">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Clean Account Header (No Logout Button Here) */}
        <div className="bg-white border border-[#e8e0d5] rounded-2xl p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#2c2016] text-white flex items-center justify-center text-base sm:text-lg font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-semibold text-[#1e1e1e] truncate">
                  {initialUser?.name || "Nestro Member"}
                </h1>
                {initialUser?.isVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <FaCheckCircle size={9} /> Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {initialUser?.email}
                {initialUser?.mobile ? ` • ${initialUser.mobile}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 bg-[#8b5e3c] hover:bg-[#734b2e] text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition"
              >
                <FaShieldAlt size={11} />
                Admin Panel
              </Link>
            )}
            <Link
              href="/store"
              className="border border-[#e8e0d5] hover:bg-[#FAF7F4] text-[#1e1e1e] px-3.5 py-2 rounded-xl text-xs font-medium transition"
            >
              Browse Store
            </Link>
          </div>
        </div>

        {/* 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ProfileSidebar bagCount={cartItems.length} />

          <main className="lg:col-span-9 space-y-5">
            {/* 2x2 Quick Shortcuts */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                href="/profile/orders"
                className="bg-white border border-[#e8e0d5] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 hover:border-[#8b5e3c] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#F5EDE4] text-[#8b5e3c] flex items-center justify-center shrink-0">
                    <FaBoxOpen size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1e1e] truncate">
                      Orders
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {orders.length} {orders.length === 1 ? "order" : "orders"}
                    </p>
                  </div>
                </div>
                <FaChevronRight size={11} className="text-gray-400 shrink-0" />
              </Link>

              <Link
                href="/profile/settings"
                className="bg-white border border-[#e8e0d5] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 hover:border-[#8b5e3c] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#F5EDE4] text-[#8b5e3c] flex items-center justify-center shrink-0">
                    <FaMapMarkerAlt size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1e1e] truncate">
                      Addresses
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {savedAddresses.length > 0
                        ? `${savedAddresses.length} saved`
                        : "Add address"}
                    </p>
                  </div>
                </div>
                <FaChevronRight size={11} className="text-gray-400 shrink-0" />
              </Link>

              <Link
                href="/profile/enquiries"
                className="bg-white border border-[#e8e0d5] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 hover:border-[#8b5e3c] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#F5EDE4] text-[#8b5e3c] flex items-center justify-center shrink-0">
                    <FaRegEnvelope size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1e1e] truncate">
                      Enquiries
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {enquiriesCount}{" "}
                      {enquiriesCount === 1 ? "ticket" : "tickets"}
                    </p>
                  </div>
                </div>
                <FaChevronRight size={11} className="text-gray-400 shrink-0" />
              </Link>

              <Link
                href="/cart"
                className="bg-white border border-[#e8e0d5] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 hover:border-[#8b5e3c] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#F5EDE4] text-[#8b5e3c] flex items-center justify-center shrink-0">
                    <FaShoppingBag size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1e1e] truncate">
                      Shopping Bag
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {cartItems.length}{" "}
                      {cartItems.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>
                <FaChevronRight size={11} className="text-gray-400 shrink-0" />
              </Link>
            </div>

            {/* Account Settings Links */}
            <div className="bg-white border border-[#e8e0d5] rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#efe7dd]">
                <h2 className="text-sm font-semibold text-[#1e1e1e]">
                  Account Settings
                </h2>
              </div>
              <div className="divide-y divide-[#efe7dd]">
                <MenuLinkRow
                  href="/profile/settings"
                  icon={<FaUser size={13} />}
                  title="Edit profile"
                  subtitle={
                    initialUser?.mobile
                      ? `${initialUser?.name} • ${initialUser.mobile}`
                      : initialUser?.name || "Update name & mobile"
                  }
                />
                <MenuLinkRow
                  href="/profile/settings"
                  icon={<FaMapMarkerAlt size={13} />}
                  title="Saved addresses"
                  subtitle={fullAddress || "No delivery address saved yet"}
                />
                <MenuLinkRow
                  href="/profile/security"
                  icon={<FaLock size={13} />}
                  title="Security & password"
                  subtitle="Change your account password"
                />
              </div>
            </div>

            {/* Recent Orders Snapshot */}
            <div className="bg-white border border-[#e8e0d5] rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#efe7dd] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#1e1e1e]">
                  Recent Orders
                </h2>
                <Link
                  href="/profile/orders"
                  className="text-xs font-semibold text-[#8b5e3c] hover:underline"
                >
                  View All
                </Link>
              </div>

              {ordersLoading ? (
                <div className="py-8 flex items-center justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-[#8b5e3c]" />
                </div>
              ) : orders.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-sm text-gray-600 mb-3">
                    You haven&apos;t placed any orders yet.
                  </p>
                  <Link
                    href="/store"
                    className="inline-block bg-[#8b5e3c] text-white px-5 py-2 rounded-lg text-xs font-semibold"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#efe7dd]">
                  {orders.slice(0, 2).map((order) => (
                    <OrderListRow key={order._id} order={order} />
                  ))}
                </div>
              )}
            </div>

            {/* Support & Info */}
            <div className="bg-white border border-[#e8e0d5] rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#efe7dd]">
                <h2 className="text-sm font-semibold text-[#1e1e1e]">
                  Support &amp; Information
                </h2>
              </div>
              <div className="divide-y divide-[#efe7dd]">
                <MenuLinkRow
                  href="/profile/enquiries"
                  icon={<FaRegEnvelope size={13} />}
                  title="My enquiries"
                  subtitle="Track replies on custom & support queries"
                />
                <MenuLinkRow
                  href="/contact"
                  icon={<FaPhone size={12} />}
                  title="Contact support"
                />
                <MenuLinkRow
                  href="/faq"
                  icon={<HelpCircle size={14} />}
                  title="FAQs, Shipping & Returns"
                />
              </div>
            </div>

            {/* Bottom Log out */}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full bg-white border border-[#e8e0d5] hover:bg-[#FAF7F4] text-[#8b5e3c] font-semibold py-3 rounded-xl text-sm transition cursor-pointer"
            >
              Log out
            </button>
          </main>
        </div>
      </div>
    </div>
  );
}

function MenuLinkRow({ href, icon, title, subtitle = "" }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF7F4] transition"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="w-8 h-8 rounded-full bg-[#F5EDE4] text-[#8b5e3c] flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#1e1e1e]">{title}</p>
          {subtitle && (
            <p className="text-xs text-gray-500 truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <FaChevronRight size={11} className="text-gray-400 shrink-0" />
    </Link>
  );
}
