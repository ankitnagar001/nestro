"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  Images,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { fecthproductById } from "@/utils/api";
import client from "@/utils/helper";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AddImages({ params }) {
  const { prod_id } = use(params);
  const [product, setProduct] = useState(null);
  const [queuedFiles, setQueuedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [removingIndex, setRemovingIndex] = useState(null);

  const fetchGallery = async () => {
    try {
      const { product: prod, success } = await fecthproductById(prod_id);
      if (success) setProduct(prod);
    } catch (error) {
      toast.error(error?.message || "Failed to load product");
    }
  };

  useEffect(() => {
    let active = true;
    fecthproductById(prod_id)
      .then(({ product: prod, success }) => {
        if (active && success) setProduct(prod);
      })
      .catch((error) => {
        if (active) toast.error(error?.message || "Failed to load product");
      });
    return () => {
      active = false;
    };
  }, [prod_id]);

  useEffect(() => {
    return () => {
      queuedFiles.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, [queuedFiles]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const mapped = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setQueuedFiles((prev) => [...prev, ...mapped]);
    e.target.value = "";
  };

  const removeQueued = (index) => {
    setQueuedFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const clearQueue = () => {
    queuedFiles.forEach((item) => URL.revokeObjectURL(item.preview));
    setQueuedFiles([]);
  };

  const removeSavedImage = async (imgUrl, index) => {
    try {
      setRemovingIndex(index);
      const res = await client.patch(`/product/remove-image/${prod_id}`, {
        imageUrl: imgUrl,
        index,
      });
      if (res.data?.success) {
        toast.success(res.data.message || "Image removed");
        setProduct((prev) =>
          prev ? { ...prev, images: res.data.images || [] } : prev
        );
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to remove image");
    } finally {
      setRemovingIndex(null);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!queuedFiles.length) {
      toast.error("Please select one or more images to upload");
      return;
    }

    const form = new FormData();
    queuedFiles.forEach((item) => {
      form.append("image", item.file);
    });

    try {
      setLoading(true);
      const res = await client.post(`/product/add-images/${prod_id}`, form);
      if (res.data.success) {
        toast.success(res.data.message || "Images uploaded");
        clearQueue();
        await fetchGallery();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submitHandler} className="max-w-5xl space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/products">
            <Button type="button" variant="outline" size="icon" aria-label="Back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Product Gallery
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Upload multiple lifestyle and angle photos for this product
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <Link href={`/admin/products/edit/${prod_id}`}>
            <Button type="button" variant="outline" size="sm" className="h-9">
              Edit Details
            </Button>
          </Link>
          <Button
            type="submit"
            size="sm"
            disabled={loading || queuedFiles.length === 0}
            className="h-9 px-5 bg-amber-600 text-white hover:bg-amber-500"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            {loading
              ? "Uploading..."
              : `Upload${queuedFiles.length ? ` (${queuedFiles.length})` : ""}`}
          </Button>
        </div>
      </div>

      {/* Product Context Strip */}
      {product && (
        <Card className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={product.thumbnail || "/placeholder.png"}
              alt={product.name}
              className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{product.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {product.categoryId?.name || "Product"} · ₹
                {Number(product.salePrice || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
          <Badge variant="outline" className="shrink-0">
            <Images className="h-3 w-3" />
            {product.images?.length || 0} saved
          </Badge>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Upload & Queue */}
        <Card className="lg:col-span-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <UploadCloud className="h-4 w-4 text-amber-500" />
              Add New Photos
            </CardTitle>
            <CardDescription>
              Select multiple images at once to preview before uploading
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-amber-500/60 bg-muted/30 hover:bg-muted/50 rounded-xl p-8 text-center cursor-pointer transition">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mb-3">
                <ImagePlus className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium">
                Click to select gallery images
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                PNG, JPG or WEBP · Multiple selection supported
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            {queuedFiles.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">
                    Ready to upload ({queuedFiles.length})
                  </span>
                  <button
                    type="button"
                    onClick={clearQueue}
                    className="text-xs text-rose-500 hover:underline cursor-pointer"
                  >
                    Clear queue
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {queuedFiles.map((item, idx) => (
                    <div
                      key={item.preview}
                      className="relative aspect-square rounded-lg overflow-hidden border border-border bg-muted group"
                    >
                      <img
                        src={item.preview}
                        alt={item.file.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeQueued(idx)}
                        aria-label="Remove image from queue"
                        className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/70 text-white hover:bg-rose-600 transition cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Existing Saved Gallery */}
        <Card className="lg:col-span-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">
              Saved Gallery ({product?.images?.length || 0})
            </CardTitle>
            <CardDescription>
              Currently published images displayed on the product detail slider
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!product?.images?.length ? (
              <div className="rounded-xl border border-border bg-muted/30 p-8 text-center text-xs text-muted-foreground">
                No additional gallery images uploaded yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {product.images.map((img, index) => (
                  <div
                    key={`${img}-${index}`}
                    className="relative aspect-square rounded-xl overflow-hidden border border-border bg-muted group"
                  >
                    <img
                      src={img}
                      alt={`Product gallery ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/65 text-[10px] text-white font-mono">
                      #{index + 1}
                    </span>
                    <button
                      type="button"
                      disabled={removingIndex === index}
                      onClick={() => removeSavedImage(img, index)}
                      aria-label={`Remove saved image ${index + 1}`}
                      title="Remove image"
                      className="absolute top-1.5 right-1.5 p-1.5 rounded-md bg-black/75 text-white hover:bg-rose-600 transition cursor-pointer disabled:opacity-60"
                    >
                      {removingIndex === index ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
