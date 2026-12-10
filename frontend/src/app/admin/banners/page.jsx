"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const selectClass =
  "flex h-9 w-full rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs outline-none focus:ring-2 focus:ring-ring cursor-pointer";

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placementTab, setPlacementTab] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [form, setForm] = useState({
    tag: "Summer Collection 2026",
    title: "",
    accent: "",
    description: "",
    imageUrl: "",
    ctaText: "Shop Collection",
    ctaHref: "/store",
    placement: "hero",
    order: "1",
  });

  const loadBanners = async () => {
    try {
      const res = await client.get("/banners");
      if (res.data?.success) setBanners(res.data.banners || []);
    } catch {
      toast.error("Failed to fetch banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    client
      .get("/banners")
      .then((res) => {
        if (active && res.data?.success) setBanners(res.data.banners || []);
      })
      .catch(() => {
        if (active) toast.error("Failed to fetch banners");
      })
      .finally(() => {
        if (active) setLoading(false);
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

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setImageFile(file);
  };

  const createHandler = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || (!imageFile && !form.imageUrl.trim())) {
      toast.error("Banner title and an uploaded image or URL are required");
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== "") data.append(k, v);
    });
    if (imageFile) data.append("image", imageFile);

    try {
      setSaving(true);
      const res = await client.post("/banners/create", data);
      if (res.data?.success) {
        toast.success(res.data.message);
        setModalOpen(false);
        setImageFile(null);
        setPreviewUrl("");
        setForm({
          tag: "Summer Collection 2026",
          title: "",
          accent: "",
          description: "",
          imageUrl: "",
          ctaText: "Shop Collection",
          ctaHref: "/store",
          placement: "hero",
          order: "1",
        });
        loadBanners();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to publish banner");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const res = await client.patch(`/banners/status-update/${id}`);
      if (res.data?.success) {
        toast.success(res.data.message);
        loadBanners();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update");
    }
  };

  const deleteHandler = async (id) => {
    if (!confirm("Delete this banner?")) return;
    try {
      const res = await client.delete(`/banners/delete/${id}`);
      if (res.data?.success) {
        toast.success(res.data.message);
        loadBanners();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete");
    }
  };

  const filtered = useMemo(() => {
    if (placementTab === "all") return banners;
    return banners.filter((b) => b.placement === placementTab);
  }, [banners, placementTab]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Banners &amp; Content
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage Home Hero slider slides, store promo banners and CTA links
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => setModalOpen(true)}
          className="h-9 text-xs bg-amber-600 text-white hover:bg-amber-500 self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Banner
        </Button>
      </div>

      {/* Placement Tabs */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: `All (${banners.length})` },
            {
              id: "hero",
              label: `Home Hero (${
                banners.filter((b) => b.placement === "hero").length
              })`,
            },
            {
              id: "store-offer",
              label: `Store Offers (${
                banners.filter((b) => b.placement === "store-offer").length
              })`,
            },
          ].map((tab) => (
            <Button
              key={tab.id}
              type="button"
              size="sm"
              variant={placementTab === tab.id ? "default" : "outline"}
              onClick={() => setPlacementTab(tab.id)}
              className={cn(
                "h-8 text-xs",
                placementTab === tab.id &&
                  "bg-amber-600 text-white hover:bg-amber-500 border-amber-600"
              )}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <Badge variant="outline" className="gap-1.5">
          <Layers className="h-3 w-3" />
          {banners.filter((b) => b.isActive).length} Live
        </Badge>
      </Card>

      {/* Banners Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-pulse">
          <Card className="h-64 p-5" />
          <Card className="h-64 p-5" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center space-y-2">
          <ImageIcon className="h-7 w-7 mx-auto text-muted-foreground" />
          <p className="text-sm font-semibold">No custom banners created yet</p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Default curated hero slides remain live on the storefront. Add a new
            hero or store offer banner anytime to customize promotions.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((banner) => (
            <Card key={banner._id} className="overflow-hidden">
              <div className="relative h-48 bg-muted">
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent p-5 flex flex-col justify-end">
                  <span className="text-[10px] uppercase tracking-widest text-amber-300 font-semibold">
                    {banner.tag}
                  </span>
                  <h3 className="text-white text-lg font-bold mt-1">
                    {banner.title}{" "}
                    {banner.accent && (
                      <span className="italic text-[#d6bfa7]">
                        {banner.accent}
                      </span>
                    )}
                  </h3>
                  {banner.description && (
                    <p className="text-xs text-white/75 line-clamp-1 mt-1">
                      {banner.description}
                    </p>
                  )}
                </div>

                <Badge
                  variant={banner.isActive ? "success" : "secondary"}
                  className="absolute top-3 right-3"
                >
                  {banner.isActive ? "Active" : "Hidden"}
                </Badge>
              </div>

              <div className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="uppercase">
                    {banner.placement}
                  </Badge>
                  <span className="text-muted-foreground font-mono">
                    {banner.ctaText} → {banner.ctaHref}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => toggleStatus(banner._id)}
                    className="h-8 text-xs"
                  >
                    {banner.isActive ? "Hide" : "Publish"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => deleteHandler(banner._id)}
                    aria-label="Delete banner"
                    className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Banner Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <Card
            className="max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">Add Store Banner</h3>
                <p className="text-xs text-muted-foreground">
                  Upload a visual or paste an Unsplash/CDN banner image URL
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
                    Eyebrow Tag
                  </label>
                  <Input
                    type="text"
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Placement
                  </label>
                  <select
                    value={form.placement}
                    onChange={(e) =>
                      setForm({ ...form, placement: e.target.value })
                    }
                    className={selectClass}
                  >
                    <option value="hero">Home Hero Slider</option>
                    <option value="store-offer">Store Offer Banner</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Headline Title *
                  </label>
                  <Input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Where Comfort Meets"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Italic Accent Word
                  </label>
                  <Input
                    type="text"
                    value={form.accent}
                    onChange={(e) =>
                      setForm({ ...form, accent: e.target.value })
                    }
                    placeholder="Craft"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Subtitle Description
                </label>
                <Input
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Handcrafted solid teak collections..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Button Text
                  </label>
                  <Input
                    type="text"
                    value={form.ctaText}
                    onChange={(e) =>
                      setForm({ ...form, ctaText: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Target Link
                  </label>
                  <Input
                    type="text"
                    value={form.ctaHref}
                    onChange={(e) =>
                      setForm({ ...form, ctaHref: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs text-muted-foreground">
                  Banner Image (Upload File or Paste URL) *
                </label>
                {previewUrl ? (
                  <div className="relative h-32 rounded-xl overflow-hidden border border-border">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(previewUrl);
                        setPreviewUrl("");
                        setImageFile(null);
                      }}
                      className="absolute top-2 right-2 p-1 rounded-md bg-black/70 text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-xl p-4 text-xs text-muted-foreground hover:border-amber-500/60 cursor-pointer transition">
                    <UploadCloud className="h-4 w-4 text-amber-500" />
                    <span>Upload banner image file</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFile}
                      className="hidden"
                    />
                  </label>
                )}

                <Input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  placeholder="Or paste image URL (https://...)"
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
                  Publish Banner
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
