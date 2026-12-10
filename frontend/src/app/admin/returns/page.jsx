"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  CreditCard,
  Eye,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/ui/table-pagination";
import { cn } from "@/lib/utils";

const RETURN_STATUSES = [
  "Return Requested",
  "Return Approved",
  "Pickup Scheduled",
  "Picked Up",
  "Refunded",
  "Rejected",
];

const RETURN_STYLE = {
  "Return Requested": "border-amber-500/30 bg-amber-500/10 text-amber-500",
  "Return Approved": "border-sky-500/30 bg-sky-500/10 text-sky-500",
  "Pickup Scheduled": "border-indigo-500/30 bg-indigo-500/10 text-indigo-400",
  "Picked Up": "border-purple-500/30 bg-purple-500/10 text-purple-400",
  Refunded: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  Rejected: "border-rose-500/30 bg-rose-500/10 text-rose-500",
};

export default function AdminReturnsPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);
  const [refundingId, setRefundingId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [copiedText, setCopiedText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const loadReturns = async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true);
      const res = await client.get("/order/all");
      if (res.data?.success) {
        setOrders(res.data.orders || []);
      }
    } catch {
      toast.error("Failed to load return requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    client
      .get("/order/all")
      .then((res) => {
        if (active && res.data?.success) {
          setOrders(res.data.orders || []);
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load return requests");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const returnOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.returnInfo?.status && o.returnInfo.status !== "None"
      ),
    [orders]
  );

  const updateReturnStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      const res = await client.patch(`/order/return/${id}`, { status });
      if (res.data?.success && res.data.order) {
        const updatedOrder = res.data.order;
        toast.success(`Return updated to ${status}`);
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

  const approveRazorpayRefund = async (orderId) => {
    if (refundingId) return;
    try {
      setRefundingId(orderId);
      const res = await client.post(`/order/return/refund/${orderId}`);
      if (res.data?.success && res.data.order) {
        const updatedOrder = res.data.order;
        toast.success(res.data.message || "Razorpay refund processed");
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? updatedOrder : o))
        );
        setSelectedOrder((prev) =>
          prev && prev._id === orderId ? updatedOrder : prev
        );
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to process Razorpay refund"
      );
    } finally {
      setRefundingId(null);
    }
  };

  const copyField = (val, label) => {
    if (!val) return;
    navigator.clipboard?.writeText(val);
    setCopiedText(val);
    toast.success(`${label} copied`);
    setTimeout(() => setCopiedText(""), 1600);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return returnOrders.filter((order) => {
      if (statusFilter !== "All" && order.returnInfo?.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const addr = order.shippingAddress || {};
      const customer = `${addr.firstName || ""} ${addr.lastName || ""}`.toLowerCase();
      return (
        order._id?.toLowerCase().includes(q) ||
        customer.includes(q) ||
        addr.phone?.toLowerCase().includes(q) ||
        order.returnInfo?.reason?.toLowerCase().includes(q) ||
        order.returnInfo?.upiId?.toLowerCase().includes(q)
      );
    });
  }, [returnOrders, search, statusFilter]);

  const summary = useMemo(() => {
    const requested = returnOrders.filter(
      (o) => o.returnInfo?.status === "Return Requested"
    ).length;
    const inProgress = returnOrders.filter((o) =>
      ["Return Approved", "Pickup Scheduled", "Picked Up"].includes(
        o.returnInfo?.status
      )
    ).length;
    const refunded = returnOrders.filter(
      (o) => o.returnInfo?.status === "Refunded"
    ).length;
    return {
      total: returnOrders.length,
      requested,
      inProgress,
      refunded,
    };
  }, [returnOrders]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-amber-500" />
            Returns &amp; Refunds
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Approve return requests, track pickups, and issue Razorpay / account refunds
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => loadReturns(true)}
          className="h-9 text-xs self-start sm:self-auto"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Total Return Requests
          </p>
          <p className="text-2xl font-bold mt-1.5">{summary.total}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Pending Approval
          </p>
          <p className="text-2xl font-bold mt-1.5 text-amber-500">
            {summary.requested}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Pickup / In Transit
          </p>
          <p className="text-2xl font-bold mt-1.5 text-sky-500">
            {summary.inProgress}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Refunded</p>
          <p className="text-2xl font-bold mt-1.5 text-emerald-500">
            {summary.refunded}
          </p>
        </Card>
      </div>

      {/* Filter & Search */}
      <Card className="p-4 flex flex-col xl:flex-row gap-3 xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {["All", ...RETURN_STATUSES].map((st) => {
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
                  active &&
                    "bg-amber-600 text-white hover:bg-amber-500 border-amber-600"
                )}
              >
                {st}
              </Button>
            );
          })}
        </div>

        <div className="relative h-9 w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search order ID, customer, UPI..."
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
      </Card>

      {/* Compact Returns Table */}
      <Card className="overflow-hidden min-h-[260px]">
        {loading ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            Loading return requests...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            No return requests found.
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-5 font-semibold">Order</th>
                  <th className="py-3.5 px-4 font-semibold">Customer</th>
                  <th className="py-3.5 px-4 font-semibold">Reason</th>
                  <th className="py-3.5 px-4 font-semibold">Refund Mode</th>
                  <th className="py-3.5 px-4 font-semibold">Amount</th>
                  <th className="py-3.5 px-4 font-semibold">Update Step</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y border-border">
                {paginated.map((order) => {
                  const addr = order.shippingAddress || {};
                  const ret = order.returnInfo || {};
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
                          {ret.requestedAt
                            ? new Date(ret.requestedAt).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )
                            : "—"}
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

                      <td className="py-3.5 px-4 max-w-[200px]">
                        <p className="font-medium text-foreground truncate">
                          {ret.reason || "—"}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge variant="outline" className="text-[10px] whitespace-nowrap">
                          {ret.refundMethod || "UPI"}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                        ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          disabled={updatingId === order._id}
                          value={ret.status}
                          onChange={(e) =>
                            updateReturnStatus(order._id, e.target.value)
                          }
                          className={cn(
                            "h-8 px-2.5 rounded-lg text-xs font-medium border outline-none cursor-pointer bg-background",
                            RETURN_STYLE[ret.status] || "border-border"
                          )}
                        >
                          {RETURN_STATUSES.map((s) => (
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

      {/* Return Details & Admin Refund Approval Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <Card
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold font-mono">
                    Return #{selectedOrder._id.slice(-6).toUpperCase()}
                  </h2>
                  <Badge
                    variant="outline"
                    className={
                      RETURN_STYLE[selectedOrder.returnInfo?.status] || ""
                    }
                  >
                    {selectedOrder.returnInfo?.status}
                  </Badge>
                  <Badge variant="outline" className="uppercase text-[10px]">
                    {selectedOrder.paymentMethod || "COD"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Requested{" "}
                  {selectedOrder.returnInfo?.requestedAt
                    ? new Date(
                        selectedOrder.returnInfo.requestedAt
                      ).toLocaleString("en-IN")
                    : "—"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  disabled={updatingId === selectedOrder._id}
                  value={selectedOrder.returnInfo?.status}
                  onChange={(e) =>
                    updateReturnStatus(selectedOrder._id, e.target.value)
                  }
                  className={cn(
                    "h-8 px-2.5 rounded-lg text-xs font-medium border outline-none cursor-pointer bg-background",
                    RETURN_STYLE[selectedOrder.returnInfo?.status] ||
                      "border-border"
                  )}
                >
                  {RETURN_STATUSES.map((s) => (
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
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Reason & Pickup Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                  Return Reason &amp; Customer Note
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {selectedOrder.returnInfo?.reason || "—"}
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  {selectedOrder.returnInfo?.comments ||
                    "No extra comments provided."}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-500" />
                  Customer &amp; Pickup Address
                </p>
                <p className="text-sm font-semibold">
                  {selectedOrder.shippingAddress?.firstName}{" "}
                  {selectedOrder.shippingAddress?.lastName}
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  {selectedOrder.shippingAddress?.address}
                </p>
                <p className="text-muted-foreground">
                  {selectedOrder.shippingAddress?.city}
                  {selectedOrder.shippingAddress?.zip
                    ? ` - ${selectedOrder.shippingAddress.zip}`
                    : ""}
                </p>
                <p className="text-muted-foreground">
                  Phone: {selectedOrder.shippingAddress?.phone || "—"}
                </p>
              </div>
            </div>

            {/* Refund Destination & Admin Razorpay Approval */}
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-amber-500" />
                  Refund Destination Details
                </p>
                <Badge variant="outline">
                  {selectedOrder.returnInfo?.refundMethod || "Not specified"}
                </Badge>
              </div>

              {selectedOrder.returnInfo?.refundMethod === "UPI" &&
                selectedOrder.returnInfo?.upiId && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2">
                    <span className="text-muted-foreground">UPI ID</span>
                    <button
                      type="button"
                      onClick={() =>
                        copyField(selectedOrder.returnInfo.upiId, "UPI ID")
                      }
                      className="font-mono font-semibold text-foreground inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {selectedOrder.returnInfo.upiId}
                      {copiedText === selectedOrder.returnInfo.upiId ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-amber-500" />
                      )}
                    </button>
                  </div>
                )}

              {selectedOrder.returnInfo?.refundMethod === "Bank Transfer" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-lg border border-border bg-background px-3 py-2">
                    <span className="block text-[10px] text-muted-foreground uppercase">
                      Account Holder
                    </span>
                    <span className="font-semibold">
                      {selectedOrder.returnInfo.accountHolderName || "—"}
                    </span>
                  </div>
                  <div className="rounded-lg border border-border bg-background px-3 py-2">
                    <span className="block text-[10px] text-muted-foreground uppercase">
                      Bank Name
                    </span>
                    <span className="font-medium">
                      {selectedOrder.returnInfo.bankName || "—"}
                    </span>
                  </div>
                  <div className="rounded-lg border border-border bg-background px-3 py-2 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] text-muted-foreground uppercase">
                        Account Number
                      </span>
                      <span className="font-mono font-semibold">
                        {selectedOrder.returnInfo.accountNumber || "—"}
                      </span>
                    </div>
                    {selectedOrder.returnInfo.accountNumber && (
                      <button
                        type="button"
                        onClick={() =>
                          copyField(
                            selectedOrder.returnInfo.accountNumber,
                            "Account Number"
                          )
                        }
                        className="text-amber-500 cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="rounded-lg border border-border bg-background px-3 py-2">
                    <span className="block text-[10px] text-muted-foreground uppercase">
                      IFSC Code
                    </span>
                    <span className="font-mono font-semibold">
                      {selectedOrder.returnInfo.ifscCode || "—"}
                    </span>
                  </div>
                </div>
              )}

              {selectedOrder.returnInfo?.refundMethod === "Original Payment" && (
                <div className="rounded-lg border border-border bg-background px-3 py-2 space-y-1">
                  <p className="font-medium text-foreground">
                    Customer opted for refund to Original Razorpay Payment Source
                  </p>
                  {selectedOrder.razorpayPaymentId && (
                    <p className="font-mono text-[11px] text-muted-foreground">
                      Razorpay Payment ID: {selectedOrder.razorpayPaymentId}
                    </p>
                  )}
                </div>
              )}

              {/* Admin-Only Razorpay Refund Trigger */}
              {selectedOrder.paymentMethod === "ONLINE" &&
                selectedOrder.razorpayPaymentId && (
                  <div className="pt-2 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
                    {selectedOrder.returnInfo?.razorpayRefundId ? (
                      <div className="flex items-center gap-2 text-emerald-500 font-semibold">
                        <ShieldCheck className="h-4 w-4" />
                        <span>
                          Razorpay Refund Issued (
                          <span className="font-mono">
                            {selectedOrder.returnInfo.razorpayRefundId}
                          </span>
                          )
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="text-[11px] text-muted-foreground">
                          Paid via Razorpay (
                          <span className="font-mono">
                            {selectedOrder.razorpayPaymentId}
                          </span>
                          ) • Refund ₹
                          {Number(
                            selectedOrder.totalAmount || 0
                          ).toLocaleString("en-IN")}
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          disabled={refundingId === selectedOrder._id}
                          onClick={() =>
                            approveRazorpayRefund(selectedOrder._id)
                          }
                          className="bg-emerald-600 hover:bg-emerald-500 text-white h-8 px-4 text-xs"
                        >
                          {refundingId === selectedOrder._id ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            "Approve & Refund via Razorpay"
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                )}
            </div>

            {/* Items in Order */}
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-amber-500" />
                Order Items ({selectedOrder.items?.length || 0})
              </p>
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
                          className="w-10 h-10 rounded-lg object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-muted border border-border flex items-center justify-center shrink-0">
                          <Package className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-medium truncate">{item.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          Qty: {item.qty} × ₹
                          {Number(item.salePrice || 0).toLocaleString("en-IN")}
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
              <div className="flex justify-between items-center rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm font-bold">
                <span>Total Refundable Amount</span>
                <span>
                  ₹
                  {Number(selectedOrder.totalAmount || 0).toLocaleString(
                    "en-IN"
                  )}
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
