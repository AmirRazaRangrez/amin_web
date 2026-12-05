"use client";

import React, { useState } from "react";
import { Calendar, Download, FileSpreadsheet } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatINR } from "@/lib/format";

type ReportType =
  | "SALES"
  | "ONLINE_ORDERS"
  | "OFFLINE_BILLS"
  | "PRODUCTS_STOCK"
  | "CUSTOMERS"
  | "ANALYTICS";

const REPORT_TYPES: { id: ReportType; title: string; desc: string }[] = [
  {
    id: "SALES",
    title: "Consolidated Sales Ledger",
    desc: "Combined daily online & offline INR revenue, discounts, and GST totals.",
  },
  {
    id: "ONLINE_ORDERS",
    title: "Online Storefront Orders",
    desc: "Order numbers, Razorpay payment IDs, fulfillment statuses, and addresses.",
  },
  {
    id: "OFFLINE_BILLS",
    title: "Offline Counter Bills (CRM)",
    desc: "POS bill numbers, helper names, payment modes (Cash/UPI/Card), and totals.",
  },
  {
    id: "PRODUCTS_STOCK",
    title: "Products & ML Variant Stock",
    desc: "Every perfume, ML size, SKU, rate, current stock, and low-stock flags.",
  },
  {
    id: "CUSTOMERS",
    title: "Unified Customers Directory",
    desc: "Customer phone numbers, online/offline order counts, and lifetime spend.",
  },
  {
    id: "ANALYTICS",
    title: "Executive Analytics Summary",
    desc: "ML-wise breakdown, payment split, repeat rate, and helper leaderboard.",
  },
];

export default function AdminReportsPage() {
  const { orders, bills, products, customers, showToast } = useAppState();
  const [fromDate, setFromDate] = useState("2026-11-01");
  const [toDate, setToDate] = useState("2026-12-05");
  const [previewType, setPreviewType] = useState<ReportType>("ONLINE_ORDERS");

  const triggerDownload = (report: ReportType) => {
    const csvRows: string[] = [];
    if (report === "ONLINE_ORDERS" || report === "SALES") {
      csvRows.push("OrderNo,Customer,Phone,Status,Payment,TotalINR");
      orders.forEach((o) =>
        csvRows.push(
          `${o.orderNo},"${o.customerName}",${o.customerPhone},${o.orderStatus},${o.paymentStatus},${o.total}`
        )
      );
    } else if (report === "OFFLINE_BILLS") {
      csvRows.push("BillNo,Customer,Phone,Mode,CreatedBy,TotalINR");
      bills.forEach((b) =>
        csvRows.push(
          `${b.billNo},"${b.customerName}",${b.customerPhone},${b.paymentMode},"${b.createdBy}",${b.total}`
        )
      );
    } else if (report === "PRODUCTS_STOCK") {
      csvRows.push("SKU,Perfume,Category,ML,PriceINR,Stock");
      products.forEach((p) =>
        p.variants.forEach((v) =>
          csvRows.push(
            `${v.sku},"${p.name}",${p.category},${v.mlSize},${v.price},${v.stock}`
          )
        )
      );
    } else {
      csvRows.push("Customer,Phone,OnlineOrders,OfflineBills,LifetimeSpendINR");
      customers.forEach((c) =>
        csvRows.push(
          `"${c.name}",${c.phone},${c.onlineOrdersCount},${c.offlineBillsCount},${c.totalSpend}`
        )
      );
    }

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AMIN_${report}_${fromDate}_to_${toDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${report} (${fromDate} → ${toDate}) — exceljs .xlsx hook ready`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">
            Excel Reports Export Center
          </h1>
          <p className="text-xs text-neutral-500">
            Formatted .xlsx exports with bold headers &amp; totals rows (powered by exceljs in backend phase).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E8E2D7] bg-white p-2.5 text-xs">
          <Calendar className="h-4 w-4 text-[#B88933]" />
          <span>From</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border border-[#E8E2D7] px-2 py-1"
          />
          <span>To</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border border-[#E8E2D7] px-2 py-1"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORT_TYPES.map((rep) => (
          <div
            key={rep.id}
            onClick={() => setPreviewType(rep.id)}
            className={`cursor-pointer rounded-xl border bg-white p-5 transition-all ${
              previewType === rep.id
                ? "border-[#B88933] ring-1 ring-[#B88933]"
                : "border-[#E8E2D7] hover:border-[#B88933]"
            }`}
          >
            <div className="flex items-start justify-between">
              <FileSpreadsheet className="h-6 w-6 text-emerald-700" />
              <span className="rounded bg-[#FAF8F4] px-2 py-0.5 text-[10px] font-bold uppercase text-[#B88933]">
                .XLSX
              </span>
            </div>
            <h2 className="mt-3 font-serif text-xl font-semibold">{rep.title}</h2>
            <p className="mt-1 text-xs text-neutral-500">{rep.desc}</p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerDownload(rep.id);
              }}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#0E0E10] py-2.5 text-xs font-semibold uppercase tracking-wider text-[#D6B166] hover:bg-[#B88933] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" /> Download Report
            </button>
          </div>
        ))}
      </div>

      {/* Live Preview Table */}
      <div className="rounded-xl border border-[#E8E2D7] bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B88933]">
          Sheet Preview — {previewType} ({fromDate} → {toDate})
        </p>
        <div className="mt-3 overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead className="bg-[#0E0E10] text-[#D6B166] text-[11px] uppercase">
              <tr>
                <th className="px-3 py-2">Reference</th>
                <th className="px-3 py-2">Entity</th>
                <th className="px-3 py-2">Detail</th>
                <th className="px-3 py-2 text-right">Amount / Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EFE6]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-3 py-2 font-mono">{o.orderNo}</td>
                  <td className="px-3 py-2">{o.customerName}</td>
                  <td className="px-3 py-2">{o.orderStatus}</td>
                  <td className="px-3 py-2 text-right font-bold">
                    {formatINR(o.total)}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#FAF8F4] font-bold">
                <td className="px-3 py-2" colSpan={3}>
                  SHEET TOTALS ROW
                </td>
                <td className="px-3 py-2 text-right text-[#B88933]">
                  {formatINR(orders.reduce((s, o) => s + o.total, 0))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
