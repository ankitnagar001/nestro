"use client";

import React, { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Images,
  Loader2,
  Ruler,
  Save,
  Sparkles,
  Tag,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { fecthcategory, fecthproductById, fectroomApi } from "@/utils/api";
import client from "@/utils/helper";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const selectClass =
  "flex h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-sm text-foreground shadow-xs outline-none focus:ring-2 focus:ring-ring cursor-pointer";

const textareaClass =
  "flex w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring";

export default function EditProductPage({ params }) {
  const { prod_id } = use(params);
  const router = useRouter();
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [categories, setCategories] = useState([]);
  const [preview, setPreview] = useState("");
  const [product, setProduct] = useState({
    roomId: "",
    categoryId: "",
    name: "",
    slug: "",
    originalPrice: "",
    salePrice: "",
    shortDescription: "",
    description: "",
    material: "",
    width: "",
    height: "",
    depth: "",
    discount: "",
    color: "",
    weight: "",
    featured: false,
    bestSeller: false,
    newArrival: false,
    thumbnail: null,
  });

  useEffect(() => {
    let active = true;
    Promise.all([fecthcategory(), fectroomApi(), fecthproductById(prod_id)])
      .then(([catRes, roomRes, prodRes]) => {
        if (!active) return;
        setCategories(catRes?.data || []);
        setRooms(roomRes?.data || []);
        if (prodRes?.success && prodRes.product) {
          const p = prodRes.product;
          setProduct({
            roomId: p.roomId?._id || p.roomId || "",
            categoryId: p.categoryId?._id || p.categoryId || "",
            name: p.name || "",
            slug: p.slug || "",
            originalPrice: p.originalPrice ?? "",
            salePrice: p.salePrice ?? "",
            shortDescription: p.shortDescription || "",
            description: p.description || "",
            material: p.material || "",
            width: p.dimension?.width ?? "",
            height: p.dimension?.height ?? "",
            depth: p.dimension?.depth ?? "",
            discount: p.discount ?? "",
            color: p.color || "",
            weight: p.weight ?? "",
            featured: Boolean(p.featured),
            bestSeller: Boolean(p.bestSeller),
            newArrival: Boolean(p.newArrival),
            thumbnail: null,
          });
          setPreview(p.thumbnail || "");
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load product details");
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [prod_id]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...product, [name]: value };
    if (name === "name") {
      updated.slug = value
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "");
    }
    const orig = Number(updated.originalPrice);
    const sale = Number(updated.salePrice);
    if (orig > 0 && updated.salePrice !== "" && sale >= 0) {
      updated.discount = Math.max(0, Math.round(((orig - sale) / orig) * 100));
    } else {
      updated.discount = "";
    }
    setProduct(updated);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProduct((prev) => ({ ...prev, thumbnail: file }));
    setPreview(URL.createObjectURL(file));
  };

  const savings = useMemo(() => {
    const orig = Number(product.originalPrice || 0);
    const sale = Number(product.salePrice || 0);
    return orig > sale && sale > 0 ? orig - sale : 0;
  }, [product.originalPrice, product.salePrice]);

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!product.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (
      product.originalPrice !== "" &&
      product.salePrice !== "" &&
      Number(product.salePrice) > Number(product.originalPrice)
    ) {
      toast.error("Sale price cannot be higher than original price");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    Object.entries(product).forEach(([key, val]) => {
      if (key === "thumbnail") {
        if (val instanceof File) formData.append("thumbnail", val);
      } else if (val !== null && val !== undefined && val !== "") {
        formData.append(key, val);
      }
    });

    try {
      const res = await client.put(`/product/edit/${prod_id}`, formData);
      toast.success(res.data.message || "Product updated");
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update product");
    } finally {
      setLoading(false);
    }
  };

  const toggleFlags = [
    {
      key: "featured",
      label: "Featured Product",
      desc: "Highlight on store hero and curated sections",
    },
    {
      key: "bestSeller",
      label: "Best Seller",
      desc: "Show inside Home Best Sellers slider",
    },
    {
      key: "newArrival",
      label: "New Arrival",
      desc: "Feature in Just Landed showcase",
    },
  ];

  return (
    <form onSubmit={submitHandler} className="space-y-6 pb-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/products">
            <Button type="button" variant="outline" size="icon" aria-label="Back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Edit Product</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Update pricing, specifications, thumbnail or visibility flags
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          <Link href={`/admin/products/addImages/${prod_id}`}>
            <Button type="button" variant="outline" size="sm" className="h-9">
              <Images className="h-3.5 w-3.5" />
              Gallery Photos
            </Button>
          </Link>
          <Link href="/admin/products">
            <Button type="button" variant="outline" size="sm" className="h-9">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            size="sm"
            disabled={loading || fetching}
            className="h-9 px-5 bg-amber-600 text-white hover:bg-amber-500"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {fetching ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-pulse">
          <div className="xl:col-span-8 space-y-5">
            <Card className="h-64 p-6" />
            <Card className="h-40 p-6" />
          </div>
          <div className="xl:col-span-4 space-y-5">
            <Card className="h-48 p-6" />
            <Card className="h-64 p-6" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 8 columns */}
          <div className="xl:col-span-8 space-y-5">
            {/* Basic Information */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Basic Information</CardTitle>
                <CardDescription>
                  Product title, URL slug, and customer-facing descriptions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Product Name *
                    </label>
                    <Input
                      type="text"
                      name="name"
                      required
                      value={product.name}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      URL Slug
                    </label>
                    <Input
                      type="text"
                      name="slug"
                      value={product.slug}
                      onChange={handleFieldChange}
                      className="font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Short Description
                  </label>
                  <textarea
                    name="shortDescription"
                    value={product.shortDescription}
                    onChange={handleFieldChange}
                    rows={2}
                    className={textareaClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Full Description
                  </label>
                  <textarea
                    name="description"
                    value={product.description}
                    onChange={handleFieldChange}
                    rows={5}
                    className={textareaClass}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader className="pb-4 flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Tag className="h-4 w-4 text-amber-500" />
                    Pricing &amp; Discount
                  </CardTitle>
                  <CardDescription>
                    Discount percentage updates automatically from MRP vs Sale
                    price
                  </CardDescription>
                </div>
                {product.discount !== "" && (
                  <Badge variant="success">
                    {product.discount}% OFF
                    {savings > 0
                      ? ` · Saves ₹${savings.toLocaleString("en-IN")}`
                      : ""}
                  </Badge>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Original Price (₹)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      name="originalPrice"
                      value={product.originalPrice}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Sale Price (₹)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      name="salePrice"
                      value={product.salePrice}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Discount (%)
                    </label>
                    <Input
                      type="number"
                      name="discount"
                      value={product.discount}
                      readOnly
                      className="bg-muted/50 cursor-not-allowed"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Specifications & Dimensions */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-amber-500" />
                  Specifications &amp; Dimensions
                </CardTitle>
                <CardDescription>
                  Material palette, finish, weight, and physical sizing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Material
                    </label>
                    <Input
                      type="text"
                      name="material"
                      value={product.material}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Color / Finish
                    </label>
                    <Input
                      type="text"
                      name="color"
                      value={product.color}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Weight (kg)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      step="0.1"
                      name="weight"
                      value={product.weight}
                      onChange={handleFieldChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Width (cm)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      name="width"
                      value={product.width}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Height (cm)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      name="height"
                      value={product.height}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Depth (cm)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      name="depth"
                      value={product.depth}
                      onChange={handleFieldChange}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right 4 columns */}
          <div className="xl:col-span-4 space-y-5">
            {/* Organization */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Organization</CardTitle>
                <CardDescription>
                  Store category and room space assignment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Category
                  </label>
                  <select
                    name="categoryId"
                    value={product.categoryId}
                    onChange={handleFieldChange}
                    className={selectClass}
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Room Type
                  </label>
                  <select
                    name="roomId"
                    value={product.roomId}
                    onChange={handleFieldChange}
                    className={selectClass}
                  >
                    <option value="">Select Room</option>
                    {rooms.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Thumbnail */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <ImagePlus className="h-4 w-4 text-amber-500" />
                  Product Thumbnail
                </CardTitle>
                <CardDescription>
                  Keep current photo or upload a replacement thumbnail
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {preview ? (
                  <>
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted">
                      <img
                        src={preview}
                        alt={product.name || "Product thumbnail"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground truncate">
                        {product.thumbnail
                          ? product.thumbnail.name
                          : "Current thumbnail"}
                      </span>
                      <label className="px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-accent cursor-pointer font-medium transition shrink-0">
                        Replace Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </>
                ) : (
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-amber-500/60 bg-muted/30 rounded-xl p-8 text-center cursor-pointer transition">
                    <UploadCloud className="h-6 w-6 text-amber-500 mb-2" />
                    <span className="text-xs font-medium">
                      Click to upload thumbnail
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </CardContent>
            </Card>

            {/* Merchandising Flags */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Merchandising
                </CardTitle>
                <CardDescription>
                  Control storefront highlights and showcase sections
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {toggleFlags.map((flag) => {
                  const checked = Boolean(product[flag.key]);
                  return (
                    <button
                      key={flag.key}
                      type="button"
                      onClick={() =>
                        setProduct((prev) => ({
                          ...prev,
                          [flag.key]: !prev[flag.key],
                        }))
                      }
                      className={cn(
                        "w-full flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer",
                        checked
                          ? "border-amber-500/50 bg-amber-500/10"
                          : "border-border bg-muted/30 hover:bg-muted/60"
                      )}
                    >
                      <div>
                        <p className="text-xs font-semibold">{flag.label}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {flag.desc}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition",
                          checked
                            ? "bg-amber-600 border-amber-600 text-white"
                            : "border-border bg-background"
                        )}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </form>
  );
}
