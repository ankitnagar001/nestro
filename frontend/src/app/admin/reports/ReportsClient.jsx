"use client";

import React, { useMemo, useState } from "react";
import { endOfDay, startOfDay } from "date-fns";
import {
  BarChart3,
  CreditCard,
  Download,
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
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

const downloadCSV = (filename, headers, rows) => {
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export default function ReportsClient({
  products = [],
  categories = [],
  orders = [],
  users = [],
}) {
  const [dateRange, setDateRange] = useState(undefined);

  const filteredOrders = useMemo(() => {
    if (!dateRange?.from) return orders;
    const from = startOfDay(dateRange.from);
    const to = endOfDay(dateRange.to || dateRange.from);
    return orders.filter((o) => {
      if (!o.createdAt) return false;
      const d = new Date(o.createdAt);
      return d >= from && d <= to;
    });
  }, [orders, dateRange]);

  const analytics = useMemo(() => {
    const activeOrders = filteredOrders.filter(
      (o) => o.orderStatus !== "Cancelled"
    );
    const grossRevenue = activeOrders.reduce(
      (s, o) => s + Number(o.totalAmount || 0),
      0
    );
    const aov =
      activeOrders.length > 0
        ? Math.round(grossRevenue / activeOrders.length)
        : 0;
    const deliveredRevenue = filteredOrders
      .filter((o) => o.orderStatus === "Delivered")
      .reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    const codOrders = activeOrders.filter(
      (o) => (o.paymentMethod || "COD").toUpperCase() === "COD"
    );
    const onlineOrders = activeOrders.filter(
      (o) => (o.paymentMethod || "COD").toUpperCase() !== "COD"
    );

    const codRevenue = codOrders.reduce(
      (s, o) => s + Number(o.totalAmount || 0),
      0
    );
    const onlineRevenue = onlineOrders.reduce(
      (s, o) => s + Number(o.totalAmount || 0),
      0
    );

    const customerMap = new Map();
    activeOrders.forEach((o) => {
      const name =
        `${o.shippingAddress?.firstName || ""} ${
          o.shippingAddress?.lastName || ""
        }`.trim() ||
        o.userId?.name ||
        "Customer";
      const email = o.shippingAddress?.email || o.userId?.email || o._id;
      const existing = customerMap.get(email) || {
        name,
        email,
        orders: 0,
        spend: 0,
      };
      existing.orders += 1;
      existing.spend += Number(o.totalAmount || 0);
      customerMap.set(email, existing);
    });

    const topCustomers = Array.from(customerMap.values())
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 6);

    const categoryMetrics = categories.map((cat) => {
      const catProds = products.filter((p) => p.categoryId?._id === cat._id);
      const value = catProds.reduce((s, p) => s + Number(p.salePrice || 0), 0);
      return {
        id: cat._id,
        name: cat.name,
        count: catProds.length,
        inStock: catProds.filter((p) => Boolean(p.stock)).length,
        avgPrice: catProds.length ? Math.round(value / catProds.length) : 0,
      };
    });

    return {
      grossRevenue,
      aov,
      deliveredRevenue,
      codCount: codOrders.length,
      onlineCount: onlineOrders.length,
      codRevenue,
      onlineRevenue,
      topCustomers,
      categoryMetrics,
    };
  }, [filteredOrders, categories, products]);

  const exportOrdersReport = () => {
    downloadCSV(
      "nestro-sales-orders-report.csv",
      ["Order ID", "Date", "Customer", "Payment", "Status", "Total"],
      filteredOrders.map((o) => [
        o._id,
        o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : "",
        `${o.shippingAddress?.firstName || ""} ${
          o.shippingAddress?.lastName || ""
        }`.trim(),
        o.paymentMethod || "COD",
        o.orderStatus || "Pending",
        o.totalAmount || 0,
      ])
    );
  };

  const exportCatalogReport = () => {
    downloadCSV(
      "nestro-catalog-report.csv",
      ["Product", "Category", "Room", "MRP", "Sale Price", "Stock", "Featured"],
      products.map((p) => [
        p.name,
        p.categoryId?.name || "",
        p.roomId?.name || "",
        p.originalPrice || 0,
        p.salePrice || 0,
        p.stock ? "In Stock" : "Out of Stock",
        p.featured ? "Yes" : "No",
      ])
    );
  };

  const exportUsersReport = () => {
    downloadCSV(
      "nestro-customers-report.csv",
      ["Name", "Email", "Role", "Verified", "Status", "Joined"],
      users.map((u) => [
        u.name || "",
        u.email || "",
        u.role || "user",
        u.isVerified ? "Yes" : "No",
        u.status ? "Active" : "Blocked",
        u.createdAt ? new Date(u.createdAt).toISOString().slice(0, 10) : "",
      ])
    );
  };

  const paymentTotal = Math.max(
    analytics.codRevenue + analytics.onlineRevenue,
    1
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Reports &amp; Analytics
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Sales velocity, payment split, category pricing &amp; CSV exports
          </p>
        </div>

        <DateRangePicker
          dateRange={dateRange}
          onChange={setDateRange}
          placeholder="Filter report dates"
        />
      </div>

      {/* Export Center Bar */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <BarChart3 className="h-4 w-4 text-amber-500" />
          <span>Download CSV Reports</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportOrdersReport}
            className="h-8 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Sales Report ({filteredOrders.length})
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportCatalogReport}
            className="h-8 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Catalog Report ({products.length})
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportUsersReport}
            className="h-8 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Customers Report ({users.length})
          </Button>
        </div>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Gross Revenue</span>
            <IndianRupee className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold mt-2">
            ₹{analytics.grossRevenue.toLocaleString("en-IN")}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Avg Order Value</span>
            <TrendingUp className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <p className="text-2xl font-bold mt-2 text-amber-500">
            ₹{analytics.aov.toLocaleString("en-IN")}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Delivered Revenue</span>
            <ShoppingBag className="h-3.5 w-3.5 text-sky-500" />
          </div>
          <p className="text-2xl font-bold mt-2 text-sky-500">
            ₹{analytics.deliveredRevenue.toLocaleString("en-IN")}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Total Customers</span>
            <Users className="h-3.5 w-3.5 text-violet-500" />
          </div>
          <p className="text-2xl font-bold mt-2">{users.length}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Payment Method Split */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-amber-500" />
              Payment Method Breakdown
            </CardTitle>
            <CardDescription>COD vs Online prepaid orders</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">
                  Cash on Delivery ({analytics.codCount})
                </span>
                <span className="font-semibold">
                  ₹{analytics.codRevenue.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{
                    width: `${Math.round(
                      (analytics.codRevenue / paymentTotal) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">
                  Online / UPI / Card ({analytics.onlineCount})
                </span>
                <span className="font-semibold">
                  ₹{analytics.onlineRevenue.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{
                    width: `${Math.round(
                      (analytics.onlineRevenue / paymentTotal) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Customers */}
        <Card className="lg:col-span-7 overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Top Customers by Spend</CardTitle>
            <CardDescription>
              Highest lifetime spend in selected date range
            </CardDescription>
          </CardHeader>
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-muted-foreground border-y border-border bg-muted/40 text-[11px] uppercase">
                  <th className="py-2.5 px-5 font-semibold">Customer</th>
                  <th className="py-2.5 px-4 font-semibold">Orders</th>
                  <th className="py-2.5 px-5 font-semibold text-right">
                    Total Spend
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y border-border">
                {analytics.topCustomers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="py-8 text-center text-muted-foreground"
                    >
                      No order spend data yet.
                    </td>
                  </tr>
                ) : (
                  analytics.topCustomers.map((cust) => (
                    <tr key={cust.email} className="hover:bg-muted/30">
                      <td className="py-3 px-5">
                        <p className="font-semibold">{cust.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {cust.email}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">{cust.orders} orders</Badge>
                      </td>
                      <td className="py-3 px-5 text-right font-semibold text-emerald-500">
                        ₹{cust.spend.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Category Valuation Table */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Category Performance Matrix</CardTitle>
          <CardDescription>
            Catalog distribution and average SKU price per category
          </CardDescription>
        </CardHeader>
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-muted-foreground border-y border-border bg-muted/40 text-[11px] uppercase">
                <th className="py-3 px-5 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Products</th>
                <th className="py-3 px-4 font-semibold">In Stock</th>
                <th className="py-3 px-5 font-semibold text-right">
                  Avg Price
                </th>
              </tr>
            </thead>
            <tbody className="divide-y border-border">
              {analytics.categoryMetrics.map((cat) => (
                <tr key={cat.id} className="hover:bg-muted/30">
                  <td className="py-3 px-5 font-semibold">{cat.name}</td>
                  <td className="py-3 px-4">{cat.count}</td>
                  <td className="py-3 px-4 text-emerald-500 font-medium">
                    {cat.inStock}
                  </td>
                  <td className="py-3 px-5 text-right font-semibold">
                    ₹{cat.avgPrice.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
