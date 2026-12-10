"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Save,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { fecthcategoryid } from "@/utils/api";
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

export default function EditCategory({ params }) {
  const { category_id } = use(params);
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    img: null,
    imgUrl: "",
  });
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fecthcategoryid(category_id)
      .then(({ res, success }) => {
        if (active && success && res) {
          setFormData({
            name: res.name || "",
            slug: res.slug || "",
            img: null,
            imgUrl: res.img || "",
          });
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load category");
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [category_id]);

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
    setFormData((prev) => ({
      ...prev,
      img: file,
      imgUrl: URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!formData.name.trim()) {
      toast.error("Please enter a category name");
      return;
    }

    setLoading(true);
    const form = new FormData();
    form.append("name", formData.name.trim());
    form.append("slug", formData.slug.trim());
    if (formData.img instanceof File) {
      form.append("image", formData.img);
    }

    try {
      const res = await client.put(`/categories/edit/${category_id}`, form);
      toast.success(res.data.message || "Category updated");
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
            <h1 className="text-2xl font-bold tracking-tight">Edit Category</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Update product category name, slug, or cover thumbnail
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
            disabled={loading || fetching}
            className="h-9 px-5 bg-amber-600 text-white hover:bg-amber-500"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {loading ? "Updating..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {fetching ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-pulse">
          <Card className="lg:col-span-7 h-56 p-6" />
          <Card className="lg:col-span-5 h-72 p-6" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Category Details</CardTitle>
              <CardDescription>
                Changes reflect immediately across store filters and menus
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
                  placeholder="Enter category name"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  URL Slug
                </label>
                <Input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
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
                Cover Image
              </CardTitle>
              <CardDescription>
                Leave unchanged or upload a new photo to replace
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.imgUrl ? (
                <>
                  <div className="aspect-square w-full overflow-hidden rounded-xl border border-border bg-muted">
                    <img
                      src={formData.imgUrl}
                      alt={formData.name || "Category image"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground truncate">
                      {formData.img ? formData.img.name : "Current category image"}
                    </span>
                    <label className="px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-accent cursor-pointer font-medium transition shrink-0">
                      Change Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        disabled={loading}
                        className="hidden"
                      />
                    </label>
                  </div>
                </>
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-amber-500/60 bg-muted/30 rounded-xl p-8 text-center cursor-pointer transition">
                  <UploadCloud className="h-6 w-6 text-amber-500 mb-2" />
                  <span className="text-xs font-medium">
                    Click to upload category image
                  </span>
                  <input
                    type="file"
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
      )}
    </form>
  );
}
