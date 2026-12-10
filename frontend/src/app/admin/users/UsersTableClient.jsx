"use client";

import ActionDropdown from "@/component/admin/ActionDropzDown";
import StatusButton from "@/component/admin/StatusBtn";
import React, { useMemo, useState } from "react";
import { CheckCircle2, Download, Search, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/ui/table-pagination";

const selectClass =
  "h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs outline-none focus:ring-2 focus:ring-ring cursor-pointer";

export default function UsersTableClient({ users = [] }) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (q) {
        const match =
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (roleFilter !== "all" && u.role?.toLowerCase() !== roleFilter) {
        return false;
      }
      if (statusFilter === "active" && !u.status) return false;
      if (statusFilter === "inactive" && u.status) return false;
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = useMemo(
    () =>
      filteredUsers.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredUsers, safePage, pageSize]
  );

  const exportCSV = () => {
    const rows = [
      ["Name", "Email", "Role", "Verified", "Status", "City", "Joined"],
      ...filteredUsers.map((u) => [
        u.name || "",
        u.email || "",
        u.role || "user",
        u.isVerified ? "Yes" : "No",
        u.status ? "Active" : "Blocked",
        u.address?.[0]?.city || "India",
        u.createdAt ? new Date(u.createdAt).toISOString().slice(0, 10) : "",
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nestro-users.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {users.length} registered accounts ·{" "}
            {users.filter((u) => u.isVerified).length} verified
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={exportCSV}
          className="h-9 text-xs self-start sm:self-auto"
        >
          <Download className="h-3.5 w-3.5" />
          Export ({filteredUsers.length})
        </Button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative h-9 flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            placeholder="Search user by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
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
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setCurrentPage(1);
          }}
          className={selectClass}
        >
          <option value="all">All Roles</option>
          <option value="user">Customers</option>
          <option value="admin">Admins</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className={selectClass}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Blocked</option>
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-5 font-semibold">User</th>
                <th className="py-3.5 px-4 font-semibold">Role</th>
                <th className="py-3.5 px-4 font-semibold">Location</th>
                <th className="py-3.5 px-4 font-semibold">Joined</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y border-border">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No matching users found.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-amber-600/15 text-amber-500 border border-amber-500/25 flex items-center justify-center text-xs font-semibold shrink-0">
                          {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold flex items-center gap-1.5">
                            <span className="truncate">{user?.name}</span>
                            {user?.isVerified && (
                              <CheckCircle2
                                className="h-3.5 w-3.5 text-emerald-500 shrink-0"
                                title="Verified email"
                              />
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {user?.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          user?.role?.toLowerCase() === "admin" ||
                          user?.role?.toLowerCase() === "superadmin"
                            ? "warning"
                            : "outline"
                        }
                        className="uppercase"
                      >
                        {user?.role || "user"}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground">
                      {user?.address?.[0]?.city || "India"}
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground">
                      {new Date(user?.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusButton
                        status={user.status}
                        path={`/user/status-update/${user._id}`}
                      />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex justify-end">
                        <ActionDropdown
                          module="user"
                          id={user._id}
                          showEdit={false}
                        />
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
          totalItems={filteredUsers.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </Card>
    </div>
  );
}
