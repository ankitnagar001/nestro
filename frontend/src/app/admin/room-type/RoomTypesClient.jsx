"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, X } from "lucide-react";
import ActionDropdown from "@/component/admin/ActionDropzDown";
import StatusButton from "@/component/admin/StatusBtn";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/ui/table-pagination";

export default function RoomTypesClient({ rooms = [] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((r) => {
      if (q) {
        const match =
          r.name?.toLowerCase().includes(q) ||
          r.slug?.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (statusFilter === "active" && !r.status) return false;
      if (statusFilter === "inactive" && r.status) return false;
      return true;
    });
  }, [rooms, search, statusFilter]);

  const activeCount = rooms.filter((r) => Boolean(r.status)).length;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Room Types</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {rooms.length} room spaces · {activeCount} active
          </p>
        </div>
        <Link href="/admin/room-type/add">
          <Button
            type="button"
            size="sm"
            className="h-9 text-xs bg-amber-600 text-white hover:bg-amber-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Room Type
          </Button>
        </Link>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative h-9 flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search room types by name or slug..."
            className="pl-9 pr-8 text-xs"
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
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs outline-none focus:ring-2 focus:ring-ring cursor-pointer"
        >
          <option value="all">All Status ({rooms.length})</option>
          <option value="active">Active ({activeCount})</option>
          <option value="inactive">
            Inactive ({rooms.length - activeCount})
          </option>
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-5 font-semibold">Room Type</th>
                <th className="py-3.5 px-4 font-semibold">Slug</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y border-border">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No room types found.
                  </td>
                </tr>
              ) : (
                paginated.map((item, index) => (
                  <tr
                    key={item._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-sm">{item.name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        Room #{(safePage - 1) * pageSize + index + 1}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="outline" className="font-mono">
                        {item.slug}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <StatusButton
                        status={item.status}
                        path={`/room-type/status-update/${item._id}`}
                      />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex justify-end">
                        <ActionDropdown module="room-type" id={item._id} />
                      </div>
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
