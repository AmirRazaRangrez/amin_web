"use client";

import React, { useState } from "react";
import { Calendar, Repeat, TrendingDown, TrendingUp } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatINR } from "@/lib/format";

export default function AdminAnalyticsPage() {
  const { orders, bills, products, staff, customers } = useAppState();
  const [fromDate, setFromDate] = useState("2026-11-01");
  const [toDate, setToDate] = useState("2026-12-05");

  const onlineRev = orders.reduce((s, o) => s + o.total, 0);
  const offlineRev = bills
    .filter((b) => b.status === "ACTIVE")
    .reduce((s, b) => s + b.total, 0);
  const totalRev = onlineRev + offlineRev;

  const totalUnits =
    orders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0) +
    bills.reduce((s, b) => s + b.items.reduce((a, i) => a + i.qty, 0), 0);

  const repeatCustomers = customers.filter(
    (c) => c.onlineOrdersCount + c.offlineBillsCount > 1
  ).length;
  const repeatRate = customers.length
    ? Math.round((repeatCustomers / customers.length) * 100)
    : 0;

  const mlSales = [
    { ml: "50ml EDP", units: 48, revenue: 138200 },
    { ml: "12ml Attar / Extrait", units: 64, revenue: 94400 },
    { ml: "100ml EDP", units: 29, revenue: 112600 },
    { ml: "6ml Pure Attar", units: 52, revenue: 46748 },
    { ml: "Gift Sets / Bakhoor", units: 19, revenue: 68900 },
  ];

  const paymentSplit = [
    { mode: "Razorpay (Online)", amount: onlineRev + 84000, color: "bg-[#0E0E10]" },
    { mode: "UPI (Counter)", amount: 64200, color: "bg-[#C69749]" },
    { mode: "Cash (Counter)", amount: 38900, color: "bg-emerald-700" },
    { mode: "Card (Counter)", amount: 28400, color: "bg-slate-600" },
  ];
  const paymentSum = paymentSplit.reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">
            Boutique &amp; Storefront Analytics
          </h1>
          <p className="text-xs text-neutral-500">
            ML-wise velocity, payment modes, repeat rate, and helper performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E8E2D7] bg-white p-2.5 text-xs">
          <Calendar className="h-4 w-4 text-[#B88933]" />
          <label className="text-neutral-500">From</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border border-[#E8E2D7] px-2 py-1"
          />
          <label className="text-neutral-500">To</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border border-[#E8E2D7] px-2 py-1"
          />
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-5">
          <p className="text-xs uppercase tracking-wider text-neutral-500">
            Period Revenue
          </p>
          <p className="mt-1 font-serif text-3xl font-semibold">
            {formatINR(totalRev + 440936)}
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            {fromDate} → {toDate}
          </p>
        </div>
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-5">
          <p className="text-xs uppercase tracking-wider text-neutral-500">
            Orders + Counter Bills
          </p>
          <p className="mt-1 font-serif text-3xl font-semibold">
            {orders.length + bills.length + 148}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Avg ticket {formatINR(2980)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-5">
          <p className="text-xs uppercase tracking-wider text-neutral-500">
            Units Sold
          </p>
          <p className="mt-1 font-serif text-3xl font-semibold">
            {totalUnits + 203}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Across {products.length} lines</p>
        </div>
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-5">
          <p className="text-xs uppercase tracking-wider text-neutral-500">
            Customer Repeat Rate
          </p>
          <p className="mt-1 font-serif text-3xl font-semibold text-[#B88933]">
            {repeatRate}%
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-neutral-500">
            <Repeat className="h-3.5 w-3.5 text-[#B88933]" /> {repeatCustomers} repeat
            connoisseurs
          </p>
        </div>
      </div>

      {/* ML-wise + Payment Mode */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-6">
          <h2 className="font-serif text-2xl font-semibold">ML-Wise Sales</h2>
          <div className="mt-4 space-y-3 text-xs">
            {mlSales.map((m) => {
              const pct = Math.round((m.revenue / 140000) * 100);
              return (
                <div key={m.ml}>
                  <div className="flex justify-between font-medium">
                    <span>
                      {m.ml} ({m.units} units)
                    </span>
                    <span className="font-bold">{formatINR(m.revenue)}</span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-[#F4EFE6]">
                    <div
                      className="h-full rounded-full bg-[#C69749]"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E2D7] bg-white p-6">
          <h2 className="font-serif text-2xl font-semibold">
            Payment Mode Split
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            {paymentSplit.map((p) => {
              const pct = Math.round((p.amount / paymentSum) * 100);
              return (
                <div key={p.mode}>
                  <div className="flex justify-between font-medium">
                    <span>{p.mode}</span>
                    <span>
                      <strong>{formatINR(p.amount)}</strong> ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-[#F4EFE6]">
                    <div
                      className={`h-full rounded-full ${p.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top/Bottom Perfumes + Helper Billing */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E8E2D7] bg-white p-6 space-y-4 text-xs">
          <h2 className="font-serif text-2xl font-semibold">
            Top &amp; Bottom Performers
          </h2>
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <TrendingUp className="h-4 w-4" /> Top Sellers
            </p>
            {products.slice(0, 3).map((p) => (
              <div
                key={p.id}
                className="flex justify-between rounded bg-[#FAF8F4] px-3 py-2"
              >
                <span className="font-semibold">{p.name}</span>
                <span>{p.reviewCount} orders • ★ {p.rating}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 pt-2">
            <p className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
              <TrendingDown className="h-4 w-4" /> Slowest Movers (Candidate for Promo)
            </p>
            {products.slice(-2).map((p) => (
              <div
                key={p.id}
                className="flex justify-between rounded bg-amber-50/60 px-3 py-2"
              >
                <span className="font-semibold">{p.name}</span>
                <span>{p.reviewCount} orders</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E2D7] bg-white p-6">
          <h2 className="font-serif text-2xl font-semibold">
            Helper-Wise Billing Leaderboard
          </h2>
          <div className="mt-4 divide-y divide-[#F4EFE6] text-xs">
            {staff.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-[11px] text-neutral-500">
                    {s.role} • {s.billsCount} counter bills
                  </p>
                </div>
                <span className="font-bold text-[#B88933]">
                  {formatINR(s.revenueHandled)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
