"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FolderPlus,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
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

export default function AddCategoryPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    img: null,
  });
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "name") {
      const generatedSlug = value
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "");
      setFormData((prev) => ({ ...prev, name: value, slug: generatedSlug }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setFormData((prev) => ({ ...prev, img: file }));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setFormData((prev) => ({ ...prev, img: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!formData.name.trim()) {
      toast.error("Please enter a category name");
      return;
    }
    if (!formData.img) {
      toast.error("Please select a category image");
      return;
    }

    setLoading(true);
    const form = new FormData();
    form.append("name", formData.name.trim());
    form.append("slug", formData.slug.trim());
    form.append("image", formData.img);

    try {
      const res = await client.post("/categories/create", form);
      toast.success(res.data.message || "Category created");
      router.push("/admin/categories");
      router.refresh();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/categories">
            <Button type="button" variant="outline" size="icon" aria-label="Back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Add Category</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Create a new furniture category with a cover thumbnail
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <Link href="/admin/categories">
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
              <FolderPlus className="h-4 w-4" />
            )}
            {loading ? "Saving..." : "Create Category"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Category Details</CardTitle>
            <CardDescription>
              Name shown in storefront navigation, filters, and category slider
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                Category Name *
              </label>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Dining Tables"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                URL Slug (auto-generated)
              </label>
              <Input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                placeholder="dining-tables"
                className="font-mono text-xs"
                disabled={loading}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <ImagePlus className="h-4 w-4 text-amber-500" />
              Cover Image *
            </CardTitle>
            <CardDescription>
              Displayed inside the circular Home Category slider
            </CardDescription>
          </CardHeader>
          <CardContent>
            {previewUrl ? (
              <div className="space-y-3">
                <div className="aspect-square w-full overflow-hidden rounded-xl border border-border bg-muted">
                  <img
                    src={previewUrl}
                    alt="Category preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground truncate">
                    {formData.img?.name}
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
                      aria-label="Remove image"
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
                <span className="text-sm font-medium">Click to upload image</span>
                <span className="text-xs text-muted-foreground mt-1">
                  Square 1:1 image recommended
                </span>
                <input
                  type="file"
                  name="img"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={loading}
                  className="hidden"
                />
              </label>
            )}
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
