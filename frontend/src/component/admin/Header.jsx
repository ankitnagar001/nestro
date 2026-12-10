"use client";

import client from "@/utils/helper";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAdminTheme } from "./AdminThemeProvider";
import {
  Bell,
  ChevronDown,
  Command,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Store,
  Sun,
} from "lucide-react";

const routeTitles = {
  "/admin": "Dashboard",
  "/admin/users": "Customers",
  "/admin/products": "Products / Sofas",
  "/admin/categories": "Categories",
  "/admin/room-type": "Room Types",
  "/admin/inventory": "Inventory / Stock",
  "/admin/orders": "Orders",
  "/admin/coupons": "Coupons & Offers",
  "/admin/reviews": "Reviews & Ratings",
  "/admin/banners": "Banners & Content",
  "/admin/reports": "Reports & Analytics",
  "/admin/contact": "Enquiries",
  "/admin/settings": "Settings",
};

const quickCommands = [
  { label: "Dashboard Overview", path: "/admin", hint: "Analytics & stats" },
  { label: "Manage Orders", path: "/admin/orders", hint: "Update order status" },
  { label: "Products / Sofas", path: "/admin/products", hint: "Catalog & stock" },
  { label: "Add New Product", path: "/admin/products/add", hint: "Create item" },
  { label: "Inventory / Stock", path: "/admin/inventory", hint: "Stock levels & alerts" },
  { label: "Categories", path: "/admin/categories", hint: "Manage categories" },
  { label: "Room Types", path: "/admin/room-type", hint: "Manage rooms" },
  { label: "Customers", path: "/admin/users", hint: "Customer accounts" },
  { label: "Coupons & Offers", path: "/admin/coupons", hint: "Promo codes & discounts" },
  { label: "Reviews & Ratings", path: "/admin/reviews", hint: "Customer feedback" },
  { label: "Banners & Content", path: "/admin/banners", hint: "Hero & promo banners" },
  { label: "Reports & Analytics", path: "/admin/reports", hint: "Sales & CSV reports" },
  { label: "Customer Enquiries", path: "/admin/contact", hint: "Support messages" },
  { label: "Admin Settings", path: "/admin/settings", hint: "Profile & security" },
];

export default function Header({ user }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, setMobileMenuOpen } = useAdminTheme();

  const pageTitle =
    Object.entries(routeTitles).find(([key]) =>
      key === "/admin" ? pathname === "/admin" : pathname.startsWith(key)
    )?.[1] || "Dashboard";

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredCommands = quickCommands.filter(
    (c) =>
      c.label.toLowerCase().includes(cmdQuery.toLowerCase()) ||
      c.hint.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const handleLogout = async () => {
    try {
      await client.post("/user/logout");
      localStorage.removeItem("user");
      localStorage.removeItem("cart");
      toast.success("Logged out");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Logout failed");
    }
  };

  const initials = (user?.name || "A")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
        {/* Left: Mobile Menu + Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground hidden sm:inline">
              Admin
            </span>
            <span className="text-muted-foreground hidden sm:inline">/</span>
            <span className="font-semibold text-foreground">{pageTitle}</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="hidden sm:flex items-center gap-2.5 h-9 px-3 rounded-lg border border-border bg-background text-xs text-muted-foreground hover:text-foreground hover:bg-accent/50 transition cursor-pointer w-52 justify-between"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span>Quick search...</span>
            </span>
            <kbd className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded border border-border bg-muted text-muted-foreground font-mono">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="h-9 w-9 rounded-lg border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <Link
            href="/admin/contact"
            title="Customer Enquiries"
            className="h-9 w-9 rounded-lg border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition relative"
          >
            <Bell className="h-4 w-4" />
            <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-2 right-2" />
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 h-9 px-2.5 rounded-lg border border-border bg-background hover:bg-accent transition cursor-pointer"
            >
              <div className="w-6 h-6 rounded-md bg-[#8b5e3c] text-white text-[11px] font-bold flex items-center justify-center">
                {initials}
              </div>
              <span className="hidden md:inline text-xs font-medium text-foreground max-w-[110px] truncate">
                {user?.name || "Admin"}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-popover text-popover-foreground shadow-xl p-1.5 z-50">
                <div className="px-3 py-2 border-b border-border mb-1">
                  <p className="text-xs font-semibold truncate">
                    {user?.name || "Admin"}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {user?.email || ""}
                  </p>
                </div>
                <Link
                  href="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs hover:bg-accent transition"
                >
                  <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                  Account Settings
                </Link>
                <Link
                  href="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs hover:bg-accent transition"
                >
                  <Store className="h-3.5 w-3.5 text-muted-foreground" />
                  Visit Storefront
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-xs text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Command Palette Modal */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-[14vh] px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-border bg-card text-card-foreground shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to admin pages..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-[11px] text-muted-foreground px-1.5 py-0.5 rounded border border-border cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {filteredCommands.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">
                  No matching commands.
                </p>
              ) : (
                filteredCommands.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      setCmdQuery("");
                      router.push(item.path);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-accent text-left transition cursor-pointer"
                  >
                    <span className="text-sm font-medium">{item.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.hint}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
