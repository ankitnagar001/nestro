"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { endOfDay, startOfDay } from "date-fns";
import { Loader2, Search, X } from "lucide-react";
import { FaBoxOpen } from "react-icons/fa";
import { useSelector } from "react-redux";
import client from "@/utils/helper";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import ProfileSidebar from "@/component/website/profile/ProfileSidebar";
import ProfileSubHeader from "@/component/website/profile/ProfileSubHeader";
import OrderListRow from "@/component/website/orders/OrderListRow";

const STATUS_FILTERS = [
  "All",
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function MyOrdersPage() {
  const cartItems = useSelector((store) => store.cart?.items) || [];
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateRange, setDateRange] = useState(undefined);

  useEffect(() => {
    let active = true;
    client
      .get("/order/my-orders")
      .then((res) => {
        if (active && res.data?.success) {
          setOrders(res.data.orders || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "All" && o.orderStatus !== statusFilter) {
        return false;
      }
      if (dateRange?.from) {
        if (!o.createdAt) return false;
        const d = new Date(o.createdAt);
        const from = startOfDay(dateRange.from);
        const to = endOfDay(dateRange.to || dateRange.from);
        if (d < from || d > to) return false;
      }
      if (!q) return true;
      const itemNames = (o.items || [])
        .map((i) => i.name || "")
        .join(" ")
        .toLowerCase();
      return (
        o._id?.toLowerCase().includes(q) ||
        itemNames.includes(q) ||
        o.shippingAddress?.city?.toLowerCase().includes(q) ||
        o.orderStatus?.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, dateRange]);

  const hasFilters = Boolean(
    search || statusFilter !== "All" || dateRange?.from
  );

  return (
    <div className="min-h-screen bg-[#FAF7F4] py-6 sm:py-10 px-3 sm:px-6 font-inter">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ProfileSidebar bagCount={cartItems.length} />

          <main className="lg:col-span-9 space-y-4">
            <ProfileSubHeader
              title="My Orders"
              subtitle={`${filteredOrders.length} ${
                filteredOrders.length === 1 ? "order" : "orders"
              }`}
              backHref="/profile"
              backLabel="Back to Account"
            />

            <div className="bg-white border border-[#e8e0d5] rounded-2xl overflow-hidden">
              {/* Search + Date + Status Filters */}
              <div className="p-4 sm:p-5 border-b border-[#efe7dd] space-y-3.5">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search your order here"
                      className="w-full h-10 bg-[#FAF7F4] border border-[#e8e0d5] rounded-xl pl-10 pr-9 text-xs sm:text-sm text-[#1e1e1e] placeholder:text-gray-400 outline-none focus:border-[#8b5e3c] focus:bg-white transition"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                        className="text-gray-400 hover:text-gray-600 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <DateRangePicker
                    dateRange={dateRange}
                    onChange={setDateRange}
                    placeholder="Filter by date"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {STATUS_FILTERS.map((st) => {
                    const active = statusFilter === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition cursor-pointer ${
                          active
                            ? "bg-[#2c2016] text-white border-[#2c2016]"
                            : "bg-white text-gray-600 border-[#e8e0d5] hover:bg-[#FAF7F4]"
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="h-6 w-6 animate-spin text-[#8b5e3c]" />
                  <p className="text-xs text-gray-500">Loading your orders...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <FaBoxOpen className="mx-auto text-[#8b5e3c] mb-2" size={28} />
                  <p className="text-sm font-medium text-gray-700">
                    No orders found
                  </p>
                  <p className="text-xs text-gray-500 mt-1 mb-4">
                    {hasFilters
                      ? "Try clearing your search or status filter."
                      : "Explore curated furniture in our store and place your first order."}
                  </p>
                  {hasFilters ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDateRange(undefined);
                        setSearch("");
                        setStatusFilter("All");
                      }}
                      className="inline-block bg-[#8b5e3c] text-white px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  ) : (
                    <Link
                      href="/store"
                      className="inline-block bg-[#8b5e3c] text-white px-5 py-2.5 rounded-lg text-xs font-semibold"
                    >
                      Explore Store
                    </Link>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[#efe7dd]">
                  {filteredOrders.map((order) => (
                    <OrderListRow key={order._id} order={order} />
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
