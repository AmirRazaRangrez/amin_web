"use client";

import React, { useState } from "react";
import { Printer, RefreshCcw, Search, X } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatDateIST, formatINR } from "@/lib/format";
import { OnlineOrder, OnlineOrderStatus } from "@/lib/types";

const STATUSES: OnlineOrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, refundOrder, settings } = useAppState();
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [invoiceOrder, setInvoiceOrder] = useState<OnlineOrder | null>(null);

  const filtered = orders.filter((o) => {
    if (statusFilter !== "ALL" && o.orderStatus !== statusFilter) return false;
    if (
      query.trim() &&
      !o.orderNo.toLowerCase().includes(query.toLowerCase()) &&
      !o.customerName.toLowerCase().includes(query.toLowerCase()) &&
      !o.customerPhone.includes(query)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Online Orders</h1>
        <p className="text-xs text-neutral-500">
          Manage storefront fulfillment, Razorpay refunds, and printable tax invoices.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-64 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, customer, phone..."
            className="w-full rounded-lg border border-[#E8E2D7] bg-white py-2 pl-9 pr-3 text-xs outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", ...STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase ${
                statusFilter === s
                  ? "bg-[#0E0E10] text-[#D6B166]"
                  : "border border-[#E8E2D7] bg-white text-neutral-600"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E8E2D7] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E8E2D7] bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Fulfillment Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4EFE6]">
            {filtered.map((ord) => (
              <tr key={ord.id}>
                <td className="px-4 py-3.5">
                  <p className="font-bold">{ord.orderNo}</p>
                  <p className="text-[11px] text-neutral-500">
                    {formatDateIST(ord.createdAt)}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-semibold">{ord.customerName}</p>
                  <p className="text-[11px] text-neutral-500">{ord.customerPhone}</p>
                </td>
                <td className="px-4 py-3.5">
                  {ord.items.map((i) => (
                    <p key={i.variantId} className="text-[11px]">
                      {i.productName} ({i.mlSize}) × {i.qty}
                    </p>
                  ))}
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-bold">{formatINR(ord.total)}</p>
                  <span
                    className={`text-[10px] font-semibold uppercase ${
                      ord.paymentStatus === "REFUNDED"
                        ? "text-purple-700"
                        : "text-emerald-700"
                    }`}
                  >
                    Razorpay {ord.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <select
                    value={ord.orderStatus}
                    onChange={(e) =>
                      updateOrderStatus(ord.id, e.target.value as OnlineOrderStatus)
                    }
                    className="rounded border border-[#E8E2D7] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3.5 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(ord)}
                    className="inline-flex items-center gap-1 rounded border border-[#E8E2D7] px-2.5 py-1.5 font-semibold hover:border-[#B88933]"
                  >
                    <Printer className="h-3.5 w-3.5" /> Invoice
                  </button>
                  {ord.paymentStatus === "PAID" && (
                    <button
                      type="button"
                      onClick={() => refundOrder(ord.id)}
                      className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1.5 font-semibold text-red-700 hover:bg-red-50"
                    >
                      <RefreshCcw className="h-3.5 w-3.5" /> Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl">
            <div className="no-print flex items-center justify-between border-b border-[#E8E2D7] pb-3">
              <h2 className="font-serif text-xl font-semibold">Tax Invoice Preview</h2>
              <button type="button" onClick={() => setInvoiceOrder(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-xs">
              <div className="flex justify-between">
                <div>
                  <p className="font-serif text-2xl font-bold">{settings.shopName}</p>
                  <p className="text-neutral-500 max-w-xs">{settings.address}</p>
                  <p className="text-neutral-500">GSTIN: {settings.gstin}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{invoiceOrder.orderNo}</p>
                  <p className="text-neutral-500">
                    {formatDateIST(invoiceOrder.createdAt)}
                  </p>
                </div>
              </div>
              <div className="border-y border-[#E8E2D7] py-3">
                <p className="font-semibold">Billed To: {invoiceOrder.customerName}</p>
                <p className="text-neutral-600">
                  {invoiceOrder.address.line1}, {invoiceOrder.address.city} —{" "}
                  {invoiceOrder.address.pincode}
                </p>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b text-neutral-500">
                    <th className="py-1.5 text-left">Item</th>
                    <th className="py-1.5 text-center">Qty</th>
                    <th className="py-1.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceOrder.items.map((item) => (
                    <tr key={item.variantId} className="border-b border-[#F4EFE6]">
                      <td className="py-2">
                        {item.productName} ({item.mlSize})
                      </td>
                      <td className="py-2 text-center">{item.qty}</td>
                      <td className="py-2 text-right">
                        {formatINR(item.unitPrice * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-right font-bold text-base">
                Grand Total: {formatINR(invoiceOrder.total)}
              </div>
              <div className="no-print flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-[#0E0E10] px-5 py-2 text-xs font-semibold uppercase text-[#D6B166]"
                >
                  Print Invoice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
