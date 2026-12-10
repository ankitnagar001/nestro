"use client";

import client from "@/utils/helper";
import React, { useEffect, useMemo, useState } from "react";
import { Mail, MessageSquareReply, RefreshCw, Search, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/ui/table-pagination";
import { cn } from "@/lib/utils";

export default function AdminContactPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const loadContacts = async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true);
      const res = await client.get("/contact");
      if (res.data.success) setContacts(res.data.contacts || []);
    } catch {
      toast.error("Failed to fetch enquiries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    client
      .get("/contact")
      .then((res) => {
        if (active && res.data.success) setContacts(res.data.contacts || []);
      })
      .catch(() => {
        if (active) toast.error("Failed to fetch enquiries");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleStatus = async (id) => {
    try {
      const res = await client.patch(`/contact/status-update/${id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        loadContacts(false);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status");
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    try {
      setSendingReply(true);
      const res = await client.patch(`/contact/reply/${replyTarget._id}`, {
        adminReply: replyText.trim(),
        status: "Resolved",
      });
      if (res.data.success) {
        toast.success("Reply saved & visible to user");
        setReplyTarget(null);
        setReplyText("");
        loadContacts(false);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save reply");
    } finally {
      setSendingReply(false);
    }
  };

  const deleteEnquiry = async (id) => {
    if (!confirm("Delete this enquiry?")) return;
    try {
      const res = await client.delete(`/contact/delete/${id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        loadContacts(false);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (tab === "pending" && c.status === "Resolved") return false;
      if (tab === "resolved" && c.status !== "Resolved") return false;
      if (!q) return true;
      return (
        c.ticketId?.toLowerCase().includes(q) ||
        `${c.firstName || ""} ${c.lastName || ""}`.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.subject?.toLowerCase().includes(q) ||
        c.message?.toLowerCase().includes(q)
      );
    });
  }, [contacts, search, tab]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const resolvedCount = contacts.filter((c) => c.status === "Resolved").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customer Enquiries</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {contacts.length} total · {contacts.length - resolvedCount} open
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => loadContacts(true)}
          className="h-9 text-xs self-start sm:self-auto"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {[
            { id: "all", label: `All (${contacts.length})` },
            { id: "pending", label: `Open (${contacts.length - resolvedCount})` },
            { id: "resolved", label: `Resolved (${resolvedCount})` },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => {
                  setTab(item.id);
                  setCurrentPage(1);
                }}
                className={cn(
                  "h-8 text-xs",
                  active && "bg-amber-600 text-white hover:bg-amber-500 border-amber-600"
                )}
              >
                {item.label}
              </Button>
            );
          })}
        </div>

        <div className="relative h-9 sm:w-72">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search ticket, sender, subject..."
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
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            Loading enquiries...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
            <Mail className="h-5 w-5" />
            No enquiries match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-muted/40 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-5 font-semibold">Ticket / Sender</th>
                  <th className="py-3.5 px-4 font-semibold">Subject</th>
                  <th className="py-3.5 px-4 font-semibold">Message &amp; Reply</th>
                  <th className="py-3.5 px-4 font-semibold">Date</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y border-border">
                {paginated.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      {item.ticketId && (
                        <Badge variant="outline" className="font-mono mb-1">
                          {item.ticketId}
                        </Badge>
                      )}
                      <div className="font-semibold">
                        {item.firstName} {item.lastName}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {item.email}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium whitespace-nowrap">
                      {item.subject}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm space-y-1.5">
                      <p className="text-muted-foreground line-clamp-2">
                        {item.message}
                      </p>
                      {item.adminReply && (
                        <p className="text-[11px] text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 rounded-md px-2 py-1">
                          Reply: {item.adminReply}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => toggleStatus(item._id)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition",
                          item.status === "Resolved"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-500"
                        )}
                      >
                        {item.status || "New"}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTarget(item);
                            setReplyText(item.adminReply || "");
                          }}
                          aria-label="Reply to enquiry"
                          title="Send reply"
                          className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-amber-500 transition cursor-pointer"
                        >
                          <MessageSquareReply className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(item._id)}
                          aria-label="Delete enquiry"
                          className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TablePagination
          currentPage={safePage}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </Card>

      {/* Reply Modal */}
      {replyTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setReplyTarget(null)}
        >
          <Card
            className="max-w-lg w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold">
                  Reply to {replyTarget.firstName} {replyTarget.lastName}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {replyTarget.ticketId || replyTarget.email} · {replyTarget.subject}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
              &ldquo;{replyTarget.message}&rdquo;
            </div>

            <form onSubmit={handleSendReply} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5">
                  Support Reply (visible in customer tracker &amp; profile)
                </label>
                <textarea
                  rows={4}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your response to the customer..."
                  className="w-full rounded-lg border border-border bg-background p-3 text-xs outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReplyTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={sendingReply}
                  className="bg-amber-600 text-white hover:bg-amber-500"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingReply ? "Sending..." : "Save Reply & Resolve"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
