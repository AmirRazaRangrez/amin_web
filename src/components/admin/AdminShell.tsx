"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Boxes,
  ExternalLink,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  Users,
  UserCog,
  X,
} from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products & ML", href: "/admin/products", icon: Package },
  { label: "Stock & Ledger", href: "/admin/stock", icon: Boxes },
  { label: "Online Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Offline Bills", href: "/admin/bills", icon: Receipt },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Banners & Coupons", href: "/admin/marketing", icon: Megaphone },
  { label: "Staff & Helpers", href: "/admin/staff", icon: UserCog },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Excel Reports", href: "/admin/reports", icon: FileSpreadsheet },
  { label: "Shop Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { adminLoggedIn, logoutAdmin, products, orders } = useAppState();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const lowStockCount = products
    .flatMap((p) => p.variants)
    .filter((v) => v.stock <= v.lowStockThreshold).length;
  const pendingOrdersCount = orders.filter(
    (o) => !["DELIVERED", "CANCELLED"].includes(o.orderStatus)
  ).length;

  const NavList = (
    <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
      {ADMIN_NAV.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center justify-between rounded-[2px] px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
              active
                ? "bg-[#C5A059] text-[#121212]"
                : "text-neutral-300 hover:bg-white/5 hover:text-[#D4AF37]"
            }`}
          >
            <span className="flex items-center gap-3">
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </span>
            {item.href === "/admin/stock" && lowStockCount > 0 && (
              <span
                className={`px-1.5 py-0.5 text-[10px] font-bold ${
                  active
                    ? "bg-[#121212] text-[#D4AF37]"
                    : "bg-[#C5A059]/20 text-[#D4AF37]"
                }`}
              >
                {lowStockCount}
              </span>
            )}
            {item.href === "/admin/orders" && pendingOrdersCount > 0 && (
              <span
                className={`px-1.5 py-0.5 text-[10px] font-bold ${
                  active
                    ? "bg-[#121212] text-[#D4AF37]"
                    : "bg-emerald-500/20 text-emerald-300"
                }`}
              >
                {pendingOrdersCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F9F6F0] text-[#121212]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col bg-[#0A0A0B] text-white border-r border-white/10">
        <div className="border-b border-white/10 px-5 py-5">
          <Link href="/admin" className="block">
            <span className="font-serif text-2xl font-semibold tracking-[0.28em] text-white">
              AMIN
            </span>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.34em] text-[#C5A059]">
              Owner Command Center
            </p>
          </Link>
        </div>
        {NavList}
        <div className="border-t border-white/10 p-4 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-between border border-white/20 px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-neutral-300 hover:border-[#C5A059] hover:text-[#D4AF37]"
          >
            <span>View Live Storefront</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#C5A059]" />
          </Link>
          <button
            type="button"
            onClick={() => {
              logoutAdmin();
              router.push("/admin/login");
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-neutral-400 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5DFD3] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 hover:text-[#C5A059] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.26em] text-[#C5A059]">
                AMIN Perfumes • IST (Asia/Kolkata)
              </p>
              <p className="font-serif text-base sm:text-lg font-semibold text-[#121212]">
                Owner Console &amp; Unified Inventory
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!adminLoggedIn && (
              <Link
                href="/admin/login"
                className="btn-ajmal-gold px-3 py-1.5"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/admin/orders"
              className="relative border border-[#E5DFD3] p-2 hover:border-[#C5A059]"
              title="New Online Orders"
            >
              <Bell className="h-4 w-4 text-[#121212]" />
              {pendingOrdersCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center bg-[#C5A059] text-[9px] font-bold text-[#121212]">
                  {pendingOrdersCount}
                </span>
              )}
            </Link>
            <div className="hidden sm:flex items-center gap-2.5 border border-[#E5DFD3] bg-[#F9F6F0] py-1 pl-1.5 pr-3">
              <div className="flex h-7 w-7 items-center justify-center bg-[#121212] text-xs font-bold text-[#D4AF37]">
                AK
              </div>
              <div className="text-left">
                <p className="text-[11px] font-semibold leading-none">Amin Khan</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#9C7A38]">
                  Owner Role
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="flex w-68 flex-col bg-[#0A0A0B] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <span className="font-serif text-xl font-semibold tracking-[0.22em]">
                AMIN ADMIN
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1 text-neutral-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {NavList}
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
