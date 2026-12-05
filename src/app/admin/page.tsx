"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  IndianRupee,
  Package,
  Receipt,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatINR } from "@/lib/format";

const DAILY_REVENUE_SERIES = [
  { day: "Mon", online: 9800, offline: 6400 },
  { day: "Tue", online: 12400, offline: 8200 },
  { day: "Wed", online: 8600, offline: 9100 },
  { day: "Thu", online: 15200, offline: 11400 },
  { day: "Fri", online: 18400, offline: 14200 },
  { day: "Sat", online: 22900, offline: 19600 },
  { day: "Today", online: 11815, offline: 8097 },
];

export default function AdminDashboardPage() {
  const { orders, bills, products } = useAppState();

  const onlineTotal = orders
    .filter((o) => o.orderStatus !== "CANCELLED")
    .reduce((acc, o) => acc + o.total, 0);
  const offlineTotal = bills
    .filter((b) => b.status === "ACTIVE")
    .reduce((acc, b) => acc + b.total, 0);
  const combinedTotal = onlineTotal + offlineTotal;

  const onlinePct =
    combinedTotal > 0 ? Math.round((onlineTotal / combinedTotal) * 100) : 50;
  const offlinePct = 100 - onlinePct;

  const lowStockVariants = products.flatMap((p) =>
    p.variants
      .filter((v) => v.stock <= v.lowStockThreshold)
      .map((v) => ({ product: p, variant: v }))
  );

  const maxBar = Math.max(
    ...DAILY_REVENUE_SERIES.map((d) => d.online + d.offline)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#141414]">
            Executive Overview
          </h1>
          <p className="text-xs text-neutral-500">
            Unified telemetry across AMIN Website &amp; Counter Billing CRM
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/reports"
            className="btn-ajmal-outline bg-white px-4 py-2.5"
          >
            Export Excel Reports
          </Link>
          <Link
            href="/admin/products"
            className="btn-ajmal-dark px-5 py-2.5"
          >
            + Add Perfume
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-[#E5DFD3] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Combined Revenue (Month)
            </span>
            <IndianRupee className="h-4 w-4 text-[#B88933]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold">
            {formatINR(combinedTotal + 168400)}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <TrendingUp className="h-3.5 w-3.5" /> +18.4% vs last month
          </p>
        </div>

        <div className="border border-[#E5DFD3] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Today&apos;s Sales
            </span>
            <ShoppingBag className="h-4 w-4 text-[#B88933]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold">
            {formatINR(19912)}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Online {formatINR(11815)} • Offline {formatINR(8097)}
          </p>
        </div>

        <div className="border border-[#E5DFD3] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Orders &amp; POS Bills
            </span>
            <Receipt className="h-4 w-4 text-[#B88933]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold">
            {orders.length + bills.length}{" "}
            <span className="text-sm font-normal text-neutral-500">recent</span>
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {orders.length} Online • {bills.length} Boutique Counter
          </p>
        </div>

        <div className="border border-[#E5DFD3] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Low-Stock ML Variants
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-amber-700">
            {lowStockVariants.length}
          </p>
          <Link
            href="/admin/stock"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#B88933] hover:underline"
          >
            Restock now <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Charts + Split */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl font-semibold">
                7-Day Sales Momentum
              </h2>
              <p className="text-xs text-neutral-500">
                Online Storefront vs Offline Counter CRM
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0E0E10]" /> Online
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#C69749]" /> Offline CRM
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-7 items-end gap-3 h-52 pt-4">
            {DAILY_REVENUE_SERIES.map((d) => {
              const onlineH = Math.round((d.online / maxBar) * 165);
              const offlineH = Math.round((d.offline / maxBar) * 165);
              return (
                <div key={d.day} className="flex flex-col items-center gap-2">
                  <div className="flex w-full max-w-10 flex-col justify-end overflow-hidden rounded-t">
                    <div
                      className="w-full bg-[#C69749] transition-all"
                      style={{ height: `${offlineH}px` }}
                      title={`Offline: ${formatINR(d.offline)}`}
                    />
                    <div
                      className="w-full bg-[#0E0E10] transition-all"
                      style={{ height: `${onlineH}px` }}
                      title={`Online: ${formatINR(d.online)}`}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-neutral-600">
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Channel Split & Top Perfumes */}
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-6 space-y-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold">
              Online vs Offline Split
            </h2>
            <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#F4EFE6]">
              <div
                className="bg-[#0E0E10]"
                style={{ width: `${onlinePct}%` }}
              />
              <div
                className="bg-[#C69749]"
                style={{ width: `${offlinePct}%` }}
              />
            </div>
            <div className="mt-3 flex justify-between text-xs">
              <div>
                <p className="text-neutral-500">Online Store ({onlinePct}%)</p>
                <p className="font-bold">{formatINR(onlineTotal)}</p>
              </div>
              <div className="text-right">
                <p className="text-neutral-500">Offline CRM ({offlinePct}%)</p>
                <p className="font-bold">{formatINR(offlineTotal)}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E8E2D7] pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Top Moving Perfumes
            </h3>
            <div className="mt-3 space-y-3">
              {products.slice(0, 4).map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="h-10 w-10 rounded border border-[#E8E2D7] object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-semibold">{p.name}</p>
                    <p className="text-[11px] text-neutral-500">
                      {p.category} • {p.variants.length} ML sizes
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#B88933]">
                    {formatINR(p.variants[0]?.price ?? 0)}+
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Low Stock + Recent Orders & Bills */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold">
              Low-Stock Alerts
            </h2>
            <Link
              href="/admin/stock"
              className="text-xs font-semibold text-[#B88933] hover:underline"
            >
              Manage Stock
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#F4EFE6]">
            {lowStockVariants.map(({ product, variant }) => (
              <div
                key={variant.id}
                className="flex items-center justify-between py-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <Package className="h-4 w-4 text-amber-600" />
                  <div>
                    <p className="font-semibold">
                      {product.name} ({variant.mlSize})
                    </p>
                    <p className="text-neutral-500">SKU: {variant.sku}</p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 font-bold text-amber-800">
                  {variant.stock} left (min {variant.lowStockThreshold})
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E2D7] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold">
              Latest Online Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#B88933] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#F4EFE6]">
            {orders.slice(0, 4).map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between py-3 text-xs"
              >
                <div>
                  <p className="font-semibold">
                    {o.orderNo} • {o.customerName}
                  </p>
                  <p className="text-neutral-500">
                    {o.items.length} item(s) • Razorpay {o.paymentStatus}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatINR(o.total)}</p>
                  <span className="text-[10px] font-semibold uppercase text-[#B88933]">
                    {o.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
