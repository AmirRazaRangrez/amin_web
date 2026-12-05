"use client";

import React, { useState } from "react";
import { Phone, Search, UserCheck, X } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatINR, formatShortDate } from "@/lib/format";
import { Customer } from "@/lib/types";

export default function AdminCustomersPage() {
  const { customers, orders, bills } = useAppState();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.phone.includes(query)
  );

  const customerOrders = selected
    ? orders.filter((o) => o.customerPhone === selected.phone)
    : [];
  const customerBills = selected
    ? bills.filter((b) => b.customerPhone === selected.phone)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold">
          Unified Customers CRM
        </h1>
        <p className="text-xs text-neutral-500">
          Deduplicated across Online Storefront &amp; Offline Boutique POS by phone number.
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[#E8E2D7] bg-white px-4 py-3">
        <Search className="h-4 w-4 text-neutral-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customer name or 10-digit mobile..."
          className="w-full text-sm outline-none"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E8E2D7] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E8E2D7] bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Website Login</th>
              <th className="px-4 py-3">Online + Offline</th>
              <th className="px-4 py-3">Lifetime Spend</th>
              <th className="px-4 py-3 text-right">History</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4EFE6]">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#FAF8F4]/60">
                <td className="px-4 py-3.5 font-semibold">{c.name}</td>
                <td className="px-4 py-3.5 font-mono">+91 {c.phone}</td>
                <td className="px-4 py-3.5">
                  {c.dobSet ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <UserCheck className="h-3.5 w-3.5" /> DOB Linked
                    </span>
                  ) : (
                    <span className="text-neutral-400">Walk-in POS only</span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  {c.onlineOrdersCount} Online • {c.offlineBillsCount} Counter
                </td>
                <td className="px-4 py-3.5 font-bold text-[#B88933]">
                  {formatINR(c.totalSpend)}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => setSelected(c)}
                    className="rounded border border-[#E8E2D7] px-3 py-1.5 font-semibold hover:border-[#B88933]"
                  >
                    View Ledger
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Customer Purchase History Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2D7] pb-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  {selected.name}
                </h2>
                <p className="inline-flex items-center gap-1 text-xs text-neutral-500">
                  <Phone className="h-3 w-3" /> +91 {selected.phone}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-center text-xs">
              <div className="rounded bg-[#FAF8F4] p-3 border border-[#E8E2D7]">
                <p className="text-neutral-500">Total Spend</p>
                <p className="mt-1 font-serif text-xl font-bold text-[#B88933]">
                  {formatINR(selected.totalSpend)}
                </p>
              </div>
              <div className="rounded bg-[#FAF8F4] p-3 border border-[#E8E2D7]">
                <p className="text-neutral-500">Last Visit</p>
                <p className="mt-1 font-semibold">
                  {formatShortDate(selected.lastVisit)}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5 text-xs">
              <div>
                <h3 className="font-semibold uppercase tracking-wider text-neutral-500">
                  Online Orders ({customerOrders.length})
                </h3>
                <div className="mt-2 space-y-2">
                  {customerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="rounded border border-[#E8E2D7] p-3"
                    >
                      <div className="flex justify-between font-semibold">
                        <span>{o.orderNo}</span>
                        <span>{formatINR(o.total)}</span>
                      </div>
                      <p className="mt-1 text-neutral-500">
                        {o.items.map((i) => `${i.productName} (${i.mlSize})`).join(", ")}
                      </p>
                    </div>
                  ))}
                  {customerOrders.length === 0 && (
                    <p className="text-neutral-400">No online orders yet.</p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold uppercase tracking-wider text-neutral-500">
                  Offline Boutique Bills ({customerBills.length})
                </h3>
                <div className="mt-2 space-y-2">
                  {customerBills.map((b) => (
                    <div
                      key={b.id}
                      className="rounded border border-[#E8E2D7] p-3"
                    >
                      <div className="flex justify-between font-semibold">
                        <span>{b.billNo} ({b.paymentMode})</span>
                        <span>{formatINR(b.total)}</span>
                      </div>
                      <p className="mt-1 text-neutral-500">
                        {b.items.map((i) => `${i.productName} (${i.mlSize})`).join(", ")}
                      </p>
                    </div>
                  ))}
                  {customerBills.length === 0 && (
                    <p className="text-neutral-400">No counter bills yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
