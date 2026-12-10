"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Loader2, MessageSquarePlus, Star } from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";

export default function ProductReviews({ productId, productName }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStar, setFilterStar] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hoverStar, setHoverStar] = useState(0);
  const [form, setForm] = useState({
    reviewerName: "",
    reviewerEmail: "",
    rating: 5,
    title: "",
    comment: "",
  });

  useEffect(() => {
    if (!productId) return;
    let active = true;

    client
      .get(`/reviews?productId=${productId}&status=Approved`)
      .then((res) => {
        if (active && res.data?.success) {
          setReviews(res.data.reviews || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    client
      .get("/user/get-me")
      .then((res) => {
        if (active && res.data?.success && res.data.user) {
          setForm((prev) => ({
            ...prev,
            reviewerName: prev.reviewerName || res.data.user.name || "",
            reviewerEmail: prev.reviewerEmail || res.data.user.email || "",
          }));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [productId]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0
        ? (
            reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / total
          ).toFixed(1)
        : "0.0";

    const breakdown = [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => Number(r.rating) === star).length;
      return {
        star,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });

    return { total, avg, breakdown };
  }, [reviews]);

  const visibleReviews = useMemo(() => {
    if (!filterStar) return reviews;
    return reviews.filter((r) => Number(r.rating) === filterStar);
  }, [reviews, filterStar]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.reviewerName.trim() || !form.comment.trim()) {
      toast.error("Please enter your name and review");
      return;
    }

    try {
      setSubmitting(true);
      const res = await client.post("/reviews/create", {
        productId,
        reviewerName: form.reviewerName.trim(),
        reviewerEmail: form.reviewerEmail.trim(),
        rating: form.rating,
        title: form.title.trim(),
        comment: form.comment.trim(),
        status: "Approved",
      });

      if (res.data?.success && res.data.review) {
        toast.success("Thank you! Your review has been published.");
        setReviews((prev) => [res.data.review, ...prev]);
        setForm((prev) => ({
          ...prev,
          rating: 5,
          title: "",
          comment: "",
        }));
        setShowForm(false);
        setFilterStar(0);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="pt-2">
      <div className="bg-white rounded-2xl border border-[#e8e0d5] p-5 sm:p-7 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#efe7dd] pb-4">
          <div>
            <p className="uppercase text-[10px] tracking-[1.8px] text-[#8b5e3c] font-semibold">
              Verified Feedback
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#2c2016] mt-0.5">
              Customer Reviews &amp; Ratings
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2c2016] hover:bg-[#3f2e20] text-white text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
          >
            <MessageSquarePlus className="h-4 w-4" />
            {showForm ? "Close Form" : "Write a Review"}
          </button>
        </div>

        {/* Review Submission Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-[#e8e0d5] bg-[#FAF7F4] p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#2c2016]">
                  Rate {productName || "this product"}
                </h3>
                <p className="text-xs text-[#6d5c4d]">
                  Select stars and share your experience
                </p>
              </div>

              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= (hoverStar || form.rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverStar(star)}
                      onMouseLeave={() => setHoverStar(0)}
                      onClick={() => setForm({ ...form, rating: star })}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          filled
                            ? "text-amber-500 fill-amber-500"
                            : "text-[#d5cabd]"
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-semibold text-[#8b5e3c]">
                  {form.rating} / 5
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#6d5c4d] mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.reviewerName}
                  onChange={(e) =>
                    setForm({ ...form, reviewerName: e.target.value })
                  }
                  placeholder="Aarav Mehta"
                  className="w-full border border-[#e6dccf] bg-white rounded-xl px-3.5 py-2 text-xs text-[#2c2016] outline-none focus:border-[#8b5e3c]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6d5c4d] mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={form.reviewerEmail}
                  onChange={(e) =>
                    setForm({ ...form, reviewerEmail: e.target.value })
                  }
                  placeholder="aarav@example.com"
                  className="w-full border border-[#e6dccf] bg-white rounded-xl px-3.5 py-2 text-xs text-[#2c2016] outline-none focus:border-[#8b5e3c]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6d5c4d] mb-1">
                Review Headline
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Beautiful teak finish & sturdy craftsmanship"
                className="w-full border border-[#e6dccf] bg-white rounded-xl px-3.5 py-2 text-xs text-[#2c2016] outline-none focus:border-[#8b5e3c]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6d5c4d] mb-1">
                Your Review *
              </label>
              <textarea
                rows={3}
                required
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                placeholder="Tell shoppers about quality, comfort, finish and delivery..."
                className="w-full border border-[#e6dccf] bg-white rounded-xl p-3 text-xs text-[#2c2016] outline-none focus:border-[#8b5e3c]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl border border-[#e6dccf] bg-white text-xs font-medium text-[#6d5c4d] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-[#8b5e3c] hover:bg-[#704625] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        )}

        {/* Summary + Review List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Rating Overview */}
          <div className="lg:col-span-4 rounded-xl border border-[#efe7dd] bg-[#FAF7F4]/70 p-4 sm:p-5 space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-[#2c2016]">
                {stats.avg}
              </span>
              <div>
                <div className="flex items-center gap-0.5 text-amber-500">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-4 w-4 ${
                        n <= Math.round(Number(stats.avg))
                          ? "fill-amber-500"
                          : "text-[#d5cabd]"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-[#6d5c4d] mt-1">
                  Based on {stats.total} review{stats.total === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {stats.breakdown.map((row) => (
                <button
                  key={row.star}
                  type="button"
                  onClick={() =>
                    setFilterStar((prev) => (prev === row.star ? 0 : row.star))
                  }
                  className={`w-full flex items-center gap-2.5 text-xs py-0.5 rounded cursor-pointer transition ${
                    filterStar === row.star ? "font-bold text-[#8b5e3c]" : ""
                  }`}
                >
                  <span className="w-8 text-left text-[#6d5c4d]">
                    {row.star} ★
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-[#ebe3d8] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-[#6d5c4d]">
                    {row.count}
                  </span>
                </button>
              ))}
            </div>

            {filterStar > 0 && (
              <button
                type="button"
                onClick={() => setFilterStar(0)}
                className="text-xs font-semibold text-[#8b5e3c] hover:underline cursor-pointer"
              >
                Show all ratings
              </button>
            )}
          </div>

          {/* Right Reviews List */}
          <div className="lg:col-span-8 space-y-3">
            {loading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-24 rounded-xl bg-[#FAF7F4]" />
                <div className="h-24 rounded-xl bg-[#FAF7F4]" />
              </div>
            ) : visibleReviews.length === 0 ? (
              <div className="rounded-xl border border-[#efe7dd] bg-[#FAF7F4]/60 p-8 text-center space-y-2">
                <Star className="h-6 w-6 mx-auto text-[#8b5e3c]" />
                <p className="text-sm font-semibold text-[#2c2016]">
                  {filterStar
                    ? `No ${filterStar}-star reviews yet`
                    : "Be the first to review this piece"}
                </p>
                <p className="text-xs text-[#6d5c4d]">
                  Share how this Nestro design looks and feels in your home.
                </p>
              </div>
            ) : (
              visibleReviews.map((rev) => (
                <div
                  key={rev._id}
                  className="rounded-xl border border-[#efe7dd] bg-[#FAF7F4]/50 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#2c2016] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {rev.reviewerName?.charAt(0)?.toUpperCase() || "C"}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#2c2016]">
                          {rev.reviewerName}
                        </p>
                        <p className="text-[11px] text-[#6d5c4d]">
                          {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= rev.rating
                              ? "fill-amber-500"
                              : "text-[#d5cabd]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {rev.title && (
                    <p className="text-xs sm:text-sm font-semibold text-[#2c2016]">
                      {rev.title}
                    </p>
                  )}
                  <p className="text-xs sm:text-sm text-[#4a3e33] leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
