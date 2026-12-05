"use client";

import React, { useState } from "react";
import { Ban, Printer, X } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatDateIST, formatINR } from "@/lib/format";
import { OfflineBill } from "@/lib/types";

export default function AdminBillsPage() {
  const { bills, cancelOfflineBill, settings, showToast } = useAppState();
  const [modeFilter, setModeFilter] = useState("ALL");
  const [previewBill, setPreviewBill] = useState<OfflineBill | null>(null);
  const [paperWidth, setPaperWidth] = useState<"58mm" | "80mm">("80mm");

  const filtered = bills.filter(
    (b) => modeFilter === "ALL" || b.paymentMode === modeFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">
            Offline Counter Bills (CRM)
          </h1>
          <p className="text-xs text-neutral-500">
            Bills generated on the Android Flutter CRM app. Cancelling returns stock atomically.
          </p>
        </div>
        <div className="flex gap-1.5">
          {["ALL", "CASH", "UPI", "CARD"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold uppercase ${
                modeFilter === m
                  ? "bg-[#0E0E10] text-[#D6B166]"
                  : "border border-[#E8E2D7] bg-white"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E8E2D7] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E8E2D7] bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-4 py-3">Bill No</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Mode &amp; Total</th>
              <th className="px-4 py-3">Billed By</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4EFE6]">
            {filtered.map((bill) => (
              <tr key={bill.id}>
                <td className="px-4 py-3.5">
                  <p className="font-mono font-bold">{bill.billNo}</p>
                  <p className="text-[11px] text-neutral-500">
                    {formatDateIST(bill.createdAt)}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-semibold">{bill.customerName}</p>
                  <p className="text-[11px] text-neutral-500">{bill.customerPhone}</p>
                </td>
                <td className="px-4 py-3.5">
                  {bill.items.map((i) => (
                    <p key={i.variantId} className="text-[11px]">
                      {i.productName} ({i.mlSize}) × {i.qty}
                    </p>
                  ))}
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-bold">{formatINR(bill.total)}</p>
                  <span className="text-[10px] font-semibold uppercase text-[#B88933]">
                    {bill.paymentMode}
                  </span>
                </td>
                <td className="px-4 py-3.5">{bill.createdBy}</td>
                <td className="px-4 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      bill.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {bill.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => setPreviewBill(bill)}
                    className="inline-flex items-center gap-1 rounded border border-[#E8E2D7] px-2.5 py-1.5 font-semibold hover:border-[#B88933]"
                  >
                    <Printer className="h-3.5 w-3.5" /> Reprint
                  </button>
                  {bill.status === "ACTIVE" && (
                    <button
                      type="button"
                      onClick={() => cancelOfflineBill(bill.id)}
                      className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1.5 font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Ban className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Thermal Receipt Reprint Modal */}
      {previewBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2D7] pb-3">
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl font-semibold">
                  Thermal Receipt Preview
                </h2>
                <div className="flex border border-[#E8E2D7] text-[10px] font-bold">
                  {(["58mm", "80mm"] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setPaperWidth(w)}
                      className={`px-2 py-0.5 ${
                        paperWidth === w ? "bg-[#0E0E10] text-[#D6B166]" : ""
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" onClick={() => setPreviewBill(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex justify-center bg-neutral-100 p-4 rounded">
              <div
                className={`bg-white p-4 font-mono text-[11px] text-neutral-900 shadow-md border border-dashed border-neutral-300 ${
                  paperWidth === "58mm" ? "w-60" : "w-80"
                }`}
              >
                <div className="text-center border-b border-dashed border-neutral-400 pb-2">
                  <p className="text-sm font-bold uppercase">{settings.shopName}</p>
                  <p className="text-[10px]">{settings.address}</p>
                  <p className="text-[10px]">GSTIN: {settings.gstin}</p>
                </div>
                <div className="my-2 text-[10px] space-y-0.5">
                  <p>Bill: {previewBill.billNo}</p>
                  <p>Date: {formatDateIST(previewBill.createdAt)}</p>
                  <p>
                    Cust: {previewBill.customerName} ({previewBill.customerPhone})
                  </p>
                </div>
                <div className="border-y border-dashed border-neutral-400 py-2 space-y-1">
                  {previewBill.items.map((item) => (
                    <div key={item.variantId} className="flex justify-between">
                      <span>
                        {item.productName} ({item.mlSize}) ×{item.qty}
                      </span>
                      <span>{formatINR(item.unitPrice * item.qty)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 space-y-1 text-right font-bold">
                  {previewBill.discount > 0 && (
                    <p className="font-normal">
                      Discount: -{formatINR(previewBill.discount)}
                    </p>
                  )}
                  <p className="text-xs">
                    TOTAL ({previewBill.paymentMode}): {formatINR(previewBill.total)}
                  </p>
                </div>
                <p className="mt-3 text-center text-[9px] text-neutral-500 border-t border-dashed border-neutral-300 pt-2">
                  {settings.invoiceFooter}
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  window.print();
                  showToast("Receipt sent to print queue");
                }}
                className="bg-[#0E0E10] px-5 py-2 text-xs font-semibold uppercase text-[#D6B166]"
              >
                Print / ESC-POS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
