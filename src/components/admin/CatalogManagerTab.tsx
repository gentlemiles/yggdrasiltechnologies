"use client";

import { useMemo, useState } from "react";
import { Edit3, Loader2, Lock, Plus, Search, Trash2 } from "lucide-react";
import type { Product } from "@/db/schema";
import { computeProductPrice, formatNgn, formatUsd } from "@/lib/pricing";
import { SpringDrawer } from "@/components/motion/MotionPrimitives";
import { cn } from "@/lib/cn";

interface CatalogManagerTabProps {
  products: Product[];
  usdToNgnRate: number;
  fxMarkupPct: number;
  onRefresh: () => Promise<void>;
}

const GADGET_CATS = [
  "Phones",
  "Laptops",
  "Tablets",
  "Gaming Consoles",
  "Accessories",
  "Power Solutions",
  "Audio & Wearables",
  "Networking",
];

const CAR_CATS = [
  "Sedans",
  "Compact SUVs",
  "Midsize SUVs",
  "Luxury SUVs",
  "MPVs & Minivans",
  "Pickup Trucks",
];

interface FormState {
  id: string | null;
  sku: string;
  type: "GADGET" | "AUTOMOBILE";
  category: string;
  brand: string;
  title: string;
  condition: string;
  summary: string;
  priceUsd: string;
  priceNgnOverride: string;
  availability: "IN_STOCK" | "PRE_ORDER" | "PRE_ORDER_ONLY" | "OUT_OF_STOCK";
  stockQty: string;
  leadTimeDays: string;
  imageUrl: string;
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  id: null,
  sku: "",
  type: "GADGET",
  category: "Phones",
  brand: "",
  title: "",
  condition: "Brand New",
  summary: "",
  priceUsd: "",
  priceNgnOverride: "",
  availability: "IN_STOCK",
  stockQty: "10",
  leadTimeDays: "0",
  imageUrl: "",
  isActive: true,
};

export function CatalogManagerTab({
  products,
  usdToNgnRate,
  fxMarkupPct,
  onRefresh,
}: CatalogManagerTabProps) {
  const [filterType, setFilterType] = useState<"ALL" | "GADGET" | "AUTOMOBILE">("ALL");
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (filterType !== "ALL" && p.type !== filterType) return false;
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, filterType, query]);

  function openNew(type: "GADGET" | "AUTOMOBILE") {
    setErrorMsg(null);
    setForm({
      ...EMPTY_FORM,
      type,
      category: type === "AUTOMOBILE" ? "Sedans" : "Phones",
      condition: type === "AUTOMOBILE" ? "Tokunbo (Foreign Used)" : "Brand New",
      availability: type === "AUTOMOBILE" ? "PRE_ORDER_ONLY" : "IN_STOCK",
      stockQty: type === "AUTOMOBILE" ? "0" : "10",
      leadTimeDays: type === "AUTOMOBILE" ? "40" : "0",
    });
    setDrawerOpen(true);
  }

  function openEdit(p: Product) {
    setErrorMsg(null);
    setForm({
      id: p.id,
      sku: p.sku,
      type: p.type,
      category: p.category,
      brand: p.brand,
      title: p.title,
      condition: p.condition,
      summary: p.specsJson?.summary || "",
      priceUsd: String(p.priceUsd),
      priceNgnOverride: p.priceNgnOverride ? String(p.priceNgnOverride) : "",
      availability: p.type === "AUTOMOBILE" && p.availability !== "OUT_OF_STOCK"
        ? "PRE_ORDER_ONLY"
        : p.availability,
      stockQty: p.type === "AUTOMOBILE" ? "0" : String(p.stockQty),
      leadTimeDays: String(p.leadTimeDays),
      imageUrl: p.imagesJson?.[0] || "",
      isActive: p.isActive,
    });
    setDrawerOpen(true);
  }

  function handleTypeSwitch(nextType: "GADGET" | "AUTOMOBILE") {
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextType === "AUTOMOBILE" ? CAR_CATS[0] : GADGET_CATS[0],
      availability: nextType === "AUTOMOBILE" ? "PRE_ORDER_ONLY" : "IN_STOCK",
      stockQty: nextType === "AUTOMOBILE" ? "0" : prev.stockQty === "0" ? "5" : prev.stockQty,
      leadTimeDays: nextType === "AUTOMOBILE" ? "40" : "0",
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);

    try {
      const payload = {
        sku: form.sku,
        type: form.type,
        category: form.category,
        brand: form.brand,
        title: form.title,
        condition: form.condition,
        specsJson: { summary: form.summary },
        priceUsd: Number(form.priceUsd),
        priceNgnOverride: form.priceNgnOverride.trim() ? Number(form.priceNgnOverride) : null,
        availability:
          form.type === "AUTOMOBILE" && form.availability !== "OUT_OF_STOCK"
            ? "PRE_ORDER_ONLY"
            : form.availability,
        stockQty: form.type === "AUTOMOBILE" ? 0 : Number(form.stockQty || 0),
        leadTimeDays: Number(form.leadTimeDays || 0),
        imagesJson: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
        isBestseller: true,
        isActive: form.isActive,
      };

      const url = form.id ? `/api/admin/products/${form.id}` : "/api/admin/products";
      const res = await fetch(url, {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to save SKU.");
        return;
      }

      setDrawerOpen(false);
      await onRefresh();
    } catch {
      setErrorMsg("Network error saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Permanently delete "${title}" from catalog?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) await onRefresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SKU, title, brand..."
              className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </div>

          {(["ALL", "GADGET", "AUTOMOBILE"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={cn(
                "min-h-[40px] rounded-lg border px-3 font-mono text-xs uppercase transition-colors",
                filterType === t
                  ? "border-accent/50 bg-accent-tint text-accent"
                  : "border-hairline bg-surface-card text-ink-muted hover:text-ink"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openNew("GADGET")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-on-accent hover:bg-accent-bright"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Gadget SKU</span>
          </button>
          <button
            type="button"
            onClick={() => openNew("AUTOMOBILE")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-warning/45 bg-warning/10 px-4 text-xs font-semibold text-warning hover:bg-warning/20"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Vehicle (Pre-Order Only)</span>
          </button>
        </div>
      </div>

      {/* Catalog Table */}
      <div className="overflow-x-auto rounded-xl border border-hairline bg-surface-card">
        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-hairline bg-surface-soft font-mono text-[11px] text-ink-subtle uppercase">
              <th className="px-4 py-3">SKU / Type</th>
              <th className="px-4 py-3">Product &amp; Category</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3 text-right">USD Base</th>
              <th className="px-4 py-3 text-right">Live NGN</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {filtered.map((p) => {
              const price = computeProductPrice({
                priceUsd: Number(p.priceUsd),
                priceNgnOverride: p.priceNgnOverride ? Number(p.priceNgnOverride) : null,
                usdToNgnRate,
                fxMarkupPct,
              });

              return (
                <tr key={p.id} className="transition-colors hover:bg-surface-elevated/40">
                  <td className="px-4 py-3 font-mono">
                    <p className="font-semibold text-ink">{p.sku}</p>
                    <p className="text-[10px] text-ink-subtle">{p.type}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">
                      {p.title}{" "}
                      {!p.isActive && (
                        <span className="ml-1 rounded bg-hairline px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                          ARCHIVED
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {p.brand} · {p.category} · {p.condition}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase",
                        p.availability === "IN_STOCK"
                          ? "bg-success/15 text-success"
                          : p.availability === "OUT_OF_STOCK"
                            ? "bg-danger/15 text-danger"
                            : "bg-warning/15 text-warning"
                      )}
                    >
                      {p.type === "AUTOMOBILE" && <Lock className="h-2.5 w-2.5" aria-hidden="true" />}
                      {p.availability.replaceAll("_", " ")}
                    </span>
                    {p.leadTimeDays > 0 && (
                      <p className="mt-0.5 text-[10px] text-ink-subtle">
                        Est. {p.leadTimeDays} days
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-ink-body tabular-nums">
                    {formatUsd(Number(p.priceUsd))}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    <p className="font-semibold text-accent">{formatNgn(price.ngn)}</p>
                    <p className="text-[10px] text-ink-subtle">
                      {price.isManualNgnOverride ? "Fixed NGN Override" : "Dynamic FX"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink-muted hover:border-accent hover:text-accent"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === p.id}
                        onClick={() => handleDelete(p.id, p.title)}
                        aria-label={`Delete ${p.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink-muted hover:border-danger hover:text-danger disabled:opacity-40"
                      >
                        {deletingId === p.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit SKU Drawer */}
      <SpringDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={form.id ? `Edit ${form.sku}` : "Create Catalog SKU"}
        subtitle="Automobiles remain locked to PRE_ORDER_ONLY across UI, API, and PostgreSQL"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Product Type</label>
              <select
                value={form.type}
                onChange={(e) => handleTypeSwitch(e.target.value as "GADGET" | "AUTOMOBILE")}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              >
                <option value="GADGET">GADGET</option>
                <option value="AUTOMOBILE">AUTOMOBILE (Pre-Order Locked)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">SKU *</label>
              <input
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                placeholder="GAD-051 or CAR-051"
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {(form.type === "AUTOMOBILE" ? CAR_CATS : GADGET_CATS).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Brand *</label>
              <input
                type="text"
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Apple, Samsung, Toyota, Lexus..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-muted">Product / Vehicle Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Condition</label>
              <input
                type="text"
                required
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Availability</label>
              <select
                value={form.availability}
                onChange={(e) =>
                  setForm({
                    ...form,
                    availability: e.target.value as FormState["availability"],
                  })
                }
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {form.type === "AUTOMOBILE" ? (
                  <>
                    <option value="PRE_ORDER_ONLY">PRE_ORDER_ONLY (Locked Policy)</option>
                    <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                  </>
                ) : (
                  <>
                    <option value="IN_STOCK">IN_STOCK</option>
                    <option value="PRE_ORDER">PRE_ORDER</option>
                    <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Base USD Price ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.priceUsd}
                onChange={(e) => setForm({ ...form, priceUsd: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">
                Manual NGN Override (Optional)
              </label>
              <input
                type="number"
                step="500"
                value={form.priceNgnOverride}
                onChange={(e) => setForm({ ...form, priceNgnOverride: e.target.value })}
                placeholder="Blank = dynamic FX"
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 font-mono text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-muted">
                Stock Qty {form.type === "AUTOMOBILE" && "(Locked 0)"}
              </label>
              <input
                type="number"
                min={0}
                disabled={form.type === "AUTOMOBILE"}
                value={form.type === "AUTOMOBILE" ? "0" : form.stockQty}
                onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 font-mono text-sm text-ink disabled:opacity-50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Lead Time (Days)</label>
              <input
                type="number"
                min={0}
                value={form.leadTimeDays}
                onChange={(e) => setForm({ ...form, leadTimeDays: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-muted">Key Specs Summary</label>
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full rounded-lg border border-hairline bg-surface-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-muted">Image URL (Optional)</label>
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="/images/... or https://..."
              className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-ink-body">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-[#FACC15]"
            />
            <span>Visible in public storefront</span>
          </label>

          {errorMsg && (
            <div className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-xs text-danger">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-bright disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{form.id ? "Save SKU Changes" : "Create SKU"}</span>
          </button>
        </form>
      </SpringDrawer>
    </div>
  );
}
