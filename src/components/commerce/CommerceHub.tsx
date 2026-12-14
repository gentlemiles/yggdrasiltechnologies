"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  BatteryCharging,
  Car,
  Check,
  Clock,
  Cpu,
  Gamepad2,
  Headphones,
  Laptop,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tablet,
  Wifi,
} from "lucide-react";
import type { CatalogProductDTO, StoreSettingsDTO } from "@/lib/catalog-data";
import { formatNgn, formatUsd } from "@/lib/pricing";
import { COMPANY_INFO } from "@/lib/site-config";
import { cn } from "@/lib/cn";
import {
  ArchitecturalFrame,
  MagneticButton,
  MaskReveal,
} from "@/components/motion/MotionPrimitives";
import { Hero3DCanvas } from "@/components/three/Hero3DCanvas";
import { CircuitRootTrace } from "@/components/brand/CircuitRootMark";
import { CartProvider, useCart, type SelectedVariant } from "./CartProvider";
import { CartDrawer } from "./CartDrawer";
import { AutoConciergeDrawer } from "./AutoConciergeDrawer";

const GADGET_CATEGORIES = [
  "All",
  "Phones",
  "Laptops",
  "Tablets",
  "Gaming Consoles",
  "Accessories",
  "Power Solutions",
  "Audio & Wearables",
  "Networking",
] as const;

const CAR_CATEGORIES = [
  "All",
  "Sedans",
  "Compact SUVs",
  "Midsize SUVs",
  "Luxury SUVs",
  "MPVs & Minivans",
  "Pickup Trucks",
] as const;

function getCategoryIcon(category: string) {
  switch (category) {
    case "Phones":
      return Smartphone;
    case "Laptops":
      return Laptop;
    case "Tablets":
      return Tablet;
    case "Gaming Consoles":
      return Gamepad2;
    case "Power Solutions":
      return BatteryCharging;
    case "Audio & Wearables":
      return Headphones;
    case "Networking":
      return Wifi;
    default:
      return Cpu;
  }
}

interface CommerceHubProps {
  settings: StoreSettingsDTO;
  gadgets: CatalogProductDTO[];
  automobiles: CatalogProductDTO[];
  dataSource: "DATABASE" | "CSV_FALLBACK";
}

export function CommerceHub(props: CommerceHubProps) {
  return (
    <CartProvider>
      <CommerceHubInner {...props} />
    </CartProvider>
  );
}

function CommerceHubInner({ settings, gadgets, automobiles }: CommerceHubProps) {
  const { totalCount, totalNgn, totalUsd, setCartOpen, addItem } = useCart();

  // Global FX display currency switcher (₦ primary / $ toggle)
  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");

  // Gadgets store filters
  const [gadgetCategory, setGadgetCategory] = useState<string>("All");
  const [gadgetStockFilter, setGadgetStockFilter] = useState<"ALL" | "IN_STOCK" | "PRE_ORDER">(
    "ALL"
  );
  const [gadgetQuery, setGadgetQuery] = useState("");
  const [visibleGadgets, setVisibleGadgets] = useState(12);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, SelectedVariant>>({});
  const [addedFeedbackSku, setAddedFeedbackSku] = useState<string | null>(null);

  // Automobile concierge filters
  const [carCategory, setCarCategory] = useState<string>("All");
  const [carQuery, setCarQuery] = useState("");
  const [visibleCars, setVisibleCars] = useState(9);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [activeVehicle, setActiveVehicle] = useState<CatalogProductDTO | null>(null);

  const effectiveRate = Number(
    (settings.usdToNgnRate * (1 + settings.fxMarkupPct / 100)).toFixed(2)
  );

  const filteredGadgets = useMemo(() => {
    const q = gadgetQuery.trim().toLowerCase();
    return gadgets.filter((g) => {
      if (gadgetCategory !== "All" && g.category !== gadgetCategory) return false;
      if (gadgetStockFilter === "IN_STOCK" && g.availability !== "IN_STOCK") return false;
      if (gadgetStockFilter === "PRE_ORDER" && g.availability !== "PRE_ORDER") return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.brand.toLowerCase().includes(q) ||
        g.sku.toLowerCase().includes(q) ||
        (g.specsJson.summary || "").toLowerCase().includes(q)
      );
    });
  }, [gadgets, gadgetCategory, gadgetStockFilter, gadgetQuery]);

  const filteredCars = useMemo(() => {
    const q = carQuery.trim().toLowerCase();
    return automobiles.filter((c) => {
      if (carCategory !== "All" && c.category !== carCategory) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.brand.toLowerCase().includes(q) ||
        c.condition.toLowerCase().includes(q) ||
        c.sku.toLowerCase().includes(q) ||
        (c.specsJson.summary || "").toLowerCase().includes(q)
      );
    });
  }, [automobiles, carCategory, carQuery]);

  function getVariantForProduct(p: CatalogProductDTO): SelectedVariant {
    const existing = selectedVariants[p.sku];
    return {
      storage: existing?.storage ?? p.specsJson.storageOptions?.[0],
      ram: existing?.ram ?? p.specsJson.ramOptions?.[0],
      color: existing?.color ?? p.specsJson.colorOptions?.[0],
    };
  }

  function updateVariant(sku: string, patch: Partial<SelectedVariant>) {
    setSelectedVariants((prev) => ({
      ...prev,
      [sku]: { ...prev[sku], ...patch },
    }));
  }

  function handleAddToCart(product: CatalogProductDTO) {
    const variant = getVariantForProduct(product);
    const ok = addItem(product, variant);
    if (ok) {
      setAddedFeedbackSku(product.sku);
      window.setTimeout(() => {
        setAddedFeedbackSku((curr) => (curr === product.sku ? null : curr));
      }, 1400);
    }
  }

  function openConcierge(vehicle: CatalogProductDTO | null) {
    setActiveVehicle(vehicle);
    setConciergeOpen(true);
  }

  const inStockCount = gadgets.filter((g) => g.availability === "IN_STOCK").length;
  const preOrderCount = gadgets.filter((g) => g.availability === "PRE_ORDER").length;

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* HERO — Architectural Inset Dark Frame */}
        <ArchitecturalFrame showSocialRail showScrollCue scrollTargetId="gadgets">
          <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-14">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent-tint px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-accent uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {COMPANY_INFO.hqLocation}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-canvas px-3 py-1 font-mono text-[11px] text-ink-muted tabular-nums">
                  FX LIVE: $1 = ₦{effectiveRate.toLocaleString("en-NG")}
                </span>
              </div>

              <MaskReveal delay={0.05} className="mt-5">
                <h1 className="font-display text-4xl leading-[1.02] font-bold tracking-[-0.035em] text-ink sm:text-5xl lg:text-[3.5rem]">
                  Verified Hardware &amp; Direct Vehicle Sourcing.
                </h1>
              </MaskReveal>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-body">
                In-stock Abuja hardware with nationwide dispatch, transparent 50% pre-order
                allocations on flagship gear, and a strictly{" "}
                <span className="font-mono text-sm text-accent">PRE-ORDER ONLY</span> automobile
                concierge backed by VIN verification and customs clearing.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <MagneticButton>
                  <a
                    href="#gadgets"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-all hover:-translate-y-px hover:bg-accent-bright active:scale-[0.98]"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Shop Gadgets Store</span>
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </MagneticButton>

                <a
                  href="#automobiles"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-hairline bg-surface-card px-5 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent"
                >
                  <Car className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Automobile Concierge</span>
                </a>
              </div>

              {/* Hard Commerce Metrics */}
              <dl className="mt-9 grid grid-cols-3 gap-4 border-t border-hairline pt-6">
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-subtle uppercase">
                    Ready In Abuja
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-accent tabular-nums sm:text-3xl">
                    {inStockCount} SKUs
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-subtle uppercase">
                    Gadget Pre-Order
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-ink tabular-nums sm:text-3xl">
                    {settings.defaultPreorderDepositPct}% Deposit
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-subtle uppercase">
                    Auto Concierge
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-ink tabular-nums sm:text-3xl">
                    {automobiles.length} Models
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5">
              <Hero3DCanvas
                variant="monolith"
                label="Yggdrasil Technologies obsidian and electric yellow 3D hardware monolith"
              />
            </div>
          </div>
        </ArchitecturalFrame>

        {/* =====================================================================
            SECTION A — GADGETS STORE (IN-STOCK + PRE-ORDER)
            ===================================================================== */}
        <section id="gadgets" className="scroll-mt-20 py-16 md:py-20">
          <div className="flex flex-col justify-between gap-5 border-b border-hairline pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.14em] text-accent uppercase">
                Section 01 // Gadgets Store
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
                In-Stock &amp; Pre-Order Hardware
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ink-muted">
                Every unit is serial-verified at our Gwarinpa hub before dispatch. Toggle between
                live Naira (₦) and USD ($) pricing computed directly from our FX desk.
              </p>
            </div>

            {/* Live Currency Switcher + Cart Trigger */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Display currency switcher"
                className="inline-flex items-center rounded-lg border border-hairline bg-surface-soft p-1"
              >
                {(["NGN", "USD"] as const).map((curr) => {
                  const active = currency === curr;
                  return (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setCurrency(curr)}
                      className={cn(
                        "relative min-h-[36px] rounded-md px-3.5 font-mono text-xs font-semibold transition-colors",
                        active ? "text-on-accent" : "text-ink-muted hover:text-ink"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="ygg-currency-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-md bg-accent"
                        />
                      )}
                      <span className="relative z-10">
                        {curr === "NGN" ? "₦ NGN" : "$ USD"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border border-accent/45 bg-surface-card px-4 text-sm font-semibold text-ink transition-colors hover:border-accent hover:bg-surface-elevated"
              >
                <ShoppingBag className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Cart</span>
                <span className="inline-flex min-w-[24px] items-center justify-center rounded-full bg-accent px-1.5 py-0.5 font-mono text-xs font-bold text-on-accent tabular-nums">
                  {totalCount}
                </span>
                {totalCount > 0 && (
                  <span className="hidden font-mono text-xs text-ink-muted tabular-nums sm:inline">
                    · {currency === "USD" ? formatUsd(totalUsd) : formatNgn(totalNgn)}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search & Availability Filter Row */}
          <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <input
                type="search"
                value={gadgetQuery}
                onChange={(e) => {
                  setGadgetQuery(e.target.value);
                  setVisibleGadgets(12);
                }}
                placeholder="Search iPhone, MacBook, Starlink, EcoFlow, PS5..."
                aria-label="Search gadgets catalog"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card pr-4 pl-10 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "ALL", label: `All (${gadgets.length})` },
                  { id: "IN_STOCK", label: `In Stock (${inStockCount})` },
                  { id: "PRE_ORDER", label: `Pre-Order (${preOrderCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setGadgetStockFilter(tab.id);
                    setVisibleGadgets(12);
                  }}
                  className={cn(
                    "min-h-[40px] rounded-lg border px-3.5 font-mono text-xs font-medium transition-colors",
                    gadgetStockFilter === tab.id
                      ? "border-accent/50 bg-accent-tint text-accent"
                      : "border-hairline bg-surface-card text-ink-muted hover:border-hairline-strong hover:text-ink"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Chips */}
          <div
            role="tablist"
            aria-label="Gadget categories"
            className="mt-4 flex flex-wrap items-center gap-2"
          >
            {GADGET_CATEGORIES.map((cat) => {
              const active = gadgetCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setGadgetCategory(cat);
                    setVisibleGadgets(12);
                  }}
                  className={cn(
                    "min-h-[38px] rounded-full border px-3.5 text-xs font-medium transition-colors",
                    active
                      ? "border-accent bg-accent text-on-accent font-semibold"
                      : "border-hairline bg-surface-soft text-ink-muted hover:border-hairline-strong hover:text-ink"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Gadgets Grid */}
          {filteredGadgets.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-hairline bg-surface-soft px-6 py-14 text-center">
              <p className="font-display text-lg font-semibold text-ink">
                No gadgets matched your filter
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Clear the search phrase or switch back to all categories to view our 50-item Abuja
                inventory.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGadgetCategory("All");
                  setGadgetStockFilter("ALL");
                  setGadgetQuery("");
                }}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-bright"
              >
                Reset Gadget Filters
              </button>
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredGadgets.slice(0, visibleGadgets).map((product) => {
                  const Icon = getCategoryIcon(product.category);
                  const isPreOrder = product.availability === "PRE_ORDER";
                  const variant = getVariantForProduct(product);
                  const isAdded = addedFeedbackSku === product.sku;
                  const depositNgn = Math.round((product.computedNgn * product.depositPct) / 100);

                  return (
                    <article
                      key={product.sku}
                      className="group flex flex-col justify-between rounded-xl border border-hairline bg-surface-card p-5 transition-colors hover:border-hairline-strong"
                    >
                      <div>
                        {/* Card Header Plate */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-hairline bg-canvas text-accent">
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
                                {product.brand} · {product.sku}
                              </p>
                              <p className="text-xs font-medium text-ink-muted">
                                {product.category}
                              </p>
                            </div>
                          </div>

                          <span className="rounded-md border border-hairline bg-canvas px-2 py-1 font-mono text-[10px] text-ink-body">
                            {product.condition}
                          </span>
                        </div>

                        {/* Stock vs Pre-Order Badge */}
                        <div className="mt-4">
                          {isPreOrder ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/35 bg-warning/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-warning uppercase">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              Pre-Order — Est. {product.leadTimeDays || 10} Days
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-success/35 bg-success/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-success uppercase">
                              <PackageCheck className="h-3 w-3" aria-hidden="true" />
                              In Stock — Abuja / Nationwide
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 font-display text-lg leading-snug font-semibold text-ink">
                          {product.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                          {product.specsJson.summary}
                        </p>

                        {/* Interactive Variant Selectors (Storage / RAM / Color) */}
                        {(product.specsJson.storageOptions?.length ||
                          product.specsJson.ramOptions?.length ||
                          product.specsJson.colorOptions?.length) && (
                          <div className="mt-4 space-y-2 border-t border-hairline/80 pt-3">
                            {product.specsJson.storageOptions &&
                              product.specsJson.storageOptions.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[10px] text-ink-subtle uppercase">
                                    Cap:
                                  </span>
                                  {product.specsJson.storageOptions.map((opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => updateVariant(product.sku, { storage: opt })}
                                      className={cn(
                                        "rounded border px-2 py-0.5 font-mono text-[10px] transition-colors",
                                        variant.storage === opt
                                          ? "border-accent bg-accent-tint text-accent"
                                          : "border-hairline bg-canvas text-ink-muted hover:text-ink"
                                      )}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}

                            {product.specsJson.ramOptions &&
                              product.specsJson.ramOptions.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[10px] text-ink-subtle uppercase">
                                    RAM:
                                  </span>
                                  {product.specsJson.ramOptions.map((opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => updateVariant(product.sku, { ram: opt })}
                                      className={cn(
                                        "rounded border px-2 py-0.5 font-mono text-[10px] transition-colors",
                                        variant.ram === opt
                                          ? "border-accent bg-accent-tint text-accent"
                                          : "border-hairline bg-canvas text-ink-muted hover:text-ink"
                                      )}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}

                            {product.specsJson.colorOptions &&
                              product.specsJson.colorOptions.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[10px] text-ink-subtle uppercase">
                                    Finish:
                                  </span>
                                  {product.specsJson.colorOptions.slice(0, 3).map((opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => updateVariant(product.sku, { color: opt })}
                                      className={cn(
                                        "rounded border px-2 py-0.5 font-mono text-[10px] transition-colors",
                                        variant.color === opt
                                          ? "border-accent bg-accent-tint text-accent"
                                          : "border-hairline bg-canvas text-ink-muted hover:text-ink"
                                      )}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}
                          </div>
                        )}
                      </div>

                      {/* Price & Action Footer */}
                      <div className="mt-5 border-t border-hairline pt-4">
                        <div className="flex items-end justify-between gap-3">
                          <div>
                            <p className="font-display text-2xl font-bold text-ink tabular-nums">
                              {currency === "USD"
                                ? formatUsd(product.computedUsd)
                                : formatNgn(product.computedNgn)}
                            </p>
                            <p className="font-mono text-[11px] text-ink-subtle tabular-nums">
                              {isPreOrder
                                ? `${product.depositPct}% deposit today: ${formatNgn(depositNgn)}`
                                : currency === "USD"
                                  ? formatNgn(product.computedNgn)
                                  : `≈ ${formatUsd(product.computedUsd)}`}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className={cn(
                              "inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-all active:scale-[0.97]",
                              isAdded
                                ? "bg-success text-on-accent"
                                : "bg-accent text-on-accent hover:bg-accent-bright"
                            )}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-4 w-4" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isPreOrder ? "Pre-Order" : "Add to Cart"}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {visibleGadgets < filteredGadgets.length && (
                <div className="mt-8 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleGadgets((v) => v + 12)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-hairline bg-surface-card px-5 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent"
                  >
                    <span>
                      Load More Gadgets ({filteredGadgets.length - visibleGadgets} remaining)
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleGadgets(filteredGadgets.length)}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline px-4 font-mono text-xs text-ink-muted hover:text-ink"
                  >
                    View All {filteredGadgets.length}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* =====================================================================
          SECTION B — AUTOMOBILE CONCIERGE (STRICTLY PRE-ORDER ONLY)
          ===================================================================== */}
      <section
        id="automobiles"
        className="relative scroll-mt-20 overflow-hidden border-y border-hairline bg-surface-soft py-16 md:py-24"
      >
        <CircuitRootTrace className="pointer-events-none absolute top-0 right-0 h-72 w-[620px] text-accent opacity-20" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-warning/40 bg-warning/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.14em] text-warning uppercase">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Section 02 // Strictly Pre-Order Only
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
                Automobile Sourcing Concierge
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                Sedans, executive SUVs, and heavy-duty pickups sourced directly against a written
                contract, full Carfax/VIN inspection dossier, and end-to-end Tin Can / Lagos port
                clearing to Abuja or any Nigerian state. Instant cart checkout is intentionally
                disabled for all vehicles.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openConcierge(null)}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-all hover:-translate-y-px hover:bg-accent-bright"
            >
              <Car className="h-4 w-4" aria-hidden="true" />
              <span>Request Custom Vehicle Trim</span>
            </button>
          </div>

          {/* 3-Step Sourcing Protocol */}
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Direct Auction & Dealership Sourcing",
                body: "Curated US, Canada, GCC, and verified Nigerian fleet inventory matched to your exact trim and budget.",
              },
              {
                step: "02",
                title: "VIN History & Physical Inspection",
                body: "Verified odometer, clean title screening, diagnostic video walkaround, and signed sourcing agreement.",
              },
              {
                step: "03",
                title: "Port Clearing & Nationwide Handover",
                body: "Transparent duty/clearing milestones from Tin Can / Lagos straight to our Gwarinpa hub or your state.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-hairline bg-canvas/80 p-4"
              >
                <span className="font-mono text-xs font-bold text-accent">STEP {item.step}</span>
                <h3 className="mt-1.5 font-display text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.body}</p>
              </div>
            ))}
          </div>

          {/* Car Class Filters + Search */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {CAR_CATEGORIES.map((cat) => {
                const active = carCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCarCategory(cat);
                      setVisibleCars(9);
                    }}
                    className={cn(
                      "min-h-[38px] rounded-full border px-3.5 text-xs font-medium transition-colors",
                      active
                        ? "border-accent bg-accent font-semibold text-on-accent"
                        : "border-hairline bg-canvas text-ink-muted hover:border-hairline-strong hover:text-ink"
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <input
                type="search"
                value={carQuery}
                onChange={(e) => {
                  setCarQuery(e.target.value);
                  setVisibleCars(9);
                }}
                placeholder="Search Toyota, Lexus, GLE, Hilux..."
                aria-label="Search pre-order automobiles"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-canvas pr-4 pl-10 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {/* Automobiles Grid — NEVER displays In Stock or Add to Cart */}
          {filteredCars.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-hairline bg-canvas px-6 py-14 text-center">
              <p className="font-display text-lg font-semibold text-ink">
                No catalog vehicles matched your query
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Looking for an unlisted year, trim, or armored fleet unit? Launch a custom sourcing
                request directly.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCarCategory("All");
                    setCarQuery("");
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline bg-surface-card px-4 text-sm font-semibold text-ink hover:border-hairline-strong"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => openConcierge(null)}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-bright"
                >
                  Open Custom Sourcing Concierge
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredCars.slice(0, visibleCars).map((car) => (
                  <article
                    key={car.sku}
                    className="flex flex-col justify-between rounded-xl border border-hairline bg-canvas p-5 transition-colors hover:border-accent/45"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
                          {car.sku} · {car.category}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-warning uppercase">
                          PRE-ORDER ONLY
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-xl leading-snug font-bold text-ink">
                        {car.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-accent">{car.condition}</p>

                      {/* Vehicle Spec Telemetry Grid */}
                      <dl className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-hairline bg-surface-soft p-3 font-mono text-[11px]">
                        <div>
                          <dt className="text-ink-subtle uppercase">Year / Trim</dt>
                          <dd className="mt-0.5 truncate font-medium text-ink">
                            {car.specsJson.year || "—"} · {car.specsJson.trim || car.brand}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-subtle uppercase">Engine</dt>
                          <dd className="mt-0.5 truncate font-medium text-ink">
                            {car.specsJson.engine || "Verified Spec"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-subtle uppercase">Mileage Est.</dt>
                          <dd className="mt-0.5 truncate font-medium text-ink">
                            {car.specsJson.mileageEst || "VIN Verified"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-subtle uppercase">Port / Clearing</dt>
                          <dd className="mt-0.5 truncate font-medium text-ink">
                            {car.specsJson.portClearingEst || "35–45 Days"}
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                        {car.specsJson.summary}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-hairline pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] text-ink-subtle uppercase">
                            Indicative Landed Est.
                          </p>
                          <p className="mt-0.5 font-display text-2xl font-bold text-ink tabular-nums">
                            {currency === "USD"
                              ? formatUsd(car.computedUsd)
                              : formatNgn(car.computedNgn)}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
                          {currency === "USD"
                            ? formatNgn(car.computedNgn)
                            : `≈ ${formatUsd(car.computedUsd)}`}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openConcierge(car)}
                        className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-accent/45 bg-accent-tint px-4 text-xs font-semibold text-accent transition-all hover:bg-accent hover:text-on-accent active:scale-[0.98]"
                      >
                        <span>Request Sourcing Concierge</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {visibleCars < filteredCars.length && (
                <div className="mt-8 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCars((v) => v + 9)}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline bg-canvas px-5 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent"
                  >
                    Load More Vehicles ({filteredCars.length - visibleCars} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCars(filteredCars.length)}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline px-4 font-mono text-xs text-ink-muted hover:text-ink"
                  >
                    View All {filteredCars.length}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Slide-Over Spring Drawers */}
      <CartDrawer currency={currency} />
      <AutoConciergeDrawer
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        vehicle={activeVehicle}
        currency={currency}
      />
    </>
  );
}
