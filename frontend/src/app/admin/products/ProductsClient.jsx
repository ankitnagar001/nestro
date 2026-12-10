"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Filter, Image as ImageIcon, Plus, Search, X } from "lucide-react";
import ActionDropdown from "@/component/admin/ActionDropzDown";
import StatusButton from "@/component/admin/StatusBtn";
import ProductBtn from "@/component/admin/ProductBtn";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TablePagination } from "@/components/ui/table-pagination";

const selectClass =
  "h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs outline-none focus:ring-2 focus:ring-ring cursor-pointer";

export default function ProductsClient({
  products = [],
  categories = [],
  rooms = [],
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((item) => {
      if (q) {
        const match =
          item.name?.toLowerCase().includes(q) ||
          item.slug?.toLowerCase().includes(q) ||
          item.categoryId?.name?.toLowerCase().includes(q) ||
          item.roomId?.name?.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (categoryFilter !== "all" && item.categoryId?._id !== categoryFilter) {
        return false;
      }
      if (roomFilter !== "all" && item.roomId?._id !== roomFilter) {
        return false;
      }
      if (stockFilter === "in" && !item.stock) return false;
      if (stockFilter === "out" && item.stock) return false;
      if (statusFilter === "active" && !item.status) return false;
      if (statusFilter === "inactive" && item.status) return false;
      if (tagFilter === "bestSeller" && !item.bestSeller) return false;
      if (tagFilter === "featured" && !item.featured) return false;
      if (tagFilter === "newArrival" && !item.newArrival) return false;
      return true;
    });

    if (sortBy === "priceAsc") {
      return [...list].sort(
        (a, b) => Number(a.salePrice || 0) - Number(b.salePrice || 0)
      );
    }
    if (sortBy === "priceDesc") {
      return [...list].sort(
        (a, b) => Number(b.salePrice || 0) - Number(a.salePrice || 0)
      );
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );
    }
    return list;
  }, [
    products,
    search,
    categoryFilter,
    roomFilter,
    stockFilter,
    statusFilter,
    tagFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const stats = useMemo(() => {
    return {
      total: products.length,
      inStock: products.filter((p) => Boolean(p.stock)).length,
      bestSellers: products.filter((p) => Boolean(p.bestSeller)).length,
      active: products.filter((p) => Boolean(p.status)).length,
    };
  }, [products]);

  const hasFilters =
    search ||
    categoryFilter !== "all" ||
    roomFilter !== "all" ||
    stockFilter !== "all" ||
    statusFilter !== "all" ||
    tagFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setRoomFilter("all");
    setStockFilter("all");
    setStatusFilter("all");
    setTagFilter("all");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const exportCSV = () => {
    const rows = [
      [
        "Name",
        "Category",
        "Room",
        "Sale Price",
        "Original Price",
        "Stock",
        "Status",
        "Best Seller",
        "Featured",
      ],
      ...filtered.map((p) => [
        p.name || "",
        p.categoryId?.name || "",
        p.roomId?.name || "",
        p.salePrice || 0,
        p.originalPrice || 0,
        p.stock ? "In Stock" : "Out of Stock",
        p.status ? "Active" : "Inactive",
        p.bestSeller ? "Yes" : "No",
        p.featured ? "Yes" : "No",
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nestro-products.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage inventory, pricing, merchandising flags and gallery assets
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportCSV}
            className="h-9 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export ({filtered.length})
          </Button>
          <Link href="/admin/products/add">
            <Button
              type="button"
              size="sm"
              className="h-9 text-xs bg-amber-600 text-white hover:bg-amber-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Catalog</p>
          <p className="text-2xl font-bold mt-1.5">{stats.total}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">In Stock</p>
          <p className="text-2xl font-bold mt-1.5 text-emerald-500">
            {stats.inStock}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Best Sellers</p>
          <p className="text-2xl font-bold mt-1.5 text-amber-500">
            {stats.bestSellers}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Published Active
          </p>
          <p className="text-2xl font-bold mt-1.5 text-sky-500">
            {stats.active}
          </p>
        </Card>
      </div>

      {/* Filters Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative h-9 flex-1">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search products by name, slug, category or room..."
                className="pl-9 pr-8 h-9 text-xs"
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

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className={selectClass}
              >
                <option value="newest">Sort: Default</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="name">Name: A-Z</option>
              </select>

              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="h-9 text-xs text-amber-500 border-amber-500/30 hover:text-amber-400"
                >
                  <Filter className="h-3.5 w-3.5" /> Clear
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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

            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={selectClass}
            >
              <option value="all">Stock: All</option>
              <option value="in">In Stock</option>
              <option value="out">Out of Stock</option>
            </select>

            <select
              value={tagFilter}
              onChange={(e) => {
                setTagFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={selectClass}
            >
              <option value="all">Merchandising: All</option>
              <option value="bestSeller">Best Sellers</option>
              <option value="featured">Featured</option>
              <option value="newArrival">New Arrivals</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Desktop Table */}
      <Card className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 font-semibold">Product</th>
                <th className="py-3.5 px-4 font-semibold">Category / Room</th>
                <th className="py-3.5 px-4 font-semibold">Price</th>
                <th className="py-3.5 px-4 font-semibold">Gallery</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Stock</th>
                <th className="py-3.5 px-4 font-semibold">Merchandising</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y border-border">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No matching products found.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.thumbnail || "/placeholder.png"}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover border border-border shrink-0"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/veiw/${item._id}`}
                            className="font-semibold hover:text-amber-500 transition block truncate max-w-[155px]"
                          >
                            {item.name}
                          </Link>
                          <span className="text-[11px] text-muted-foreground truncate block max-w-[155px]">
                            {item.slug}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium truncate max-w-[120px]">
                        {item.categoryId?.name || "-"}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate max-w-[120px]">
                        {item.roomId?.name || "All Rooms"}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-semibold">
                        ₹{Number(item.salePrice || 0).toLocaleString("en-IN")}
                      </div>
                      {item.originalPrice > item.salePrice && (
                        <div className="text-[11px] line-through text-muted-foreground">
                          ₹{Number(item.originalPrice).toLocaleString("en-IN")}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <Link
                        href={`/admin/products/addImages/${item._id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 hover:bg-accent transition"
                        title="Manage gallery images"
                      >
                        <ImageIcon className="h-3.5 w-3.5 text-amber-500" />
                        <span>{item.images?.length || 0}</span>
                      </Link>
                    </td>
                    <td className="py-3 px-3">
                      <StatusButton
                        status={item.status}
                        path={`/product/status-update/${item._id}`}
                      />
                    </td>
                    <td className="py-3 px-3">
                      <ProductBtn
                        id={item._id}
                        lable="In Stock"
                        status={item.stock}
                        flag="stock"
                      />
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <ProductBtn
                          id={item._id}
                          lable="Best Seller"
                          status={item.bestSeller}
                          flag="bestSeller"
                        />
                        <ProductBtn
                          id={item._id}
                          lable="Featured"
                          status={item.featured}
                          flag="featured"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <ActionDropdown
                        id={item._id}
                        veiw="products"
                        module="product"
                        editPath={`/admin/products/edit/${item._id}`}
                      />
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

      {/* Mobile Cards */}
      <div className="grid gap-3 md:hidden">
        {paginated.length === 0 ? (
          <Card className="p-8 text-center text-xs text-muted-foreground">
            No matching products found.
          </Card>
        ) : (
          paginated.map((item) => (
            <Card key={item._id} className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                <img
                  src={item.thumbnail || "/placeholder.png"}
                  alt={item.name}
                  className="w-16 h-16 rounded-lg object-cover border border-border shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/admin/products/veiw/${item._id}`}
                    className="font-semibold text-sm block truncate"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {item.categoryId?.name || "-"} ·{" "}
                    {item.roomId?.name || "All Rooms"}
                  </p>
                  <p className="text-sm font-bold text-amber-500 mt-1">
                    ₹{Number(item.salePrice || 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <ActionDropdown
                  id={item._id}
                  veiw="products"
                  module="product"
                  editPath={`/admin/products/edit/${item._id}`}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                <StatusButton
                  status={item.status}
                  path={`/product/status-update/${item._id}`}
                />
                <ProductBtn
                  id={item._id}
                  lable="In Stock"
                  status={item.stock}
                  flag="stock"
                />
                <ProductBtn
                  id={item._id}
                  lable="Best Seller"
                  status={item.bestSeller}
                  flag="bestSeller"
                />
                <Link
                  href={`/admin/products/addImages/${item._id}`}
                  className="inline-flex items-center gap-1 text-xs border border-border bg-background px-2.5 py-1 rounded-md ml-auto"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-amber-500" />
                  {item.images?.length || 0}
                </Link>
              </div>
            </Card>
          ))
        )}
        {filtered.length > 0 && (
          <Card className="overflow-hidden">
            <TablePagination
              currentPage={safePage}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              className="border-t-0"
            />
          </Card>
        )}
      </div>
    </div>
  );
}
