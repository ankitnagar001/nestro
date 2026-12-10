"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  DoorOpen,
  Globe,
  Link2,
  Loader2,
  Plus,
  Sparkles,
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

const QUICK_PRESETS = [
  "Living Room",
  "Bedroom",
  "Dining Room",
  "Home Office",
  "Reading Nook",
];

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

export default function AddRoomTypePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "name") {
      setFormData({
        name: value,
        slug: toSlug(value),
      });
    } else if (name === "slug") {
      setFormData((prev) => ({
        ...prev,
        slug: toSlug(value),
      }));
    }
  };

  const applyPreset = (preset) => {
    if (loading) return;
    setFormData({
      name: preset,
      slug: toSlug(preset),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!formData.name.trim()) {
      toast.error("Please enter a room type name");
      return;
    }

    setLoading(true);
    try {
      const res = await client.post("/room-type/create", {
        name: formData.name.trim(),
        slug: (formData.slug || toSlug(formData.name)).trim(),
      });
      toast.success(res.data.message || "Room type created");
      router.push("/admin/room-type");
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
          <Link href="/admin/room-type">
            <Button type="button" variant="outline" size="icon" aria-label="Back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Add Room Type</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Create a room space filter for organizing furniture across collections
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <Link href="/admin/room-type">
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
              <Plus className="h-4 w-4" />
            )}
            {loading ? "Saving..." : "Create Room Type"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <DoorOpen className="h-4 w-4 text-amber-500" />
              Room Type Details
            </CardTitle>
            <CardDescription>
              Displayed in product forms and storefront room filters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                Room Type Name *
              </label>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Living Room"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                URL Slug (auto-generated)
              </label>
              <div className="relative">
                <Link2 className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                  placeholder="living-room"
                  className="pl-8 font-mono text-xs"
                  disabled={loading}
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Clean lowercase identifier used in URLs and filter queries.
              </p>
            </div>

            <div className="pt-2 border-t border-border/60">
              <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5 mb-2">
                <Sparkles className="h-3 w-3 text-amber-500" />
                Quick Suggestions
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    disabled={loading}
                    className="px-2.5 py-1 rounded-lg border border-border bg-muted/40 hover:bg-accent text-xs font-medium transition cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="h-4 w-4 text-amber-500" />
              Storefront Preview
            </CardTitle>
            <CardDescription>
              How this room filter will appear to shoppers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Filter Badge
                </p>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <DoorOpen className="h-3.5 w-3.5" />
                  <span>{formData.name.trim() || "Living Room"}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-border/60">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Filter Route
                </p>
                <p className="mt-1.5 rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-muted-foreground break-all">
                  /store?room=
                  <span className="text-foreground font-semibold">
                    {formData.slug || "living-room"}
                  </span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
