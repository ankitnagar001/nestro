"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { endOfDay, format, startOfDay } from "date-fns";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Download,
  IndianRupee,
  Layers,
  Mail,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STATUS_BADGE = {
  Pending: "warning",
  Confirmed: "info",
  Processing: "info",
  Shipped: "secondary",
  Delivered: "success",
  Cancelled: "destructive",
};

const formatINR = (num) =>
  `₹${Number(num || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export default function DashboardClient({
  user,
  products = [],
  categories = [],
  rooms = [],
  users = [],
  orders = [],
  contacts = [],
}) {
  const [dateRange, setDateRange] = useState(undefined);
  const [now, setNow] = useState(() => new Date());
  const [insightTab, setInsightTab] = useState("performance");
  const [taskTab, setTaskTab] = useState("active");
  const [taskInput, setTaskInput] = useState("");
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("nestro_admin_tasks");
        if (saved) {
          setTasks(JSON.parse(saved));
        } else {
          setTasks([
            { id: "t-1", text: "Review pending customer orders", done: false },
            { id: "t-2", text: "Restock low-inventory furniture SKUs", done: false },
          ]);
        }
      } catch {
        setTasks([]);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const persistTasks = (next) => {
    setTasks(next);
    try {
      localStorage.setItem("nestro_admin_tasks", JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const addTask = (e) => {
    e.preventDefault();
    const text = taskInput.trim();
    if (!text) return;
    persistTasks([{ id: `t-${Date.now()}`, text, done: false }, ...tasks]);
    setTaskInput("");
  };

  const toggleTask = (id) => {
    persistTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id) => {
    persistTasks(tasks.filter((t) => t.id !== id));
  };

  const filteredOrders = useMemo(() => {
    if (!dateRange?.from) return orders;
    const fromDate = startOfDay(dateRange.from);
    const toDate = endOfDay(dateRange.to || dateRange.from);
    return orders.filter((o) => {
      if (!o.createdAt) return false;
      const d = new Date(o.createdAt);
      return d >= fromDate && d <= toDate;
    });
  }, [orders, dateRange]);

  const orderDates = useMemo(() => {
    return orders
      .filter((o) => Boolean(o.createdAt))
      .map((o) => startOfDay(new Date(o.createdAt)));
  }, [orders]);

  const metrics = useMemo(() => {
    const nonCancelled = filteredOrders.filter(
      (o) => o.orderStatus !== "Cancelled"
    );
    const revenue = nonCancelled.reduce(
      (sum, o) => sum + Number(o.totalAmount || 0),
      0
    );
    const deliveredCount = filteredOrders.filter(
      (o) => o.orderStatus === "Delivered"
    ).length;
    const activeOrderCount = filteredOrders.filter(
      (o) => o.orderStatus !== "Cancelled"
    ).length;
    const fulfillmentRate =
      activeOrderCount > 0
        ? Math.round((deliveredCount / activeOrderCount) * 100)
        : 0;

    const totalProducts = products.length;
    const inStockProducts = products.filter((p) => Boolean(p.stock)).length;
    const stockHealth =
      totalProducts > 0
        ? Math.round((inStockProducts / totalProducts) * 100)
        : 0;

    const totalUsers = users.length;
    const verifiedUsers = users.filter((u) => u.isVerified).length;
    const verifiedRate =
      totalUsers > 0 ? Math.round((verifiedUsers / totalUsers) * 100) : 0;

    const avgScore = Math.round(
      ((fulfillmentRate || 0) + (stockHealth || 0) + (verifiedRate || 0)) / 3
    );

    const lowStock = products
      .filter((p) => !p.stock || (typeof p.stock === "number" && p.stock <= 5))
      .slice(0, 5);

    const pendingEnquiries = contacts.filter(
      (c) => c.status !== "Resolved"
    ).length;

    return {
      revenue,
      orderCount: filteredOrders.length,
      deliveredCount,
      fulfillmentRate,
      totalProducts,
      inStockProducts,
      stockHealth,
      totalUsers,
      verifiedUsers,
      verifiedRate,
      avgScore,
      lowStock,
      pendingEnquiries,
    };
  }, [filteredOrders, products, users, contacts]);

  const statusBreakdown = useMemo(() => {
    const statuses = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];
    const total = Math.max(filteredOrders.length, 1);
    return statuses.map((s) => {
      const count = filteredOrders.filter((o) => o.orderStatus === s).length;
      return { status: s, count, pct: Math.round((count / total) * 100) };
    });
  }, [filteredOrders]);

  const categoryBreakdown = useMemo(() => {
    const counts = new Map();
    products.forEach((p) => {
      const catName = p?.categoryId?.name || "Uncategorized";
      counts.set(catName, (counts.get(catName) || 0) + 1);
    });
    const list = Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    const maxCount = Math.max(list[0]?.count || 1, 1);
    return list.map((item) => ({
      ...item,
      pct: Math.round((item.count / maxCount) * 100),
    }));
  }, [products]);

  const exportOverviewCSV = () => {
    const rows = [
      ["Order ID", "Customer", "Email", "Status", "Payment", "Total", "Date"],
      ...filteredOrders.map((o) => [
        o._id || "",
        `${o.shippingAddress?.firstName || ""} ${
          o.shippingAddress?.lastName || ""
        }`.trim() ||
          o.shippingAddress?.fullName ||
          o.userId?.name ||
          "Customer",
        o.shippingAddress?.email || o.userId?.email || "",
        o.orderStatus || "",
        o.paymentMethod || "",
        o.totalAmount || 0,
        o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : "",
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nestro-overview.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Rise and shine" : hour < 17 ? "Good afternoon" : "Good evening";
  const timeStr = format(now, "hh:mm a");
  const dateStr = format(now, "EEEE, MMMM d, yyyy");

  const activeTasks = tasks.filter((t) => !t.done);
  const completedTasks = tasks.filter((t) => t.done);
  const visibleTasks = taskTab === "active" ? activeTasks : completedTasks;

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Monitor store metrics, orders, inventory and operations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            dateRange={dateRange}
            onChange={setDateRange}
            placeholder="Filter by date range"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportOverviewCSV}
            className="h-9 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>

          <Link href="/admin/products/add">
            <Button
              type="button"
              size="sm"
              className="h-9 text-xs bg-amber-600 text-white hover:bg-amber-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 8 columns */}
        <div className="xl:col-span-8 space-y-5">
          {/* Greeting Banner */}
          <Card className="relative overflow-hidden p-6">
            <div className="absolute -right-14 -top-14 w-52 h-52 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {greeting}, {user?.name?.split(" ")[0] || "Admin"}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Ready to manage Nestro collections and live orders
                </p>
                <div className="text-3xl font-bold tracking-tight mt-5 font-mono">
                  {timeStr}
                </div>
              </div>

              <div className="sm:text-right flex sm:flex-col items-start sm:items-end justify-between gap-2">
                <Badge variant="success" className="px-2.5 py-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Storefront Live
                </Badge>
                <div className="sm:mt-3">
                  <p className="text-xs font-medium">
                    {categories.length} Categories · {rooms.length} Rooms
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {dateStr}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* 4 KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/admin/orders" className="group">
              <Card className="p-4 hover:border-amber-500/40 transition-colors h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                      <IndianRupee className="h-3.5 w-3.5" />
                    </span>
                    Revenue
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold tracking-tight">
                    {formatINR(metrics.revenue)}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-500">
                    {metrics.deliveredCount} done
                  </span>
                </div>
              </Card>
            </Link>

            <Link href="/admin/orders" className="group">
              <Card className="p-4 hover:border-amber-500/40 transition-colors h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center">
                      <ShoppingBag className="h-3.5 w-3.5" />
                    </span>
                    Orders
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold tracking-tight">
                    {metrics.orderCount}
                  </span>
                  <span className="text-[11px] font-semibold text-sky-500">
                    {metrics.fulfillmentRate}% rate
                  </span>
                </div>
              </Card>
            </Link>

            <Link href="/admin/products" className="group">
              <Card className="p-4 hover:border-amber-500/40 transition-colors h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                      <Package className="h-3.5 w-3.5" />
                    </span>
                    Products
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold tracking-tight">
                    {metrics.totalProducts}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-500">
                    {metrics.inStockProducts} active
                  </span>
                </div>
              </Card>
            </Link>

            <Link href="/admin/users" className="group">
              <Card className="p-4 hover:border-amber-500/40 transition-colors h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-violet-500/10 text-violet-500 flex items-center justify-center">
                      <Users className="h-3.5 w-3.5" />
                    </span>
                    Customers
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold tracking-tight">
                    {metrics.totalUsers}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-500">
                    {metrics.verifiedRate}% verified
                  </span>
                </div>
              </Card>
            </Link>
          </div>

          {/* Shadcn Dual-Month Range Calendar Card */}
          <Card>
            <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <CardTitle className="text-sm">Order Date Range Schedule</CardTitle>
                <CardDescription>
                  Select a date range across months to filter dashboard revenue
                  and orders ({filteredOrders.length} matched)
                </CardDescription>
              </div>
              {dateRange?.from && (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">
                    {format(dateRange.from, "MMM d")}
                    {dateRange.to
                      ? ` - ${format(dateRange.to, "MMM d, yyyy")}`
                      : ""}
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDateRange(undefined)}
                    className="h-7 px-2 text-xs"
                  >
                    Reset
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex justify-center overflow-x-auto no-scrollbar pb-5">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
                modifiers={{ hasOrder: orderDates }}
                modifiersClassNames={{
                  hasOrder:
                    "after:content-[''] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-emerald-500",
                }}
              />
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card className="overflow-hidden">
            <CardHeader className="py-4 px-5 border-b border-border flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-sm">Recent Orders</CardTitle>
                <CardDescription>Latest customer checkouts</CardDescription>
              </div>
              <Link
                href="/admin/orders"
                className="text-xs font-medium text-amber-500 hover:underline flex items-center gap-1"
              >
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="text-muted-foreground border-b border-border bg-muted/30">
                    <th className="py-3 px-5 font-medium">Order</th>
                    <th className="py-3 px-4 font-medium">Customer</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Payment</th>
                    <th className="py-3 px-5 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y border-border">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-muted-foreground"
                      >
                        No orders recorded for this date range.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.slice(0, 6).map((order) => (
                      <tr
                        key={order._id}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-3 px-5 font-mono font-semibold">
                          #{order._id?.slice(-6).toUpperCase()}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium">
                            {`${order.shippingAddress?.firstName || ""} ${
                              order.shippingAddress?.lastName || ""
                            }`.trim() ||
                              order.shippingAddress?.fullName ||
                              order.userId?.name ||
                              "Guest"}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {order.items?.length || 0} item(s)
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            variant={STATUS_BADGE[order.orderStatus] || "outline"}
                          >
                            {order.orderStatus || "Pending"}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground uppercase">
                          {order.paymentMethod || "COD"}
                        </td>
                        <td className="py-3 px-5 text-right font-semibold">
                          {formatINR(order.totalAmount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right 4 columns */}
        <div className="xl:col-span-4 space-y-5">
          {/* Insights Radial Card */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-sm">Insights</CardTitle>
                <CardDescription>Store health &amp; performance</CardDescription>
              </div>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-1.5 bg-muted p-1 rounded-lg border border-border">
                <button
                  type="button"
                  onClick={() => setInsightTab("performance")}
                  className={cn(
                    "py-1.5 rounded-md text-xs font-medium transition cursor-pointer",
                    insightTab === "performance"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Performance
                </button>
                <button
                  type="button"
                  onClick={() => setInsightTab("orders")}
                  className={cn(
                    "py-1.5 rounded-md text-xs font-medium transition cursor-pointer",
                    insightTab === "orders"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Order Funnel
                </button>
              </div>

              {insightTab === "performance" ? (
                <div>
                  <div className="flex justify-center py-2">
                    <svg viewBox="0 0 180 180" className="w-44 h-44">
                      <circle
                        cx="90"
                        cy="90"
                        r="72"
                        fill="none"
                        stroke="currentColor"
                        className="text-muted"
                        strokeWidth="10"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r="56"
                        fill="none"
                        stroke="currentColor"
                        className="text-muted"
                        strokeWidth="10"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        className="text-muted"
                        strokeWidth="10"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r="72"
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 72}
                        strokeDashoffset={
                          2 * Math.PI * 72 * (1 - metrics.stockHealth / 100)
                        }
                        transform="rotate(-90 90 90)"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r="56"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 56}
                        strokeDashoffset={
                          2 * Math.PI * 56 * (1 - metrics.verifiedRate / 100)
                        }
                        transform="rotate(-90 90 90)"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r="40"
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 40}
                        strokeDashoffset={
                          2 * Math.PI * 40 * (1 - metrics.fulfillmentRate / 100)
                        }
                        transform="rotate(-90 90 90)"
                      />
                      <text
                        x="90"
                        y="96"
                        textAnchor="middle"
                        fill="currentColor"
                        className="text-2xl font-bold"
                      >
                        {metrics.avgScore}%
                      </text>
                    </svg>
                  </div>

                  <div className="space-y-2 mt-2">
                    <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                        <div>
                          <p className="font-medium">Inventory Health</p>
                          <p className="text-[11px] text-muted-foreground">
                            {metrics.inStockProducts} of {metrics.totalProducts}{" "}
                            SKUs
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-indigo-500">
                        {metrics.stockHealth}%
                      </span>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <div>
                          <p className="font-medium">Verified Users</p>
                          <p className="text-[11px] text-muted-foreground">
                            {metrics.verifiedUsers} confirmed emails
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-emerald-500">
                        {metrics.verifiedRate}%
                      </span>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <div>
                          <p className="font-medium">Order Fulfillment</p>
                          <p className="text-[11px] text-muted-foreground">
                            {metrics.deliveredCount} orders delivered
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-amber-500">
                        {metrics.fulfillmentRate}%
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  {statusBreakdown.map((item) => (
                    <div key={item.status} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium">{item.status}</span>
                        <span className="text-muted-foreground">
                          {item.count} ({item.pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-amber-500 transition-all"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Tasks */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-sm">Quick Tasks</CardTitle>
                <CardDescription>Daily operations checklist</CardDescription>
              </div>
              <Badge variant="outline">{activeTasks.length} pending</Badge>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-1.5 bg-muted p-1 rounded-lg border border-border">
                <button
                  type="button"
                  onClick={() => setTaskTab("active")}
                  className={cn(
                    "py-1.5 rounded-md text-xs font-medium transition cursor-pointer",
                    taskTab === "active"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Active ({activeTasks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTaskTab("completed")}
                  className={cn(
                    "py-1.5 rounded-md text-xs font-medium transition cursor-pointer",
                    taskTab === "completed"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Completed ({completedTasks.length})
                </button>
              </div>

              <form onSubmit={addTask} className="flex gap-2">
                <Input
                  type="text"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="Add a quick task..."
                  className="h-9 text-xs"
                />
                <Button
                  type="submit"
                  size="icon"
                  variant="outline"
                  aria-label="Add task"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </form>

              <div className="space-y-2 max-h-48 overflow-y-auto admin-scrollbar">
                {visibleTasks.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">
                    {taskTab === "active"
                      ? "No active tasks"
                      : "No completed tasks"}
                  </p>
                ) : (
                  visibleTasks.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-lg border border-border bg-muted/40 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(t.id)}
                        className="flex items-center gap-2 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        {t.done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <span
                          className={cn(
                            "text-xs truncate",
                            t.done && "line-through text-muted-foreground"
                          )}
                        >
                          {t.text}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(t.id)}
                        aria-label="Delete task"
                        className="text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Catalog Breakdown */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-sm">Catalog Breakdown</CardTitle>
                <CardDescription>Products by category</CardDescription>
              </div>
              <Link
                href="/admin/categories"
                className="text-xs text-amber-500 hover:underline flex items-center gap-1"
              >
                Manage <Layers className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {categoryBreakdown.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No categories populated yet.
                </p>
              ) : (
                categoryBreakdown.map((cat) => (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium truncate">{cat.name}</span>
                      <span className="text-muted-foreground">
                        {cat.count} items
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${cat.pct}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Low Stock Alerts */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <CardTitle className="text-sm">Low Stock Alerts</CardTitle>
              </div>
              <Link href="/admin/contact">
                <Badge variant="warning">
                  <Mail className="h-3 w-3" />
                  {metrics.pendingEnquiries} enquiries
                </Badge>
              </Link>
            </CardHeader>

            <CardContent>
              {metrics.lowStock.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  All SKUs have healthy stock levels.
                </p>
              ) : (
                <div className="space-y-2">
                  {metrics.lowStock.map((p) => (
                    <Link
                      key={p._id}
                      href={`/admin/products/edit/${p._id}`}
                      className="rounded-lg border border-border bg-muted/40 px-3 py-2 flex items-center justify-between gap-3 hover:border-amber-500/40 transition"
                    >
                      <span className="text-xs font-medium truncate">
                        {p.name}
                      </span>
                      <Badge
                        variant={!p.stock || p.stock === 0 ? "destructive" : "warning"}
                      >
                        {!p.stock || p.stock === 0
                          ? "Out of stock"
                          : `${p.stock} left`}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
