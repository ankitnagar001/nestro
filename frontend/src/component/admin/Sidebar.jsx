"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import client from "@/utils/helper";
import { toast } from "sonner";
import { useAdminTheme } from "./AdminThemeProvider";
import { cn } from "@/lib/utils";
import {
  Armchair,
  BarChart3,
  Boxes,
  CreditCard,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Receipt,
  RotateCcw,
  Settings,
  Star,
  Store,
  TicketPercent,
  Users,
  X,
} from "lucide-react";

const navGroups = [
  {
    label: "MAIN",
    items: [
      { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
      { name: "Orders", path: "/admin/orders", icon: Receipt },
      { name: "Returns", path: "/admin/returns", icon: RotateCcw },
      { name: "Transactions", path: "/admin/transactions", icon: CreditCard },
      { name: "Customers", path: "/admin/users", icon: Users },
    ],
  },
  {
    label: "CATALOG",
    items: [
      { name: "Products / Sofas", path: "/admin/products", icon: Package },
      { name: "Categories", path: "/admin/categories", icon: FolderTree },
      { name: "Room Types", path: "/admin/room-type", icon: Armchair },
      { name: "Inventory / Stock", path: "/admin/inventory", icon: Boxes },
    ],
  },
  {
    label: "MARKETING & CONTENT",
    items: [
      { name: "Coupons & Offers", path: "/admin/coupons", icon: TicketPercent },
      { name: "Reviews & Ratings", path: "/admin/reviews", icon: Star },
      { name: "Banners & Content", path: "/admin/banners", icon: ImageIcon },
    ],
  },
  {
    label: "ANALYTICS & SYSTEM",
    items: [
      { name: "Reports & Analytics", path: "/admin/reports", icon: BarChart3 },
      { name: "Enquiries", path: "/admin/contact", icon: Mail },
      { name: "Settings", path: "/admin/settings", icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { mobileMenuOpen, setMobileMenuOpen } = useAdminTheme();
  const [collapse, setCollapse] = useState(false);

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

  const renderContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-card text-card-foreground">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border shrink-0">
        {(!collapse || isMobile) && (
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#8b5e3c] text-white font-bold flex items-center justify-center text-sm shadow-xs">
              N
            </div>
            <div className="leading-tight">
              <span className="text-base font-bold tracking-tight block">
                Nestro
              </span>
              <span className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase block">
                Admin Suite
              </span>
            </div>
          </Link>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer transition"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapse(!collapse)}
            className={cn(
              "p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer transition",
              collapse && "mx-auto"
            )}
            title="Toggle Sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto admin-scrollbar p-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            {(!collapse || isMobile) && (
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.path === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.path);

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => isMobile && setMobileMenuOpen(false)}
                    title={collapse && !isMobile ? item.name : undefined}
                    className={cn(
                      "flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                      collapse && !isMobile && "justify-center"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {(!collapse || isMobile) && <span>{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Store Link + Logout */}
      <div className="p-3 border-t border-border space-y-1">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition",
            collapse && !isMobile && "justify-center"
          )}
        >
          <Store className="h-4 w-4 shrink-0" />
          {(!collapse || isMobile) && <span>View Storefront</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-3 w-full px-2.5 py-2 rounded-lg text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition cursor-pointer",
            collapse && !isMobile && "justify-center"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapse || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "hidden lg:block sticky top-0 h-screen border-r border-border bg-card transition-all duration-300 shrink-0",
          collapse ? "w-[72px]" : "w-[240px]"
        )}
      >
        {renderContent(false)}
      </aside>

      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 h-screen w-[256px] border-r border-border bg-card z-50 transition-transform duration-300 lg:hidden",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {renderContent(true)}
      </aside>
    </>
  );
}
