"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, ShieldCheck, User } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginAdmin } = useAppState();
  const [username, setUsername] = useState("owner.amin");
  const [password, setPassword] = useState("AminOwner@2026");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginAdmin(username, password)) {
      router.push("/admin");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0E0E10] px-4 py-12">
      <div className="w-full max-w-md border border-white/15 bg-[#151518] p-8 text-white shadow-2xl">
        <div className="text-center">
          <span className="font-serif text-3xl font-semibold tracking-[0.28em]">
            AMIN
          </span>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D6B166]">
            Owner Executive Portal
          </p>
          <p className="mt-3 text-xs text-neutral-400">
            Restricted to Owner role only. Staff helpers access billing exclusively
            via the Android CRM app.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300">
              Owner Username or Phone
            </label>
            <div className="relative mt-1.5">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-[#D6B166]" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-white/15 bg-[#0E0E10] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-[#D6B166]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-300">
              Password
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-[#D6B166]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-white/15 bg-[#0E0E10] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-[#D6B166]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 bg-[#C69749] py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0E0E10] hover:bg-[#D6B166]"
          >
            <Lock className="h-3.5 w-3.5" /> Enter Owner Panel
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-neutral-400">
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> RBAC Owner Guard
          </span>
          <Link href="/" className="hover:text-white underline">
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
