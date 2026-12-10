"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  ImagePlus,
  Loader2,
  Package,
  Pencil,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import ProductBtn from "@/component/admin/ProductBtn";
import { fecthproductById } from "@/utils/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ProductView({ params }) {
  const { id } = use(params);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState("");

  useEffect(() => {
    let active = true;
    if (!id) return;

    fecthproductById(id)
      .then((res) => {
        if (active && res?.success && res?.product) {
          setProduct(res.product);
          setActiveImage(res.product.thumbnail || res.product.images?.[0] || "");
        }
      })
      .catch((error) => {
        if (active) toast.error(error?.message || "Failed to load product");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-7 w-7 animate-spin text-amber-500" />
        <p className="text-xs uppercase tracking-wider">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <Card className="max-w-lg mx-auto mt-10 p-8 text-center space-y-4">
        <Package className="h-8 w-8 mx-auto text-muted-foreground" />
        <div>
          <h2 className="text-base font-semibold">Product not found</h2>
          <p className="text-xs text-muted-foreground mt-1">
            This product may have been removed or the ID is invalid.
          </p>
        </div>
        <Link href="/admin/products">
          <Button variant="outline" size="sm">
            Back to Products
          </Button>
        </Link>
      </Card>
    );
  }

  const gallery = [
    ...(product.thumbnail ? [product.thumbnail] : []),
    ...(Array.isArray(product.images) ? product.images : []),
  ].filter((url, idx, arr) => url && arr.indexOf(url) === idx);

  const orig = Number(product.originalPrice || 0);
  const sale = Number(product.salePrice || 0);
  const savings = Math.max(0, orig - sale);

  return (
    <div className="max-w-6xl space-y-6 pb-10">
      {/* Top Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/products">
            <Button type="button" variant="outline" size="icon" aria-label="Back to products">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                {product.name}
              </h1>
              <Badge
                variant="outline"
                className={
                  product.status
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-500"
                }
              >
                {product.status ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground font-mono mt-0.5 truncate">
              #{product._id?.slice(-6).toUpperCase()} • /{product.slug}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/store/product_deatils/${product._id}`} target="_blank">
            <Button type="button" variant="outline" size="sm" className="h-9 text-xs">
              <ExternalLink className="h-3.5 w-3.5" />
              Storefront
            </Button>
          </Link>
          <Link href={`/admin/products/addImages/${product._id}`}>
            <Button type="button" variant="outline" size="sm" className="h-9 text-xs">
              <ImagePlus className="h-3.5 w-3.5" />
              Images ({gallery.length})
            </Button>
          </Link>
          <Link href={`/admin/products/edit/${product._id}`}>
            <Button
              type="button"
              size="sm"
              className="h-9 px-4 text-xs bg-amber-600 text-white hover:bg-amber-500"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Product Media Preview */}
        <Card className="lg:col-span-4 overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Product Media</CardTitle>
            <CardDescription>
              Thumbnail &amp; gallery preview ({gallery.length} images)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-square w-full rounded-xl border border-border bg-muted/40 overflow-hidden flex items-center justify-center">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Package className="h-10 w-10 text-muted-foreground" />
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`aspect-square rounded-lg overflow-hidden border transition cursor-pointer ${
                      activeImage === imgUrl
                        ? "border-amber-500 ring-2 ring-amber-500/30"
                        : "border-border opacity-80 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-border space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Stock Availability</span>
                <Badge
                  variant="outline"
                  className={
                    product.stock
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-500"
                  }
                >
                  {product.stock ? "In Stock" : "Out of Stock"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Applied Discount</span>
                <span className="font-semibold text-amber-500">
                  {product.discount || 0}% OFF
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right: Structured Specifications & Merchandising */}
        <div className="lg:col-span-8 space-y-5">
          {/* Pricing Overview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Tag className="h-4 w-4 text-amber-500" />
                Pricing &amp; Classification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <InfoTile
                  label="Sale Price"
                  value={`₹${sale.toLocaleString("en-IN")}`}
                  highlight
                />
                <InfoTile
                  label="Original Price"
                  value={`₹${orig.toLocaleString("en-IN")}`}
                />
                <InfoTile label="Discount" value={`${product.discount || 0}%`} />
                <InfoTile
                  label="Customer Saves"
                  value={`₹${savings.toLocaleString("en-IN")}`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InfoTile
                  label="Category"
                  value={product?.categoryId?.name || "Uncategorized"}
                />
                <InfoTile
                  label="Room Type"
                  value={product?.roomId?.name || "Unassigned"}
                />
                <InfoTile label="URL Slug" value={product.slug} mono />
              </div>
            </CardContent>
          </Card>

          {/* Attributes */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Physical Attributes</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <InfoTile label="Material" value={product.material || "—"} />
              <InfoTile label="Color / Finish" value={product.color || "—"} />
              <InfoTile
                label="Weight"
                value={product.weight ? `${product.weight} kg` : "—"}
              />
            </CardContent>
          </Card>

          {/* Descriptions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Copy &amp; Descriptions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoTile
                label="Short Summary"
                value={product.shortDescription || "No short description"}
              />
              <InfoTile
                label="Full Product Description"
                value={product.description || "No full description"}
              />
            </CardContent>
          </Card>

          {/* Quick Flags & Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Merchandising Flags</CardTitle>
                <CardDescription>
                  Click any badge to toggle storefront visibility
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <ProductBtn
                  status={product.stock}
                  flag="stock"
                  id={product._id}
                  lable="In Stock"
                />
                <ProductBtn
                  status={product.bestSeller}
                  flag="bestSeller"
                  id={product._id}
                  lable="Best Seller"
                />
                <ProductBtn
                  status={product.newArrival}
                  flag="newArrival"
                  id={product._id}
                  lable="New Arrival"
                />
                <ProductBtn
                  status={product.featured}
                  flag="featured"
                  id={product._id}
                  lable="Featured"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-amber-500" />
                  Audit Timestamps
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium">
                    {product.createdAt
                      ? new Date(product.createdAt).toLocaleString("en-IN")
                      : "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="font-medium">
                    {product.updatedAt
                      ? new Date(product.updatedAt).toLocaleString("en-IN")
                      : "—"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoTile({ label, value, highlight = false, mono = false }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 px-3.5 py-2.5">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p
        className={`mt-1 text-sm font-medium break-words ${
          highlight ? "text-amber-500 font-bold" : "text-foreground"
        } ${mono ? "font-mono text-xs" : ""}`}
      >
        {value || "—"}
      </p>
    </div>
  );
}
