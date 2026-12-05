"use client";

import React, { useState } from "react";
import { Edit3, Plus, Search, Trash2, UploadCloud, X } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { formatINR } from "@/lib/format";
import { GenderCategory, Product, ProductVariant, ScentFamily } from "@/lib/types";

const SAMPLE_IMAGES = [
  "/images/prod-oud-elixir.jpg",
  "/images/prod-cambodi-oud.jpg",
  "/images/prod-royal-attar.jpg",
  "/images/prod-saffron-edp.jpg",
  "/images/prod-blue-aqua.jpg",
  "/images/prod-emerald-oud.jpg",
  "/images/prod-white-musk.jpg",
  "/images/prod-bakhoor.jpg",
  "/images/prod-gift-box.jpg",
];

export default function AdminProductsPage() {
  const { products, toggleProductActive, saveProduct } = useAppState();
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("AMIN Signature");
  const [category, setCategory] = useState<GenderCategory>("Oud");
  const [scentFamily, setScentFamily] = useState<ScentFamily>("Oud & Woody");
  const [concentration, setConcentration] = useState("Eau de Parfum");
  const [image, setImage] = useState(SAMPLE_IMAGES[0]);
  const [description, setDescription] = useState("");
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase()) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(query.toLowerCase()))
  );

  const openNew = () => {
    const newProdId = `prod-${Date.now()}`;
    setEditingId(newProdId);
    setName("");
    setBrand("AMIN Signature");
    setCategory("Oud");
    setScentFamily("Oud & Woody");
    setConcentration("Eau de Parfum");
    setImage(SAMPLE_IMAGES[0]);
    setDescription("");
    setVariants([
      {
        id: `var-${Date.now()}-1`,
        productId: newProdId,
        mlSize: "50ml",
        price: 2499,
        mrp: 2899,
        stock: 20,
        sku: `AMN-NEW-${Math.floor(100 + Math.random() * 899)}`,
        lowStockThreshold: 6,
      },
    ]);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setBrand(p.brand);
    setCategory(p.category);
    setScentFamily(p.scentFamily);
    setConcentration(p.concentration);
    setImage(p.images[0] ?? SAMPLE_IMAGES[0]);
    setDescription(p.description);
    setVariants(p.variants);
    setModalOpen(true);
  };

  const addVariantRow = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: `var-${Date.now()}-${prev.length + 1}`,
        productId: editingId ?? "prod",
        mlSize: "100ml",
        price: 3999,
        stock: 15,
        sku: `AMN-VAR-${Math.floor(100 + Math.random() * 899)}`,
        lowStockThreshold: 6,
      },
    ]);
  };

  const updateVariantField = (
    idx: number,
    field: keyof ProductVariant,
    value: string | number
  ) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || variants.length === 0) return;
    const existing = products.find((p) => p.id === editingId);
    const nextProduct: Product = {
      id: editingId ?? `prod-${Date.now()}`,
      slug:
        existing?.slug ??
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      name: name.trim(),
      brand: brand.trim(),
      category,
      scentFamily,
      concentration,
      badge: existing?.badge ?? "NEW",
      rating: existing?.rating ?? 4.9,
      reviewCount: existing?.reviewCount ?? 1,
      description:
        description.trim() ||
        "Artisanal AMIN fragrance blended for lasting Indian climate performance.",
      story:
        existing?.story ??
        "Crafted in small batches and aged for balanced projection.",
      images: [image],
      topNotes: existing?.topNotes ?? ["Saffron", "Bergamot"],
      heartNotes: existing?.heartNotes ?? ["Assam Oud", "Damask Rose"],
      baseNotes: existing?.baseNotes ?? ["Amber", "Sandalwood"],
      longevity: existing?.longevity ?? "10–12 Hours",
      sillage: existing?.sillage ?? "Strong",
      isActive: existing?.isActive ?? true,
      isFeatured: existing?.isFeatured ?? false,
      isNewArrival: existing?.isNewArrival ?? true,
      variants,
    };
    saveProduct(nextProduct);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">
            Perfume Catalog &amp; ML Variants
          </h1>
          <p className="text-xs text-neutral-500">
            Price and stock are managed independently per ML bottle variant.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 bg-[#0E0E10] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#D6B166] hover:bg-[#B88933] hover:text-white"
        >
          <Plus className="h-4 w-4" /> Add Perfume
        </button>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[#E8E2D7] bg-white px-4 py-3">
        <Search className="h-4 w-4 text-neutral-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search perfume name, category, or SKU..."
          className="w-full text-sm outline-none"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E8E2D7] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E8E2D7] bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-4 py-3">Perfume</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">ML Variants (Price &amp; Stock)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4EFE6]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FAF8F4]/60">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-12 w-12 rounded border border-[#E8E2D7] object-cover bg-[#F7F4EE]"
                    />
                    <div>
                      <p className="font-serif text-base font-semibold text-[#141414]">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {p.brand} • {p.concentration}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-medium">{p.category}</td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {p.variants.map((v) => (
                      <span
                        key={v.id}
                        className={`rounded border px-2 py-1 text-[11px] ${
                          v.stock <= v.lowStockThreshold
                            ? "border-amber-300 bg-amber-50 text-amber-800"
                            : "border-[#E8E2D7] bg-[#FAF8F4]"
                        }`}
                      >
                        <strong>{v.mlSize}</strong> • {formatINR(v.price)} ({v.stock} qty)
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleProductActive(p.id)}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      p.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    {p.isActive ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 rounded border border-[#E8E2D7] px-3 py-1.5 font-semibold hover:border-[#B88933]"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2D7] pb-3">
              <h2 className="font-serif text-2xl font-semibold">
                {products.some((p) => p.id === editingId)
                  ? "Edit Perfume & Variants"
                  : "Create New Perfume"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-5 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold uppercase tracking-wider text-neutral-600">
                    Perfume Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Royal Amber Oud"
                    className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold uppercase tracking-wider text-neutral-600">
                    Brand / Line
                  </label>
                  <input
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="mt-1 w-full border border-[#E8E2D7] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold uppercase tracking-wider text-neutral-600">
                    Category / Gender
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as GenderCategory)}
                    className="mt-1 w-full border border-[#E8E2D7] bg-white px-3 py-2 text-sm"
                  >
                    {["Men", "Women", "Unisex", "Attar", "Oud", "Bakhoor", "Gift Sets"].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="font-semibold uppercase tracking-wider text-neutral-600">
                    Scent Family
                  </label>
                  <select
                    value={scentFamily}
                    onChange={(e) => setScentFamily(e.target.value as ScentFamily)}
                    className="mt-1 w-full border border-[#E8E2D7] bg-white px-3 py-2 text-sm"
                  >
                    {[
                      "Oud & Woody",
                      "Floral & Rose",
                      "Amber & Spicy",
                      "Fresh & Aquatic",
                      "Musk & Oriental",
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold uppercase tracking-wider text-neutral-600">
                  Product Image (Cloudinary Preview Slot)
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {SAMPLE_IMAGES.map((img) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setImage(img)}
                      className={`h-12 w-12 overflow-hidden rounded border-2 ${
                        image === img ? "border-[#B88933]" : "border-[#E8E2D7]"
                      }`}
                    >
                      <img src={img} alt="preset" className="h-full w-full object-cover" />
                    </button>
                  ))}
                  <span className="inline-flex items-center gap-1.5 rounded border border-dashed border-[#B88933] px-3 py-2 text-[11px] text-[#B88933]">
                    <UploadCloud className="h-3.5 w-3.5" /> Cloudinary Upload Ready
                  </span>
                </div>
              </div>

              <div>
                <label className="font-semibold uppercase tracking-wider text-neutral-600">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full border border-[#E8E2D7] p-2.5 text-sm"
                />
              </div>

              {/* Variants Builder */}
              <div className="border-t border-[#E8E2D7] pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold uppercase tracking-wider">
                    ML Variants (Size, INR Rate, Stock, SKU)
                  </span>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-[#B88933] font-bold hover:underline"
                  >
                    + Add ML Variant
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {variants.map((v, idx) => (
                    <div
                      key={v.id}
                      className="grid grid-cols-5 items-center gap-2 rounded bg-[#FAF8F4] p-2"
                    >
                      <input
                        value={v.mlSize}
                        onChange={(e) =>
                          updateVariantField(idx, "mlSize", e.target.value)
                        }
                        placeholder="50ml"
                        className="border border-[#E8E2D7] bg-white px-2 py-1.5"
                      />
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) =>
                          updateVariantField(idx, "price", Number(e.target.value))
                        }
                        placeholder="Price ₹"
                        className="border border-[#E8E2D7] bg-white px-2 py-1.5"
                      />
                      <input
                        type="number"
                        value={v.stock}
                        onChange={(e) =>
                          updateVariantField(idx, "stock", Number(e.target.value))
                        }
                        placeholder="Stock"
                        className="border border-[#E8E2D7] bg-white px-2 py-1.5"
                      />
                      <input
                        value={v.sku}
                        onChange={(e) =>
                          updateVariantField(idx, "sku", e.target.value)
                        }
                        placeholder="SKU"
                        className="border border-[#E8E2D7] bg-white px-2 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setVariants((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="justify-self-end text-neutral-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E8E2D7] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-[#E8E2D7] px-5 py-2.5 font-semibold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0E0E10] px-6 py-2.5 font-semibold uppercase tracking-wider text-[#D6B166]"
                >
                  Save Perfume
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
