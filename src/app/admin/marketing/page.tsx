"use client";

import React, { useState } from "react";
import { Calendar, Megaphone, Plus, Tag, X } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatINR } from "@/lib/format";

export default function AdminMarketingPage() {
  const {
    banners,
    coupons,
    toggleBannerActive,
    saveBanner,
    toggleCouponActive,
    saveCoupon,
  } = useAppState();
  const [tab, setTab] = useState<"banners" | "coupons">("banners");

  const [bannerModal, setBannerModal] = useState(false);
  const [bTitle, setBTitle] = useState("");
  const [bEyebrow, setBEyebrow] = useState("LIMITED COLLECTION");
  const [bSubtitle, setBSubtitle] = useState("");
  const [bLink, setBLink] = useState("/products");
  const [bImage, setBImage] = useState("/images/hero-oud.jpg");
  const [bPosition, setBPosition] = useState<"HERO" | "MID_PROMO">("HERO");

  const [couponModal, setCouponModal] = useState(false);
  const [cCode, setCCode] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [cType, setCType] = useState<"PERCENT" | "FLAT">("PERCENT");
  const [cValue, setCValue] = useState(15);
  const [cMin, setCMin] = useState(1999);

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    saveBanner({
      id: `bn-${Date.now()}`,
      eyebrow: bEyebrow,
      title: bTitle,
      subtitle: bSubtitle || "Crafted in small heritage batches.",
      ctaLabel: "Shop Now",
      link: bLink,
      image: bImage,
      theme: "dark",
      position: bPosition,
      startDate: "2026-12-01",
      endDate: "2027-02-28",
      sortOrder: banners.length + 1,
      isActive: true,
    });
    setBannerModal(false);
    setBTitle("");
    setBSubtitle("");
  };

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    saveCoupon({
      id: `cp-${Date.now()}`,
      code: cCode.trim().toUpperCase(),
      description: cDesc,
      type: cType,
      value: cValue,
      minOrder: cMin,
      usageCount: 0,
      expiryDate: "2027-03-31",
      isActive: true,
    });
    setCouponModal(false);
    setCCode("");
    setCDesc("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">
            Banners, Ads &amp; Promo Coupons
          </h1>
          <p className="text-xs text-neutral-500">
            Control storefront hero slides, campaign schedules, and checkout promo codes.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("banners")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold uppercase ${
              tab === "banners"
                ? "bg-[#0E0E10] text-[#D6B166]"
                : "border border-[#E8E2D7] bg-white"
            }`}
          >
            <Megaphone className="h-3.5 w-3.5" /> Banners ({banners.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("coupons")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold uppercase ${
              tab === "coupons"
                ? "bg-[#0E0E10] text-[#D6B166]"
                : "border border-[#E8E2D7] bg-white"
            }`}
          >
            <Tag className="h-3.5 w-3.5" /> Coupons ({coupons.length})
          </button>
        </div>
      </div>

      {tab === "banners" ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setBannerModal(true)}
              className="inline-flex items-center gap-2 bg-[#0E0E10] px-4 py-2 text-xs font-semibold uppercase text-[#D6B166]"
            >
              <Plus className="h-4 w-4" /> Add Banner
            </button>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {banners.map((b) => (
              <div
                key={b.id}
                className="overflow-hidden rounded-xl border border-[#E8E2D7] bg-white flex flex-col"
              >
                <div className="relative h-40 bg-[#0E0E10]">
                  <img
                    src={b.image}
                    alt={b.title}
                    className="h-full w-full object-cover opacity-90"
                  />
                  <span className="absolute left-3 top-3 rounded bg-[#0E0E10]/85 px-2 py-0.5 text-[10px] font-bold uppercase text-[#D6B166]">
                    {b.position} • #{b.sortOrder}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4 text-xs">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B88933]">
                    {b.eyebrow}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold">
                    {b.title}
                  </h3>
                  <p className="mt-1 text-neutral-500 line-clamp-2">{b.subtitle}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-neutral-500">
                    <Calendar className="h-3.5 w-3.5 text-[#B88933]" />
                    {b.startDate} → {b.endDate}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-[#F4EFE6] pt-3 mt-4">
                    <span className="text-[11px] font-mono text-neutral-500">
                      {b.link}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleBannerActive(b.id)}
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                        b.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-neutral-200 text-neutral-600"
                      }`}
                    >
                      {b.isActive ? "Live" : "Paused"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setCouponModal(true)}
              className="inline-flex items-center gap-2 bg-[#0E0E10] px-4 py-2 text-xs font-semibold uppercase text-[#D6B166]"
            >
              <Plus className="h-4 w-4" /> Create Coupon
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#E8E2D7] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8E2D7] bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Offer</th>
                  <th className="px-4 py-3">Min Cart</th>
                  <th className="px-4 py-3">Uses</th>
                  <th className="px-4 py-3">Expiry</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EFE6]">
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#B88933]">
                      {c.code}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">
                        {c.type === "PERCENT"
                          ? `${c.value}% Off`
                          : `${formatINR(c.value)} Flat Off`}
                      </p>
                      <p className="text-[11px] text-neutral-500">{c.description}</p>
                    </td>
                    <td className="px-4 py-3.5">{formatINR(c.minOrder)}</td>
                    <td className="px-4 py-3.5">{c.usageCount} orders</td>
                    <td className="px-4 py-3.5">{c.expiryDate}</td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleCouponActive(c.id)}
                        className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                          c.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {c.isActive ? "Active" : "Disabled"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {bannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSaveBanner}
            className="w-full max-w-md rounded-xl bg-white p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#E8E2D7] pb-3">
              <h2 className="font-serif text-xl font-semibold">New Campaign Banner</h2>
              <button type="button" onClick={() => setBannerModal(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              required
              value={bEyebrow}
              onChange={(e) => setBEyebrow(e.target.value)}
              placeholder="Eyebrow label"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <input
              required
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              placeholder="Headline (e.g. Winter Royal Oud)"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <input
              value={bSubtitle}
              onChange={(e) => setBSubtitle(e.target.value)}
              placeholder="Subtitle copy"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={bPosition}
                onChange={(e) =>
                  setBPosition(e.target.value as "HERO" | "MID_PROMO")
                }
                className="border border-[#E8E2D7] px-3 py-2"
              >
                <option value="HERO">HERO Carousel</option>
                <option value="MID_PROMO">MID_PROMO Strip</option>
              </select>
              <select
                value={bImage}
                onChange={(e) => setBImage(e.target.value)}
                className="border border-[#E8E2D7] px-3 py-2"
              >
                <option value="/images/hero-gifting-emerald.jpg">Emerald Velvet Gifting</option>
                <option value="/images/hero-oud.jpg">Oud Marble Visual</option>
                <option value="/images/hero-men-reserve.jpg">Midnight Reserve Men</option>
                <option value="/images/hero-attar.jpg">Saffron &amp; Rose Visual</option>
                <option value="/images/hero-bakhoor-ritual.jpg">Royal Bakhoor Smoke</option>
                <option value="/images/heritage-craft.jpg">Heritage Distillery</option>
              </select>
            </div>
            <input
              value={bLink}
              onChange={(e) => setBLink(e.target.value)}
              placeholder="/products?category=Oud"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <button
              type="submit"
              className="w-full bg-[#0E0E10] py-2.5 font-semibold uppercase text-[#D6B166]"
            >
              Publish Banner
            </button>
          </form>
        </div>
      )}

      {couponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSaveCoupon}
            className="w-full max-w-md rounded-xl bg-white p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#E8E2D7] pb-3">
              <h2 className="font-serif text-xl font-semibold">Create Promo Coupon</h2>
              <button type="button" onClick={() => setCouponModal(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              required
              value={cCode}
              onChange={(e) => setCCode(e.target.value)}
              placeholder="Code (e.g. FESTIVE15)"
              className="w-full border border-[#E8E2D7] px-3 py-2 uppercase"
            />
            <input
              required
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              placeholder="Description"
              className="w-full border border-[#E8E2D7] px-3 py-2"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={cType}
                onChange={(e) => setCType(e.target.value as "PERCENT" | "FLAT")}
                className="border border-[#E8E2D7] px-2 py-2"
              >
                <option value="PERCENT">Percent %</option>
                <option value="FLAT">Flat ₹</option>
              </select>
              <input
                type="number"
                value={cValue}
                onChange={(e) => setCValue(Number(e.target.value))}
                placeholder="Value"
                className="border border-[#E8E2D7] px-2 py-2"
              />
              <input
                type="number"
                value={cMin}
                onChange={(e) => setCMin(Number(e.target.value))}
                placeholder="Min ₹"
                className="border border-[#E8E2D7] px-2 py-2"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#0E0E10] py-2.5 font-semibold uppercase text-[#D6B166]"
            >
              Save Coupon
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
