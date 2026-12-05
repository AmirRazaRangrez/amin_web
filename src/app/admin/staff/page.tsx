"use client";

import React, { useState } from "react";
import { KeyRound, Plus, ShieldCheck, UserCheck, X } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatINR } from "@/lib/format";

export default function AdminStaffPage() {
  const { staff, toggleStaffActive, addStaffMember, showToast } = useAppState();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [resetStaffName, setResetStaffName] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) return;
    addStaffMember({
      name: name.trim(),
      username: username.trim(),
      phone: phone.trim(),
      role: "HELPER",
      isActive: true,
    });
    setModalOpen(false);
    setName("");
    setUsername("");
    setPhone("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">
            Staff &amp; Helper Accounts
          </h1>
          <p className="text-xs text-neutral-500">
            Helpers can ONLY access mobile counter billing and own bill history.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 bg-[#0E0E10] px-4 py-2.5 text-xs font-semibold uppercase text-[#D6B166]"
        >
          <Plus className="h-4 w-4" /> Create Helper
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {staff.map((s) => (
          <div
            key={s.id}
            className="rounded-xl border border-[#E8E2D7] bg-white p-5 space-y-4 text-xs"
          >
            <div className="flex items-start justify-between">
              <div>
                <span
                  className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                    s.role === "OWNER"
                      ? "bg-[#0E0E10] text-[#D6B166]"
                      : "bg-[#FAF8F4] border border-[#E8E2D7] text-[#141414]"
                  }`}
                >
                  {s.role}
                </span>
                <h2 className="mt-2 font-serif text-2xl font-semibold">{s.name}</h2>
                <p className="font-mono text-neutral-500">
                  @{s.username} • {s.phone}
                </p>
              </div>
              {s.role === "HELPER" && (
                <button
                  type="button"
                  onClick={() => toggleStaffActive(s.id)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                    s.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {s.isActive ? "Active" : "Disabled"}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-y border-[#F4EFE6] py-3">
              <div>
                <p className="text-neutral-500">Bills Created</p>
                <p className="text-base font-bold">{s.billsCount}</p>
              </div>
              <div>
                <p className="text-neutral-500">Revenue Billed</p>
                <p className="text-base font-bold text-[#B88933]">
                  {formatINR(s.revenueHandled)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-500">{s.lastActive}</span>
              <button
                type="button"
                onClick={() => setResetStaffName(s.name)}
                className="inline-flex items-center gap-1 font-semibold text-[#B88933] hover:underline"
              >
                <KeyRound className="h-3.5 w-3.5" /> Reset Password
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* RBAC Matrix */}
      <div className="rounded-xl border border-[#E8E2D7] bg-white p-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B88933]">
          <ShieldCheck className="h-4 w-4" /> Role Permission Boundaries
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-lg bg-[#FAF8F4] p-4 border border-[#E8E2D7]">
            <p className="font-bold flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-[#B88933]" /> OWNER Role
            </p>
            <p className="mt-1 text-neutral-600">
              Full web Admin Panel + full Flutter Mobile CRM (billing, products, stock edits,
              refunds, analytics, Excel reports, staff passwords, online order FCM alerts).
            </p>
          </div>
          <div className="rounded-lg bg-[#FAF8F4] p-4 border border-[#E8E2D7]">
            <p className="font-bold">HELPER Role (Mobile App Only)</p>
            <p className="mt-1 text-neutral-600">
              Restricted strictly to POS Billing Screen + Own Bill History &amp; Reprint.
              Cannot edit/delete bills, adjust prices/stock, or view analytics/admin panel.
            </p>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-xl bg-white p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#E8E2D7] pb-3">
              <h2 className="font-serif text-xl font-semibold">
                Create Helper Counter Account
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Staff Full Name"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Login Username (e.g. rahul.counter)"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit Phone Number"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <button
              type="submit"
              className="w-full bg-[#0E0E10] py-2.5 font-semibold uppercase text-[#D6B166]"
            >
              Create Helper Account
            </button>
          </form>
        </div>
      )}

      {resetStaffName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              showToast(`Temporary password set for ${resetStaffName}`);
              setResetStaffName(null);
              setNewPassword("");
            }}
            className="w-full max-w-sm rounded-xl bg-white p-6 space-y-4 text-xs"
          >
            <h2 className="font-serif text-xl font-semibold">
              Reset Password — {resetStaffName}
            </h2>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new strong password"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetStaffName(null)}
                className="border border-[#E8E2D7] px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#0E0E10] px-4 py-2 font-semibold text-[#D6B166]"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
