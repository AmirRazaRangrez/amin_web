"use client";

import React, { useState } from "react";
import { AlertTriangle, ArrowDownUp, History, PackagePlus, X } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatDateIST } from "@/lib/format";

export default function AdminStockPage() {
  const { products, stockLedger, adjustStock } = useAppState();
  const [tab, setTab] = useState<"inventory" | "low" | "ledger">("inventory");
  const [adjustVariantId, setAdjustVariantId] = useState<string | null>(null);
  const [delta, setDelta] = useState<number>(10);
  const [note, setNote] = useState("New distillation batch received");

  const allVariants = products.flatMap((p) =>
    p.variants.map((v) => ({ product: p, variant: v }))
  );
  const lowVariants = allVariants.filter(
    ({ variant }) => variant.stock <= variant.lowStockThreshold
  );

  const selectedEntry = allVariants.find(
    ({ variant }) => variant.id === adjustVariantId
  );

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustVariantId || delta === 0) return;
    adjustStock({
      variantId: adjustVariantId,
      delta,
      reason: "MANUAL_ADJUST",
      refId: `ADJ-${Date.now().toString().slice(-5)}`,
      note,
    });
    setAdjustVariantId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">
            Central Stock &amp; Audit Ledger
          </h1>
          <p className="text-xs text-neutral-500">
            Single source of truth shared between Website Checkout and Flutter Counter POS.
          </p>
        </div>
        <div className="flex gap-2">
          {[
            { id: "inventory" as const, label: `All Variants (${allVariants.length})` },
            { id: "low" as const, label: `Low Stock (${lowVariants.length})` },
            { id: "ledger" as const, label: `Stock Ledger (${stockLedger.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider ${
                tab === t.id
                  ? "bg-[#0E0E10] text-[#D6B166]"
                  : "border border-[#E8E2D7] bg-white text-neutral-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab !== "ledger" ? (
        <div className="overflow-x-auto rounded-xl border border-[#E8E2D7] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E8E2D7] bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Perfume &amp; Variant</th>
                <th className="px-4 py-3">Current Stock</th>
                <th className="px-4 py-3">Alert Threshold</th>
                <th className="px-4 py-3 text-right">Manual Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EFE6]">
              {(tab === "low" ? lowVariants : allVariants).map(
                ({ product, variant }) => {
                  const isLow = variant.stock <= variant.lowStockThreshold;
                  return (
                    <tr key={variant.id}>
                      <td className="px-4 py-3 font-mono text-neutral-500">
                        {variant.sku}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#141414]">
                          {product.name}{" "}
                          <span className="text-[#B88933]">({variant.mlSize})</span>
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${
                            variant.stock === 0
                              ? "bg-red-50 text-red-700"
                              : isLow
                              ? "bg-amber-50 text-amber-800"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {isLow && <AlertTriangle className="h-3 w-3" />}
                          {variant.stock} units
                        </span>
                      </td>
                      <td className="px-4 py-3 text-neutral-500">
                        Min {variant.lowStockThreshold}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setAdjustVariantId(variant.id);
                            setDelta(10);
                          }}
                          className="inline-flex items-center gap-1.5 rounded border border-[#141414] px-3 py-1.5 font-semibold hover:bg-[#141414] hover:text-white"
                        >
                          <ArrowDownUp className="h-3.5 w-3.5" /> Adjust
                        </button>
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E8E2D7] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E8E2D7] bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Product / ML</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Change</th>
                <th className="px-4 py-3">Ref ID</th>
                <th className="px-4 py-3">Actor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EFE6]">
              {stockLedger.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-4 py-3 text-neutral-500">
                    {formatDateIST(entry.timestamp)}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">
                      {entry.productName} ({entry.mlSize})
                    </p>
                    <p className="font-mono text-[10px] text-neutral-400">
                      {entry.sku}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-[#FAF8F4] px-2 py-1 text-[10px] font-bold uppercase tracking-wider">
                      {entry.reason}
                    </span>
                  </td>
                  <td
                    className={`px-4 py-3 font-bold ${
                      entry.change > 0 ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {entry.change > 0 ? `+${entry.change}` : entry.change} (Bal:{" "}
                    {entry.balanceAfter})
                  </td>
                  <td className="px-4 py-3 font-mono">{entry.refId}</td>
                  <td className="px-4 py-3 text-neutral-600">
                    <span className="inline-flex items-center gap-1">
                      <History className="h-3 w-3 text-[#B88933]" />
                      {entry.userName}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manual Adjust Modal */}
      {selectedEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#E8E2D7] pb-3">
              <div className="flex items-center gap-2">
                <PackagePlus className="h-5 w-5 text-[#B88933]" />
                <h2 className="font-serif text-xl font-semibold">
                  Manual Stock Adjustment
                </h2>
              </div>
              <button type="button" onClick={() => setAdjustVariantId(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="font-semibold">
              {selectedEntry.product.name} — {selectedEntry.variant.mlSize} (Current:{" "}
              {selectedEntry.variant.stock})
            </p>
            <div>
              <label className="block font-semibold uppercase tracking-wider text-neutral-600">
                Quantity Delta (+ to add, - to deduct)
              </label>
              <input
                type="number"
                value={delta}
                onChange={(e) => setDelta(Number(e.target.value))}
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase tracking-wider text-neutral-600">
                Audit Note
              </label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdjustVariantId(null)}
                className="border border-[#E8E2D7] px-4 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#0E0E10] px-5 py-2 font-semibold uppercase text-[#D6B166]"
              >
                Commit to Ledger
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
