"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Loader2,
  PackagePlus,
  Ruler,
  Sparkles,
  Tag,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { fecthcategory, fectroomApi } from "@/utils/api";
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

const REQUIRED_LABELS = {
  name: "Product Name",
  slug: "Slug",
  categoryId: "Category",
  roomId: "Room Type",
  originalPrice: "Original Price",
  salePrice: "Sale Price",
  material: "Material",
  color: "Color",
  weight: "Weight",
  width: "Width",
  height: "Height",
  depth: "Depth",
  shortDescription: "Short Description",
  description: "Full Description",
  thumbnail: "Product Thumbnail Image",
};

export default function AddProduct() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [categories, setCategories] = useState([]);
  const [previewUrl, setPreviewUrl] = useState("");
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
    Promise.all([fecthcategory(), fectroomApi()])
      .then(([catRes, roomRes]) => {
        if (!active) return;
        setCategories(catRes?.data || []);
        setRooms(roomRes?.data || []);
      })
      .catch(() => {
        if (active) toast.error("Failed to load categories and rooms");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    const next = { ...product, [name]: value };

    if (name === "name") {
      next.slug = value
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "");
    }

    const original = Number(next.originalPrice);
    const sale = Number(next.salePrice);
    if (original > 0 && next.salePrice !== "" && sale >= 0) {
      next.discount = Math.max(
        0,
        Math.round(((original - sale) / original) * 100)
      );
    } else {
      next.discount = "";
    }

    setProduct(next);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setProduct((prev) => ({ ...prev, thumbnail: file }));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setProduct((prev) => ({ ...prev, thumbnail: null }));
  };

  const savings = useMemo(() => {
    const orig = Number(product.originalPrice || 0);
    const sale = Number(product.salePrice || 0);
    return orig > sale && sale > 0 ? orig - sale : 0;
  }, [product.originalPrice, product.salePrice]);

  const submitHandler = async (e) => {
    e.preventDefault();

    for (const [key, label] of Object.entries(REQUIRED_LABELS)) {
      const val = product[key];
      if (val === "" || val === null || val === undefined) {
        toast.error(`Please provide ${label}`);
        return;
      }
    }

    if (Number(product.salePrice) > Number(product.originalPrice)) {
      toast.error("Sale price cannot be higher than original price");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    Object.entries(product).forEach(([key, value]) => {
      if (value !== null && value !== "") {
        formData.append(key, value);
      }
    });

    try {
      const res = await client.post("/product/create", formData);
      toast.success(res.data.message || "Product created successfully");
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong!");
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
            <h1 className="text-2xl font-bold tracking-tight">
              Add New Product
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Publish a new furniture piece or decor item to the Nestro catalog
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <Link href="/admin/products">
            <Button type="button" variant="outline" size="sm" className="h-9">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            size="sm"
            disabled={loading}
            className="h-9 px-5 bg-amber-600 text-white hover:bg-amber-500"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PackagePlus className="h-4 w-4" />
            )}
            {loading ? "Saving..." : "Save Product"}
          </Button>
        </div>
      </div>

      {/* Main 12-col Form Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 columns */}
        <div className="xl:col-span-8 space-y-5">
          {/* Basic Information */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Basic Information</CardTitle>
              <CardDescription>
                Product title, URL slug, and customer-facing copy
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
                    value={product.name}
                    onChange={handleFieldChange}
                    placeholder="e.g. Oslo Solid Teak Lounge Chair"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    URL Slug (auto-generated)
                  </label>
                  <Input
                    type="text"
                    name="slug"
                    value={product.slug}
                    onChange={handleFieldChange}
                    placeholder="oslo-solid-teak-lounge-chair"
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Short Description *
                </label>
                <textarea
                  name="shortDescription"
                  value={product.shortDescription}
                  onChange={handleFieldChange}
                  rows={2}
                  placeholder="Concise one-line summary shown on featured cards..."
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Full Description *
                </label>
                <textarea
                  name="description"
                  value={product.description}
                  onChange={handleFieldChange}
                  rows={5}
                  placeholder="Craftsmanship details, joinery, fabric care, and finish notes..."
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
                  Discount percentage computes automatically from MRP vs Sale
                  price
                </CardDescription>
              </div>
              {product.discount !== "" && (
                <Badge variant="success">
                  {product.discount}% OFF
                  {savings > 0 ? ` · Saves ₹${savings.toLocaleString("en-IN")}` : ""}
                </Badge>
              )}
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Original Price (₹) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    name="originalPrice"
                    value={product.originalPrice}
                    onChange={handleFieldChange}
                    placeholder="24999"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Sale Price (₹) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    name="salePrice"
                    value={product.salePrice}
                    onChange={handleFieldChange}
                    placeholder="18999"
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
                    placeholder="Auto"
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
                    Material *
                  </label>
                  <Input
                    type="text"
                    name="material"
                    value={product.material}
                    onChange={handleFieldChange}
                    placeholder="Teak Wood, Linen"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Color / Finish *
                  </label>
                  <Input
                    type="text"
                    name="color"
                    value={product.color}
                    onChange={handleFieldChange}
                    placeholder="Warm Walnut"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Weight (kg) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    name="weight"
                    value={product.weight}
                    onChange={handleFieldChange}
                    placeholder="18.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Width (cm) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    name="width"
                    value={product.width}
                    onChange={handleFieldChange}
                    placeholder="85"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Height (cm) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    name="height"
                    value={product.height}
                    onChange={handleFieldChange}
                    placeholder="78"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Depth (cm) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    name="depth"
                    value={product.depth}
                    onChange={handleFieldChange}
                    placeholder="72"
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
                Assign store category and room collection
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Category *
                  </label>
                  <Link
                    href="/admin/categories/add"
                    className="text-[11px] text-amber-500 hover:underline"
                  >
                    + New
                  </Link>
                </div>
                <select
                  name="categoryId"
                  value={product.categoryId}
                  onChange={handleFieldChange}
                  className={selectClass}
                >
                  <option value="">Select Category</option>
                  {categories.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Room Type *
                  </label>
                  <Link
                    href="/admin/room-type/add"
                    className="text-[11px] text-amber-500 hover:underline"
                  >
                    + New
                  </Link>
                </div>
                <select
                  name="roomId"
                  value={product.roomId}
                  onChange={handleFieldChange}
                  className={selectClass}
                >
                  <option value="">Select Room</option>
                  {rooms.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Thumbnail Upload with Live Preview */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <ImagePlus className="h-4 w-4 text-amber-500" />
                Product Thumbnail *
              </CardTitle>
              <CardDescription>
                Primary image shown in store cards. Add gallery photos after
                saving.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {previewUrl ? (
                <div className="space-y-3">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted">
                    <img
                      src={previewUrl}
                      alt="Product thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-foreground truncate">
                      {product.thumbnail?.name}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label className="px-2.5 py-1.5 rounded-lg border border-border bg-background hover:bg-accent cursor-pointer font-medium transition">
                        Replace
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={clearImage}
                        aria-label="Remove thumbnail"
                        className="p-1.5 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-amber-500/60 bg-muted/30 hover:bg-muted/50 rounded-xl p-8 text-center cursor-pointer transition">
                  <div className="w-11 h-11 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mb-3">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium">
                    Click to upload thumbnail
                  </span>
                  <span className="text-xs text-muted-foreground mt-1">
                    PNG, JPG or WEBP (recommended 4:3)
                  </span>
                  <input
                    type="file"
                    name="thumbnail"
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
                Choose where this item is promoted across the storefront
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
    </form>
  );
}
