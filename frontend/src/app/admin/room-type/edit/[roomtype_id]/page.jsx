"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  DoorOpen,
  Globe,
  Link2,
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { fectroomtypeid } from "@/utils/api";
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

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

export default function EditRoomTypePage({ params }) {
  const { roomtype_id } = use(params);
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
  });
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fectroomtypeid(roomtype_id)
      .then((res) => {
        if (active && res?.success && res?.data) {
          setFormData({
            name: res.data.name || "",
            slug: res.data.slug || "",
          });
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load room type");
      })
      .finally(() => {
        if (active) setFetching(false);
      });

    return () => {
      active = false;
    };
  }, [roomtype_id]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || fetching) return;

    if (!formData.name.trim()) {
      toast.error("Please enter a room type name");
      return;
    }

    setLoading(true);
    try {
      const res = await client.patch(`/room-type/update/${roomtype_id}`, {
        name: formData.name.trim(),
        slug: (formData.slug || toSlug(formData.name)).trim(),
      });
      toast.success(res.data.message || "Room type updated");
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
            <h1 className="text-2xl font-bold tracking-tight">Edit Room Type</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Update room space name and storefront URL slug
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
          <Card className="lg:col-span-5 h-56 p-6" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7">
            <CardHeader className="pb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <DoorOpen className="h-4 w-4 text-amber-500" />
                Room Type Details
              </CardTitle>
              <CardDescription>
                Changes reflect immediately across product options and store filters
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
                  placeholder="Enter room type name"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  URL Slug
                </label>
                <div className="relative">
                  <Link2 className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    placeholder="room-type-slug"
                    className="pl-8 font-mono text-xs"
                    disabled={loading}
                  />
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
                Live preview of this room filter in Nestro store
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
                    <span>{formData.name.trim() || "Room Type"}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border/60">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Filter Route
                  </p>
                  <p className="mt-1.5 rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-muted-foreground break-all">
                    /store?room=
                    <span className="text-foreground font-semibold">
                      {formData.slug || "room-type"}
                    </span>
                  </p>
                </div>

                <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Room ID</span>
                  <span className="font-mono text-[11px] text-foreground">
                    #{roomtype_id?.slice(-6).toUpperCase()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </form>
  );
}
