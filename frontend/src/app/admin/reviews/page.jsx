"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";
import { fetchProduct } from "@/utils/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TablePagination } from "@/components/ui/table-pagination";
import { cn } from "@/lib/utils";

const selectClass =
  "flex h-9 w-full rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs outline-none focus:ring-2 focus:ring-ring cursor-pointer";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [form, setForm] = useState({
    productId: "",
    reviewerName: "",
    reviewerEmail: "",
    rating: "5",
    title: "",
    comment: "",
  });

  const loadReviews = async () => {
    try {
      const res = await client.get("/reviews");
      if (res.data?.success) setReviews(res.data.reviews || []);
    } catch {
      toast.error("Failed to fetch reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([client.get("/reviews"), fetchProduct()])
      .then(([revRes, prodRes]) => {
        if (!active) return;
        if (revRes.data?.success) setReviews(revRes.data.reviews || []);
        setProducts(prodRes?.products || []);
      })
      .catch(() => {
        if (active) toast.error("Failed to fetch reviews");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const addReview = async (e) => {
    e.preventDefault();
    if (!form.productId || !form.reviewerName || !form.comment) {
      toast.error("Select a product, reviewer name and comment");
      return;
    }
    try {
      setSaving(true);
      const res = await client.post("/reviews/create", form);
      if (res.data?.success) {
        toast.success(res.data.message);
        setModalOpen(false);
        setForm({
          productId: "",
          reviewerName: "",
          reviewerEmail: "",
          rating: "5",
          title: "",
          comment: "",
        });
        loadReviews();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add review");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const res = await client.patch(`/reviews/status-update/${id}`);
      if (res.data?.success) {
        toast.success(res.data.message);
        loadReviews();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update");
    }
  };

  const deleteHandler = async (id) => {
    if (!confirm("Delete this review?")) return;
    try {
      const res = await client.delete(`/reviews/delete/${id}`);
      if (res.data?.success) {
        toast.success(res.data.message);
        loadReviews();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.reviewerName?.toLowerCase().includes(q) ||
        r.productId?.name?.toLowerCase().includes(q) ||
        r.comment?.toLowerCase().includes(q)
      );
    });
  }, [reviews, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const avgRating = useMemo(() => {
    if (!reviews.length) return "0.0";
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Reviews &amp; Ratings
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Moderate customer ratings, feedback and product endorsements
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => setModalOpen(true)}
          className="h-9 text-xs bg-amber-600 text-white hover:bg-amber-500 self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Review
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Average Rating</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-2xl font-bold">{avgRating}</span>
            <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Total Reviews</p>
          <p className="text-2xl font-bold mt-2">{reviews.length}</p>
        </Card>
        <Card className="p-4 col-span-2 lg:col-span-1">
          <p className="text-xs text-muted-foreground">Approved Published</p>
          <p className="text-2xl font-bold mt-2 text-emerald-500">
            {reviews.filter((r) => r.status === "Approved").length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["All", "Approved", "Pending", "Hidden"].map((st) => (
            <Button
              key={st}
              type="button"
              size="sm"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => {
                setStatusFilter(st);
                setCurrentPage(1);
              }}
              className={cn(
                "h-8 text-xs",
                statusFilter === st &&
                  "bg-amber-600 text-white hover:bg-amber-500 border-amber-600"
              )}
            >
              {st}
            </Button>
          ))}
        </div>

        <div className="relative h-9 sm:w-72">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search reviewer, product or text..."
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

      {/* Reviews Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            Loading reviews...
          </div>
        ) : paginated.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            No reviews found yet.
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-5 font-semibold">Product</th>
                  <th className="py-3.5 px-4 font-semibold">Reviewer</th>
                  <th className="py-3.5 px-4 font-semibold">Rating</th>
                  <th className="py-3.5 px-4 font-semibold">Review</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-5 font-semibold text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y border-border">
                {paginated.map((r) => (
                  <tr
                    key={r._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        {r.productId?.thumbnail && (
                          <img
                            src={r.productId.thumbnail}
                            alt={r.productId.name || "Product"}
                            className="w-9 h-9 rounded-lg object-cover border border-border shrink-0"
                          />
                        )}
                        <span className="font-semibold truncate max-w-[160px]">
                          {r.productId?.name || "Deleted Product"}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium">{r.reviewerName}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {r.reviewerEmail || "Verified Customer"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[...Array(5)].map((_, idx) => (
                          <Star
                            key={idx}
                            className={cn(
                              "h-3.5 w-3.5",
                              idx < r.rating ? "fill-amber-400" : "opacity-25"
                            )}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      {r.title && (
                        <p className="font-semibold text-foreground">
                          {r.title}
                        </p>
                      )}
                      <p className="text-muted-foreground line-clamp-2">
                        {r.comment}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => toggleStatus(r._id)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition",
                          r.status === "Approved"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-500"
                        )}
                      >
                        {r.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteHandler(r._id)}
                        aria-label="Delete review"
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

      {/* Add Review Modal */}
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
              <h3 className="text-base font-semibold">Add Product Review</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={addReview} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Product *
                </label>
                <select
                  required
                  value={form.productId}
                  onChange={(e) =>
                    setForm({ ...form, productId: e.target.value })
                  }
                  className={selectClass}
                >
                  <option value="">Select Product</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Reviewer Name *
                  </label>
                  <Input
                    type="text"
                    required
                    value={form.reviewerName}
                    onChange={(e) =>
                      setForm({ ...form, reviewerName: e.target.value })
                    }
                    placeholder="Priya Sharma"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Rating
                  </label>
                  <select
                    value={form.rating}
                    onChange={(e) =>
                      setForm({ ...form, rating: e.target.value })
                    }
                    className={selectClass}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={String(n)}>
                        {n} Star{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Headline
                </label>
                <Input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Solid wood finish & comfortable cushions"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Review Comment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.comment}
                  onChange={(e) =>
                    setForm({ ...form, comment: e.target.value })
                  }
                  placeholder="Share customer review feedback..."
                  className="w-full rounded-lg border border-border bg-background p-3 text-xs outline-none focus:ring-2 focus:ring-ring"
                />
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
                  Publish Review
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
