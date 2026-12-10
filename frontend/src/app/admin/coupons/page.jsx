"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Copy,
  Loader2,
  Percent,
  Plus,
  Search,
  Tag,
  Trash2,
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

const selectClass =
  "flex h-9 w-full rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs outline-none focus:ring-2 focus:ring-ring cursor-pointer";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [form, setForm] = useState({
    code: "",
    title: "",
    discountType: "percentage",
    discountValue: "",
    minOrderAmount: "",
    maxDiscount: "",
    usageLimit: "100",
    expiresAt: "",
  });

  const loadCoupons = async () => {
    try {
      const res = await client.get("/coupons");
      if (res.data?.success) setCoupons(res.data.coupons || []);
    } catch {
      toast.error("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    client
      .get("/coupons")
      .then((res) => {
        if (active && res.data?.success) setCoupons(res.data.coupons || []);
      })
      .catch(() => {
        if (active) toast.error("Failed to load coupons");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const createHandler = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim() || !form.discountValue) {
      toast.error("Please enter coupon code, title and discount value");
      return;
    }

    try {
      setSaving(true);
      const res = await client.post("/coupons/create", form);
      if (res.data?.success) {
        toast.success(res.data.message || "Coupon created");
        setModalOpen(false);
        setForm({
          code: "",
          title: "",
          discountType: "percentage",
          discountValue: "",
          minOrderAmount: "",
          maxDiscount: "",
          usageLimit: "100",
          expiresAt: "",
        });
        loadCoupons();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create coupon");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const res = await client.patch(`/coupons/status-update/${id}`);
      if (res.data?.success) {
        toast.success(res.data.message);
        loadCoupons();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status");
    }
  };

  const deleteHandler = async (id) => {
    if (!confirm("Delete this coupon?")) return;
    try {
      const res = await client.delete(`/coupons/delete/${id}`);
      if (res.data?.success) {
        toast.success(res.data.message);
        loadCoupons();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete");
    }
  };

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Copied ${code}`);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return coupons.filter((c) => {
      if (!q) return true;
      return (
        c.code?.toLowerCase().includes(q) ||
        c.title?.toLowerCase().includes(q)
      );
    });
  }, [coupons, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const activeCount = coupons.filter((c) => Boolean(c.isActive)).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Coupons &amp; Offers
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Create promo codes, seasonal discounts and minimum-spend rules
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => setModalOpen(true)}
          className="h-9 text-xs bg-amber-600 text-white hover:bg-amber-500 self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Coupon
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Total Offers</span>
            <Tag className="h-3.5 w-3.5" />
          </div>
          <p className="text-2xl font-bold mt-2">{coupons.length}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Campaigns</span>
            <Percent className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold mt-2 text-emerald-500">
            {activeCount}
          </p>
        </Card>
        <Card className="p-4 col-span-2 lg:col-span-1">
          <p className="text-xs text-muted-foreground">Total Redemptions</p>
          <p className="text-2xl font-bold mt-2 text-amber-500">
            {coupons.reduce((s, c) => s + Number(c.usedCount || 0), 0)}
          </p>
        </Card>
      </div>

      {/* Search */}
      <Card className="p-4">
        <div className="relative h-9 sm:w-80">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search coupon code or offer title..."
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

      {/* Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            Loading coupons...
          </div>
        ) : paginated.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            No coupons created yet. Click &ldquo;Create Coupon&rdquo; to launch an offer.
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-5 font-semibold">Code &amp; Title</th>
                  <th className="py-3.5 px-4 font-semibold">Discount</th>
                  <th className="py-3.5 px-4 font-semibold">Min Order</th>
                  <th className="py-3.5 px-4 font-semibold">Usage</th>
                  <th className="py-3.5 px-4 font-semibold">Expires</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-5 font-semibold text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y border-border">
                {paginated.map((c) => (
                  <tr
                    key={c._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono font-bold">
                          {c.code}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => copyCode(c.code)}
                          className="text-muted-foreground hover:text-foreground cursor-pointer"
                          title="Copy code"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        {c.title}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-amber-500">
                      {c.discountType === "percentage"
                        ? `${c.discountValue}% OFF`
                        : `₹${Number(c.discountValue).toLocaleString("en-IN")} OFF`}
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground">
                      {c.minOrderAmount > 0
                        ? `₹${Number(c.minOrderAmount).toLocaleString("en-IN")}`
                        : "No minimum"}
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground">
                      {c.usedCount || 0} / {c.usageLimit || 100}
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap">
                      {c.expiresAt
                        ? new Date(c.expiresAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "Never"}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => toggleStatus(c._id)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition",
                          c.isActive
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                            : "border-rose-500/30 bg-rose-500/10 text-rose-500"
                        )}
                      >
                        {c.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteHandler(c._id)}
                        aria-label="Delete coupon"
                        className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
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

      {/* Create Coupon Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <Card
            className="max-w-lg w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">Create Coupon Offer</h3>
                <p className="text-xs text-muted-foreground">
                  Set code, discount amount, minimum cart value and limit
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={createHandler} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Promo Code *
                  </label>
                  <Input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) =>
                      setForm({ ...form, code: e.target.value.toUpperCase() })
                    }
                    placeholder="NESTRO15"
                    className="font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Offer Title *
                  </label>
                  <Input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Summer Living Room Sale"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Discount Type
                  </label>
                  <select
                    value={form.discountType}
                    onChange={(e) =>
                      setForm({ ...form, discountType: e.target.value })
                    }
                    className={selectClass}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Discount Value *
                  </label>
                  <Input
                    type="number"
                    min="1"
                    required
                    value={form.discountValue}
                    onChange={(e) =>
                      setForm({ ...form, discountValue: e.target.value })
                    }
                    placeholder="15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Min Order (₹)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={form.minOrderAmount}
                    onChange={(e) =>
                      setForm({ ...form, minOrderAmount: e.target.value })
                    }
                    placeholder="10000"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Usage Limit
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={form.usageLimit}
                    onChange={(e) =>
                      setForm({ ...form, usageLimit: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Expiry Date
                  </label>
                  <Input
                    type="date"
                    value={form.expiresAt}
                    onChange={(e) =>
                      setForm({ ...form, expiresAt: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={saving}
                  className="bg-amber-600 text-white hover:bg-amber-500"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Create Offer
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
