"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatINR } from "@/lib/format";

export default function AdminSettingsPage() {
  const { settings, updateSettings } = useAppState();
  const [form, setForm] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold">
          Shop, GST &amp; Thermal Receipt Settings
        </h1>
        <p className="text-xs text-neutral-500">
          Updates here sync to both Customer Website invoices and Flutter Bluetooth thermal receipts.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#E8E2D7] bg-white p-6 space-y-4 text-xs"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-600">
                Shop Name
              </label>
              <input
                value={form.shopName}
                onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-600">
                GSTIN
              </label>
              <input
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-600">
                Support Phone
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-600">
                Concierge Email
              </label>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold uppercase tracking-wider text-neutral-600">
              Boutique Address
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="font-semibold uppercase tracking-wider text-neutral-600">
              Thermal &amp; Tax Invoice Footer
            </label>
            <textarea
              rows={2}
              value={form.invoiceFooter}
              onChange={(e) => setForm({ ...form, invoiceFooter: e.target.value })}
              className="mt-1 w-full border border-[#E8E2D7] p-2.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-600">
                Delivery Charge (₹)
              </label>
              <input
                type="number"
                value={form.deliveryCharge}
                onChange={(e) =>
                  setForm({ ...form, deliveryCharge: Number(e.target.value) })
                }
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-600">
                Free Delivery Above (₹)
              </label>
              <input
                type="number"
                value={form.freeDeliveryAbove}
                onChange={(e) =>
                  setForm({ ...form, freeDeliveryAbove: Number(e.target.value) })
                }
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-600">
                Default Low Stock Alert
              </label>
              <input
                type="number"
                value={form.lowStockDefault}
                onChange={(e) =>
                  setForm({ ...form, lowStockDefault: Number(e.target.value) })
                }
                className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.helperCanDiscount}
              onChange={(e) =>
                setForm({ ...form, helperCanDiscount: e.target.checked })
              }
              className="h-4 w-4 accent-[#B88933]"
            />
            Allow Counter Helpers to apply bill discounts in Flutter CRM app
          </label>

          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#0E0E10] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#D6B166] hover:bg-[#B88933] hover:text-white"
          >
            <Save className="h-4 w-4" /> Save Settings
          </button>
        </form>

        {/* Live Receipt Preview */}
        <aside className="rounded-xl border border-[#E8E2D7] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B88933]">
            Live 80mm Receipt Header/Footer
          </p>
          <div className="mt-4 bg-white p-4 font-mono text-[11px] border border-dashed border-neutral-400 shadow-xs">
            <div className="text-center border-b border-dashed border-neutral-300 pb-2">
              <p className="text-sm font-bold uppercase">{form.shopName}</p>
              <p className="text-[10px]">{form.address}</p>
              <p className="text-[10px]">Ph: {form.phone}</p>
              <p className="text-[10px]">GSTIN: {form.gstin}</p>
            </div>
            <div className="my-3 text-[10px] space-y-1">
              <div className="flex justify-between">
                <span>Sultan Al Oudh (50ml) ×1</span>
                <span>{formatINR(3899)}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-dashed border-neutral-300 pt-1">
                <span>TOTAL (UPI)</span>
                <span>{formatINR(3899)}</span>
              </div>
            </div>
            <p className="text-center text-[9px] text-neutral-500 border-t border-dashed border-neutral-300 pt-2">
              {form.invoiceFooter}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
