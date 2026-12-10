"use client";

import React, { useEffect, useMemo, useState } from "react";
import { endOfDay, startOfDay } from "date-fns";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/ui/table-pagination";
import { cn } from "@/lib/utils";

const FLOW_TABS = [
  { key: "All", label: "All Entries" },
  { key: "credit", label: "Money In (+)" },
  { key: "debit", label: "Money Out (-)" },
  { key: "pending", label: "Pending COD" },
];

export default function AdminTransactionsPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [flowFilter, setFlowFilter] = useState("All");
  const [dateRange, setDateRange] = useState(undefined);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [copiedVal, setCopiedVal] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const loadLedger = async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true);
      const res = await client.get("/transactions/all");
      if (res.data?.success) {
        setEntries(res.data.transactions || []);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    client
      .get("/transactions/all")
      .then((res) => {
        if (active && res.data?.success) {
          setEntries(res.data.transactions || []);
        }
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err?.response?.data?.message || "Failed to load transactions"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    const moneyIn = entries
      .filter((e) => e.flow === "credit")
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const moneyOut = entries
      .filter((e) => e.flow === "debit")
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const pending = entries
      .filter((e) => e.flow === "pending")
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
    return {
      net: moneyIn - moneyOut,
      moneyIn,
      moneyOut,
      pending,
    };
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      if (flowFilter !== "All" && item.flow !== flowFilter) return false;
      if (dateRange?.from) {
        if (!item.createdAt) return false;
        const d = new Date(item.createdAt);
        const from = startOfDay(dateRange.from);
        const to = endOfDay(dateRange.to || dateRange.from);
        if (d < from || d > to) return false;
      }
      if (!q) return true;
      return (
        item.orderId?.toLowerCase().includes(q) ||
        item.refId?.toLowerCase().includes(q) ||
        item.razorpayOrderId?.toLowerCase().includes(q) ||
        item.customerName?.toLowerCase().includes(q) ||
        item.customerEmail?.toLowerCase().includes(q) ||
        item.customerPhone?.toLowerCase().includes(q) ||
        item.gateway?.toLowerCase().includes(q)
      );
    });
  }, [entries, flowFilter, dateRange, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const copyRef = (val) => {
    if (!val) return;
    navigator.clipboard?.writeText(val);
    setCopiedVal(val);
    toast.success("Reference ID copied");
    setTimeout(() => setCopiedVal(""), 1600);
  };

  const exportCSV = () => {
    const rows = [
      ["Flow", "Description", "Gateway", "Reference ID", "Order ID", "Customer", "Phone", "Amount", "Date"],
      ...filtered.map((item) => [
        item.label,
        item.description,
        item.gateway,
        item.refId || "",
        item.orderId || "",
        item.customerName || "",
        item.customerPhone || "",
        item.flow === "debit" ? `-${item.amount}` : item.amount,
        item.createdAt ? new Date(item.createdAt).toISOString().slice(0, 10) : "",
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nestro-cashflow-ledger.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Wallet className="h-5 w-5 text-amber-500" />
            Payment Transactions
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Live cashflow ledger tracking incoming payments and outgoing refunds
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            dateRange={dateRange}
            onChange={(range) => {
              setDateRange(range);
              setCurrentPage(1);
            }}
            placeholder="Filter by date"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => loadLedger(true)}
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

      {/* Cashflow KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Net Balance (In - Out)
          </p>
          <p className="text-2xl font-bold mt-1.5">
            ₹{summary.net.toLocaleString("en-IN")}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Total Money In (+)
          </p>
          <p className="text-2xl font-bold mt-1.5 text-emerald-500">
            +₹{summary.moneyIn.toLocaleString("en-IN")}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Total Refunds Out (-)
          </p>
          <p className="text-2xl font-bold mt-1.5 text-rose-500">
            -₹{summary.moneyOut.toLocaleString("en-IN")}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">
            COD Pending Collection
          </p>
          <p className="text-2xl font-bold mt-1.5 text-amber-500">
            ₹{summary.pending.toLocaleString("en-IN")}
          </p>
        </Card>
      </div>

      {/* Flow Filter & Search */}
      <Card className="p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {FLOW_TABS.map((tab) => {
            const active = flowFilter === tab.key;
            return (
              <Button
                key={tab.key}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => {
                  setFlowFilter(tab.key);
                  setCurrentPage(1);
                }}
                className={cn(
                  "h-8 text-xs",
                  active &&
                    "bg-amber-600 text-white hover:bg-amber-500 border-amber-600"
                )}
              >
                {tab.label}
              </Button>
            );
          })}
        </div>

        <div className="relative h-9 w-full sm:w-72">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search pay ID, refund ID, order, customer..."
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

      {/* Cashflow Table (Read-Only Ledger) */}
      <Card className="overflow-hidden min-h-[260px]">
        {loading ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            Loading cashflow transactions...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            No transactions match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-5 font-semibold">Cashflow</th>
                  <th className="py-3.5 px-4 font-semibold">Details &amp; Reference</th>
                  <th className="py-3.5 px-4 font-semibold">Customer &amp; Order</th>
                  <th className="py-3.5 px-4 font-semibold">Method</th>
                  <th className="py-3.5 px-4 font-semibold">Amount</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y border-border">
                {paginated.map((item) => {
                  const isCredit = item.flow === "credit";
                  const isDebit = item.flow === "debit";
                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <Badge
                          variant="outline"
                          className={
                            isCredit
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                              : isDebit
                              ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
                              : "border-amber-500/30 bg-amber-500/10 text-amber-500"
                          }
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="h-3 w-3 mr-1" />
                          ) : isDebit ? (
                            <ArrowUpRight className="h-3 w-3 mr-1" />
                          ) : (
                            <Clock className="h-3 w-3 mr-1" />
                          )}
                          {item.label}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-medium text-foreground">
                          {item.description}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                          {item.refId || "—"} •{" "}
                          <span className="font-sans">
                            {new Date(item.createdAt).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold">{item.customerName}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {item.orderId
                            ? `Order #${item.orderId.slice(-6).toUpperCase()}`
                            : "—"}
                          {item.customerPhone ? ` • ${item.customerPhone}` : ""}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge variant="outline" className="text-[10px]">
                          {item.gateway}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-sm whitespace-nowrap">
                        <span
                          className={
                            isCredit
                              ? "text-emerald-500"
                              : isDebit
                              ? "text-rose-500"
                              : "text-amber-500"
                          }
                        >
                          {isCredit ? "+" : isDebit ? "-" : ""}₹
                          {Number(item.amount || 0).toLocaleString("en-IN")}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedEntry(item)}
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

      {/* Read-Only Payment Receipt Modal */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedEntry(null)}
        >
          <Card
            className="w-full max-w-lg p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <Badge
                  variant="outline"
                  className={
                    selectedEntry.flow === "credit"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                      : selectedEntry.flow === "debit"
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-500"
                  }
                >
                  {selectedEntry.label} • {selectedEntry.gateway}
                </Badge>
                <h2 className="text-xl font-bold mt-2">
                  {selectedEntry.flow === "credit"
                    ? "+"
                    : selectedEntry.flow === "debit"
                    ? "-"
                    : ""}
                  ₹{Number(selectedEntry.amount || 0).toLocaleString("en-IN")} INR
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {new Date(selectedEntry.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSelectedEntry(null)}
                aria-label="Close receipt"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Transaction Type</span>
                <span className="font-medium text-foreground">
                  {selectedEntry.description}
                </span>
              </div>

              {selectedEntry.refId && (
                <div className="flex justify-between items-center gap-2">
                  <span className="text-muted-foreground">Reference ID</span>
                  <button
                    type="button"
                    onClick={() => copyRef(selectedEntry.refId)}
                    className="font-mono text-sky-500 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {selectedEntry.refId}
                    {copiedVal === selectedEntry.refId ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
              )}

              {selectedEntry.razorpayOrderId && (
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">
                    Razorpay Order ID
                  </span>
                  <span className="font-mono text-foreground">
                    {selectedEntry.razorpayOrderId}
                  </span>
                </div>
              )}

              {selectedEntry.signatureVerified && (
                <div className="flex justify-between items-center pt-1.5 border-t border-border/60">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    Verification
                  </span>
                  <span className="text-emerald-500 font-semibold">
                    HMAC Verified ✓
                  </span>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1.5 text-xs">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                Customer &amp; Order
              </p>
              <p className="font-semibold text-sm">
                {selectedEntry.customerName}
              </p>
              <p className="text-muted-foreground">
                Order #{selectedEntry.orderId?.slice(-6).toUpperCase() || "—"}
                {selectedEntry.customerPhone
                  ? ` • ${selectedEntry.customerPhone}`
                  : ""}
              </p>
              {selectedEntry.customerEmail && (
                <p className="text-muted-foreground break-all">
                  {selectedEntry.customerEmail}
                </p>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
