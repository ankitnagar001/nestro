"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Package,
  Search,
  X,
} from "lucide-react";
import ProductBtn from "@/component/admin/ProductBtn";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/ui/table-pagination";
import { cn } from "@/lib/utils";

const selectClass =
  "h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs outline-none focus:ring-2 focus:ring-ring cursor-pointer";

export default function InventoryClient({
  products = [],
  categories = [],
  rooms = [],
}) {
  const [search, setSearch] = useState("");
  const [stockTab, setStockTab] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      if (stockTab === "in" && !item.stock) return false;
      if (stockTab === "out" && item.stock) return false;
      if (categoryFilter !== "all" && item.categoryId?._id !== categoryFilter) {
        return false;
      }
      if (roomFilter !== "all" && item.roomId?._id !== roomFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.slug?.toLowerCase().includes(q) ||
        item.material?.toLowerCase().includes(q) ||
        item.color?.toLowerCase().includes(q)
      );
    });
  }, [products, search, stockTab, categoryFilter, roomFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const stats = useMemo(() => {
    const inStock = products.filter((p) => Boolean(p.stock));
    const outStock = products.filter((p) => !p.stock);
    const catalogValue = inStock.reduce(
      (sum, p) => sum + Number(p.salePrice || 0),
      0
    );
    return {
      total: products.length,
      inCount: inStock.length,
      outCount: outStock.length,
      catalogValue,
    };
  }, [products]);

  const exportStockCSV = () => {
    const rows = [
      ["SKU Name", "Category", "Room", "Material", "Color", "Sale Price", "Stock Status"],
      ...filtered.map((p) => [
        p.name || "",
        p.categoryId?.name || "",
        p.roomId?.name || "",
        p.material || "",
        p.color || "",
        p.salePrice || 0,
        p.stock ? "In Stock" : "Out of Stock",
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nestro-inventory-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Inventory &amp; Stock
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Monitor stock availability, out-of-stock SKUs and quick restock toggles
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportStockCSV}
            className="h-9 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export Stock ({filtered.length})
          </Button>
          <Link href="/admin/products/add">
            <Button
              type="button"
              size="sm"
              className="h-9 text-xs bg-amber-600 text-white hover:bg-amber-500"
            >
              + Add SKU
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Total SKUs</span>
            <Package className="h-3.5 w-3.5" />
          </div>
          <p className="text-2xl font-bold mt-2">{stats.total}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Available in Stock</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold mt-2 text-emerald-500">
            {stats.inCount}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Out of Stock Alerts</span>
            <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
          </div>
          <p className="text-2xl font-bold mt-2 text-rose-500">
            {stats.outCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">In-Stock Catalog Value</p>
          <p className="text-2xl font-bold mt-2 text-amber-500">
            ₹{stats.catalogValue.toLocaleString("en-IN")}
          </p>
        </Card>
      </div>

      {/* Filters Toolbar */}
      <Card className="p-4 flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: `All (${stats.total})` },
              { id: "in", label: `In Stock (${stats.inCount})` },
              { id: "out", label: `Out of Stock (${stats.outCount})` },
            ].map((t) => (
              <Button
                key={t.id}
                type="button"
                size="sm"
                variant={stockTab === t.id ? "default" : "outline"}
                onClick={() => {
                  setStockTab(t.id);
                  setCurrentPage(1);
                }}
                className={cn(
                  "h-8 text-xs",
                  stockTab === t.id &&
                    "bg-amber-600 text-white hover:bg-amber-500 border-amber-600"
                )}
              >
                {t.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative h-9 w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search SKU, material, color..."
                className="pl-8 pr-7 h-9 text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCurrentPage(1);
                  }}
                  className="text-muted-foreground hover:text-foreground absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={selectClass}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={roomFilter}
              onChange={(e) => {
                setRoomFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={selectClass}
            >
              <option value="all">All Rooms</option>
              {rooms.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Inventory Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 font-semibold">SKU / Product</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Finish &amp; Spec</th>
                <th className="py-3.5 px-4 font-semibold">Sale Price</th>
                <th className="py-3.5 px-4 font-semibold">Availability</th>
                <th className="py-3.5 px-4 font-semibold text-right">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y border-border">
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No SKUs match your stock filter.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.thumbnail || "/placeholder.png"}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover border border-border shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold truncate max-w-[190px]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {item.roomId?.name || "All Rooms"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium">
                      {item.categoryId?.name || "-"}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      <div>{item.material || "Wood"}</div>
                      <div className="text-[11px]">
                        {item.color || "Standard"} · {item.weight || 0} kg
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">
                      ₹{Number(item.salePrice || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4">
                      <ProductBtn
                        id={item._id}
                        lable="In Stock"
                        status={item.stock}
                        flag="stock"
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/admin/products/edit/${item._id}`}>
                        <Badge
                          variant="outline"
                          className="hover:border-amber-500/40 cursor-pointer"
                        >
                          Edit SKU
                        </Badge>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={safePage}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </Card>
    </div>
  );
}
