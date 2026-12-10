"use client";

import client from "@/utils/helper";
import React, { useEffect, useMemo, useState } from "react";
import { endOfDay, startOfDay } from "date-fns";
import {
  CalendarClock,
  Check,
  Copy,
  Download,
  Eye,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/ui/table-pagination";
import { cn } from "@/lib/utils";

const STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

const RETURN_STATUSES = [
  "Return Requested",
  "Return Approved",
  "Pickup Scheduled",
  "Picked Up",
  "Refunded",
  "Rejected",
];

const STATUS_STYLE = {
  Pending: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  Confirmed: "border-sky-500/30 bg-sky-500/10 text-sky-500",
  Shipped: "border-indigo-500/30 bg-indigo-500/10 text-indigo-400",
  Delivered: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  Cancelled: "border-rose-500/30 bg-rose-500/10 text-rose-500",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateRange, setDateRange] = useState(undefined);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const loadOrders = async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true);
      const res = await client.get("/order/all");
      if (res.data.success) {
        setOrders(res.data.orders || []);
      }
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    client
      .get("/order/all")
      .then((res) => {
        if (active && res.data.success) {
          setOrders(res.data.orders || []);
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load orders");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateStatus = async (id, orderStatus) => {
    try {
      setUpdatingId(id);
      const res = await client.patch(`/order/status/${id}`, { orderStatus });
      if (res.data.success) {
        toast.success(`Order marked as ${orderStatus}`);
        setOrders((prev) =>
          prev.map((o) => (o._id === id ? { ...o, orderStatus } : o))
        );
        setSelectedOrder((prev) =>
          prev && prev._id === id ? { ...prev, orderStatus } : prev
        );
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const updateReturnStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      const res = await client.patch(`/order/return/${id}`, { status });
      if (res.data?.success && res.data.order) {
        const updatedOrder = res.data.order;
        toast.success(`Return marked as ${status}`);
        setOrders((prev) =>
          prev.map((o) => (o._id === id ? updatedOrder : o))
        );
        setSelectedOrder((prev) =>
          prev && prev._id === id ? updatedOrder : prev
        );
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to update return status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter === "Returns") {
        if (!order.returnInfo?.status || order.returnInfo.status === "None") {
          return false;
        }
      } else if (statusFilter !== "All" && order.orderStatus !== statusFilter) {
        return false;
      }
      if (dateRange?.from) {
        if (!order.createdAt) return false;
        const d = new Date(order.createdAt);
        const from = startOfDay(dateRange.from);
        const to = endOfDay(dateRange.to || dateRange.from);
        if (d < from || d > to) return false;
      }
      if (!q) return true;
      const customer = `${order.shippingAddress?.firstName || ""} ${
        order.shippingAddress?.lastName || ""
      }`.toLowerCase();
      const addr = order.shippingAddress || {};
      const pin = addr.zip || addr.pincode || "";
      return (
        order._id?.toLowerCase().includes(q) ||
        customer.includes(q) ||
        addr.email?.toLowerCase().includes(q) ||
        order.userId?.email?.toLowerCase().includes(q) ||
        addr.phone?.toLowerCase().includes(q) ||
        addr.address?.toLowerCase().includes(q) ||
        addr.city?.toLowerCase().includes(q) ||
        pin.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, dateRange]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const summary = useMemo(() => {
    const activeRevenue = orders
      .filter((o) => o.orderStatus !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const pending = orders.filter((o) => o.orderStatus === "Pending").length;
    const delivered = orders.filter((o) => o.orderStatus === "Delivered").length;
    const returnsCount = orders.filter(
      (o) => o.returnInfo?.status && o.returnInfo.status !== "None"
    ).length;
    return { activeRevenue, pending, delivered, returnsCount };
  }, [orders]);

  const exportCSV = () => {
    const rows = [
      [
        "Order ID",
        "Customer",
        "Phone",
        "Email",
        "Address",
        "City",
        "PIN / ZIP",
        "Preferred Delivery",
        "Items",
        "Total",
        "Payment",
        "Status",
        "Date",
      ],
      ...filtered.map((o) => [
        o._id,
        `${o.shippingAddress?.firstName || ""} ${o.shippingAddress?.lastName || ""}`.trim(),
        o.shippingAddress?.phone || "",
        o.shippingAddress?.email || o.userId?.email || "",
        o.shippingAddress?.address || "",
        o.shippingAddress?.city || "",
        o.shippingAddress?.zip || o.shippingAddress?.pincode || "",
        o.shippingAddress?.preferredDelivery || "",
        (o.items || []).map((i) => `${i.name} x${i.qty}`).join(" | "),
        o.totalAmount || 0,
        o.paymentMethod || "",
        o.orderStatus || "",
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
    a.download = "nestro-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track fulfillment, verify payments and update delivery statuses
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            dateRange={dateRange}
            onChange={(range) => {
              setDateRange(range);
              setCurrentPage(1);
            }}
            placeholder="Filter by order date"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => loadOrders(true)}
            className="h-9 text-xs"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Refresh
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportCSV}
            className="h-9 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export ({filtered.length})
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Orders</p>
          <p className="text-2xl font-bold mt-1.5">{orders.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active Revenue</p>
          <p className="text-2xl font-bold mt-1.5 text-emerald-500">
            ₹{summary.activeRevenue.toLocaleString("en-IN")}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Pending Action</p>
          <p className="text-2xl font-bold mt-1.5 text-amber-500">
            {summary.pending}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Delivered</p>
          <p className="text-2xl font-bold mt-1.5 text-sky-500">
            {summary.delivered}
          </p>
        </Card>
      </div>

      {/* Search + Status Tabs + DateRangePicker */}
      <Card className="p-4 flex flex-col xl:flex-row gap-3 xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {["All", ...STATUSES, "Returns"].map((st) => {
            const active = statusFilter === st;
            return (
              <Button
                key={st}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={cn(
                  "h-8 text-xs",
                  active && "bg-amber-600 text-white hover:bg-amber-500 border-amber-600"
                )}
              >
                {st === "Returns" ? `Returns (${summary.returnsCount})` : st}
              </Button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative h-9 w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search ID, customer, address, phone..."
              className="pl-8 pr-7 h-9 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                className="text-muted-foreground hover:text-foreground absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden min-h-[260px]">
        {loading ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            Loading orders...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            No orders match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-5 font-semibold">Order</th>
                  <th className="py-3.5 px-4 font-semibold">Customer</th>
                  <th className="py-3.5 px-4 font-semibold">Delivery Address</th>
                  <th className="py-3.5 px-4 font-semibold">Items</th>
                  <th className="py-3.5 px-4 font-semibold">Total</th>
                  <th className="py-3.5 px-4 font-semibold">Payment</th>
                  <th className="py-3.5 px-4 font-semibold">Delivery Status</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y border-border">
                {paginated.map((order) => {
                  const addr = order.shippingAddress || {};
                  const pin = addr.zip || addr.pincode;
                  const firstItem = order.items?.[0];
                  const extraItems = Math.max(0, (order.items?.length || 0) - 1);
                  return (
                  <tr
                    key={order._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-mono font-semibold">
                        #{order._id.slice(-6).toUpperCase()}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold whitespace-nowrap">
                        {addr.firstName} {addr.lastName}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        {addr.phone || "No phone"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-[230px]">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p
                            title={addr.address || ""}
                            className="text-xs font-medium text-foreground truncate"
                          >
                            {addr.address || "No street address"}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                            {addr.city || "—"}
                            {pin ? ` - ${pin}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-[200px]">
                      {firstItem ? (
                        <div>
                          <div className="text-xs truncate">
                            <span className="font-medium">{firstItem.name}</span>{" "}
                            <span className="text-muted-foreground">
                              × {firstItem.qty}
                            </span>
                          </div>
                          {extraItems > 0 && (
                            <div className="text-[11px] text-muted-foreground mt-0.5">
                              +{extraItems} more {extraItems === 1 ? "item" : "items"}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-sm whitespace-nowrap">
                      ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="outline" className="uppercase">
                        {order.paymentMethod || "COD"}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        disabled={updatingId === order._id}
                        value={order.orderStatus}
                        onChange={(e) => updateStatus(order._id, e.target.value)}
                        className={cn(
                          "h-8 px-2.5 rounded-lg text-xs font-medium border outline-none cursor-pointer bg-background",
                          STATUS_STYLE[order.orderStatus] || "border-border"
                        )}
                      >
                        {STATUSES.map((s) => (
                          <option
                            key={s}
                            value={s}
                            className="bg-card text-card-foreground"
                          >
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                        className="h-8 px-2.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <TablePagination
          currentPage={safePage}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </Card>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <Card
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-bold font-mono">
                    Order #{selectedOrder._id.slice(-6).toUpperCase()}
                  </h2>
                  <Badge
                    variant="outline"
                    className={STATUS_STYLE[selectedOrder.orderStatus]}
                  >
                    {selectedOrder.orderStatus}
                  </Badge>
                  <Badge variant="outline" className="uppercase text-[10px]">
                    {selectedOrder.paymentMethod || "COD"}
                  </Badge>
                </div>
                <p className="text-[11px] font-mono text-muted-foreground">
                  ID: {selectedOrder._id}
                </p>
                <p className="text-xs text-muted-foreground">
                  Placed{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {selectedOrder.updatedAt && (
                    <>
                      {" "}
                      • Updated{" "}
                      {new Date(selectedOrder.updatedAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  disabled={updatingId === selectedOrder._id}
                  value={selectedOrder.orderStatus}
                  onChange={(e) => updateStatus(selectedOrder._id, e.target.value)}
                  className={cn(
                    "h-8 px-2.5 rounded-lg text-xs font-medium border outline-none cursor-pointer bg-background",
                    STATUS_STYLE[selectedOrder.orderStatus] || "border-border"
                  )}
                >
                  {STATUSES.map((s) => (
                    <option
                      key={s}
                      value={s}
                      className="bg-card text-card-foreground"
                    >
                      {s}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Close details"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Customer Contact & Shipping Address */}
            {selectedOrder.returnInfo?.status &&
              selectedOrder.returnInfo.status !== "None" && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 text-xs">
                    <p className="font-semibold text-amber-500">
                      Return Status: {selectedOrder.returnInfo.status}
                    </p>
                    {selectedOrder.returnInfo.reason && (
                      <p className="text-muted-foreground">
                        Reason: {selectedOrder.returnInfo.reason}
                      </p>
                    )}
                    {selectedOrder.returnInfo.comments && (
                      <p className="text-muted-foreground">
                        Note: {selectedOrder.returnInfo.comments}
                      </p>
                    )}
                  </div>
                  <select
                    disabled={updatingId === selectedOrder._id}
                    value={selectedOrder.returnInfo.status}
                    onChange={(e) =>
                      updateReturnStatus(selectedOrder._id, e.target.value)
                    }
                    className="h-8 px-2.5 rounded-lg text-xs font-medium border border-amber-500/40 bg-background outline-none cursor-pointer shrink-0"
                  >
                    {RETURN_STATUSES.map((rs) => (
                      <option
                        key={rs}
                        value={rs}
                        className="bg-card text-card-foreground"
                      >
                        {rs}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2.5">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-amber-500" />
                  Customer & Account
                </p>
                <div>
                  <p className="text-sm font-semibold">
                    {selectedOrder.shippingAddress?.firstName}{" "}
                    {selectedOrder.shippingAddress?.lastName}
                  </p>
                  {selectedOrder.userId?.name && (
                    <p className="text-[11px] text-muted-foreground">
                      Account: {selectedOrder.userId.name}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5 pt-1 text-xs">
                  <a
                    href={
                      selectedOrder.shippingAddress?.phone
                        ? `tel:${selectedOrder.shippingAddress.phone}`
                        : undefined
                    }
                    className="text-muted-foreground hover:text-foreground flex items-center gap-1.5"
                  >
                    <Phone className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    {selectedOrder.shippingAddress?.phone || "No phone"}
                  </a>
                  <p className="text-muted-foreground flex items-center gap-1.5 break-all">
                    <Mail className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    {selectedOrder.shippingAddress?.email ||
                      selectedOrder.userId?.email ||
                      "No email"}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-amber-500" />
                    Shipping Address
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const a = selectedOrder.shippingAddress || {};
                      const pin = a.zip || a.pincode || "";
                      const fullText = [
                        `${a.firstName || ""} ${a.lastName || ""}`.trim(),
                        a.phone,
                        a.address,
                        `${a.city || ""}${pin ? ` - ${pin}` : ""}`,
                      ]
                        .filter(Boolean)
                        .join("\n");
                      navigator.clipboard?.writeText(fullText);
                      setCopiedId(selectedOrder._id);
                      toast.success("Address copied");
                      setTimeout(() => setCopiedId(null), 1800);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-500 hover:text-amber-400 cursor-pointer"
                  >
                    {copiedId === selectedOrder._id ? (
                      <>
                        <Check className="h-3 w-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs font-medium leading-relaxed break-words">
                  {selectedOrder.shippingAddress?.address || "No street address"}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="rounded-lg bg-background/70 border border-border/60 px-2.5 py-1.5">
                    <span className="block text-[10px] text-muted-foreground uppercase">
                      City
                    </span>
                    <span className="font-medium">
                      {selectedOrder.shippingAddress?.city || "—"}
                    </span>
                  </div>
                  <div className="rounded-lg bg-background/70 border border-border/60 px-2.5 py-1.5">
                    <span className="block text-[10px] text-muted-foreground uppercase">
                      PIN / ZIP
                    </span>
                    <span className="font-medium font-mono">
                      {selectedOrder.shippingAddress?.zip ||
                        selectedOrder.shippingAddress?.pincode ||
                        "—"}
                    </span>
                  </div>
                </div>
                {selectedOrder.shippingAddress?.preferredDelivery && (
                  <p className="text-[11px] text-amber-500 flex items-center gap-1.5 pt-1">
                    <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                    Delivery Window: {selectedOrder.shippingAddress.preferredDelivery}
                  </p>
                )}
              </div>
            </div>

            {/* Ordered Items */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5 text-amber-500" />
                  Order Items ({selectedOrder.items?.length || 0})
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Total Units:{" "}
                  {(selectedOrder.items || []).reduce(
                    (sum, item) => sum + Number(item.qty || 1),
                    0
                  )}
                </p>
              </div>
              <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                {selectedOrder.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs bg-background"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.thumbnail ? (
                        <img
                          src={item.thumbnail}
                          alt={item.name}
                          className="w-11 h-11 rounded-lg object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-muted border border-border flex items-center justify-center shrink-0 text-muted-foreground">
                          <Package className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-medium truncate">{item.name}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Qty: {item.qty} × ₹
                          {Number(item.salePrice || 0).toLocaleString("en-IN")}
                          {Number(item.originalPrice || 0) >
                            Number(item.salePrice || 0) && (
                            <span className="line-through ml-1.5 opacity-60">
                              ₹
                              {Number(item.originalPrice).toLocaleString(
                                "en-IN"
                              )}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold whitespace-nowrap">
                      ₹
                      {Number(
                        (item.salePrice || 0) * (item.qty || 1)
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>
                  ₹{Number(selectedOrder.subtotal || 0).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping Fee</span>
                <span>
                  {Number(selectedOrder.shippingFee || 0) === 0
                    ? "Free"
                    : `₹${Number(selectedOrder.shippingFee).toLocaleString("en-IN")}`}
                </span>
              </div>
              {Number(selectedOrder.discountAmount || 0) > 0 && (
                <div className="flex justify-between text-emerald-500">
                  <span>
                    Coupon{" "}
                    {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ""}
                  </span>
                  <span>
                    -₹
                    {Number(selectedOrder.discountAmount).toLocaleString("en-IN")}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm border-t border-border pt-2.5 mt-2">
                <span>Grand Total ({selectedOrder.paymentMethod || "COD"})</span>
                <span>
                  ₹{Number(selectedOrder.totalAmount || 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
