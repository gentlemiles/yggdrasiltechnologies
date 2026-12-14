"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  FolderKanban,
  Inbox,
  Loader2,
  LogOut,
  Package,
  RefreshCw,
  Save,
  Shield,
} from "lucide-react";
import type {
  OrderAndPreorder,
  PortfolioProject,
  Product,
  ServiceInquiry,
} from "@/db/schema";
import type { StoreSettingsDTO } from "@/lib/catalog-data";
import { authClient } from "@/lib/auth-client";
import { computeProductPrice, formatNgn } from "@/lib/pricing";
import { CircuitRootMark } from "@/components/brand/CircuitRootMark";
import { cn } from "@/lib/cn";
import { CatalogManagerTab } from "./CatalogManagerTab";
import { InboxManagerTab } from "./InboxManagerTab";
import { PortfolioManagerTab } from "./PortfolioManagerTab";

interface AdminDashboardClientProps {
  admin: {
    name: string;
    email: string;
    role: string;
  };
  initialSettings: StoreSettingsDTO;
  initialProducts: Product[];
  initialOrders: OrderAndPreorder[];
  initialInquiries: ServiceInquiry[];
  initialProjects: PortfolioProject[];
}

const ADMIN_TABS = [
  { id: "fx", label: "FX & Settings", icon: Coins },
  { id: "catalog", label: "Catalog (CRUD)", icon: Package },
  { id: "inbox", label: "Orders & Leads", icon: Inbox },
  { id: "portfolio", label: "Portfolio Works", icon: FolderKanban },
] as const;

export function AdminDashboardClient({
  admin,
  initialSettings,
  initialProducts,
  initialOrders,
  initialInquiries,
  initialProjects,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<(typeof ADMIN_TABS)[number]["id"]>("fx");
  const [settings, setSettings] = useState<StoreSettingsDTO>(initialSettings);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<OrderAndPreorder[]>(initialOrders);
  const [inquiries, setInquiries] = useState<ServiceInquiry[]>(initialInquiries);
  const [projects, setProjects] = useState<PortfolioProject[]>(initialProjects);

  // FX Form State
  const [rateInput, setRateInput] = useState(String(initialSettings.usdToNgnRate));
  const [markupInput, setMarkupInput] = useState(String(initialSettings.fxMarkupPct));
  const [depositInput, setDepositInput] = useState(
    String(initialSettings.defaultPreorderDepositPct)
  );
  const [waPrimaryInput, setWaPrimaryInput] = useState(initialSettings.whatsappPrimary);
  const [waSecondaryInput, setWaSecondaryInput] = useState(initialSettings.whatsappSecondary);
  const [savingFx, setSavingFx] = useState(false);
  const [fxNotice, setFxNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function refreshAll() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setSettings(data.settings);
      setProducts(data.products);
      setOrders(data.orders);
      setInquiries(data.inquiries);
      setProjects(data.portfolioProjects);
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSaveFx(e: React.FormEvent) {
    e.preventDefault();
    setSavingFx(true);
    setFxNotice(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usdToNgnRate: Number(rateInput),
          fxMarkupPct: Number(markupInput),
          defaultPreorderDepositPct: Number(depositInput),
          whatsappPrimary: waPrimaryInput,
          whatsappSecondary: waSecondaryInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFxNotice({ type: "err", text: data.error || "Unable to update FX settings." });
        return;
      }
      setSettings(data.settings);
      setFxNotice({
        type: "ok",
        text: `Live FX updated to ₦${Number(data.settings.usdToNgnRate).toLocaleString("en-NG")} (+${data.settings.fxMarkupPct}% buffer). All storefront NGN prices recalculated.`,
      });
    } catch {
      setFxNotice({ type: "err", text: "Network error saving FX settings." });
    } finally {
      setSavingFx(false);
    }
  }

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  const previewRate = Number(rateInput) || settings.usdToNgnRate;
  const previewMarkup = Number(markupInput) || 0;
  const previewEffectiveRate = Number((previewRate * (1 + previewMarkup / 100)).toFixed(2));
  const openOrdersCount = orders.filter(
    (o) => o.fulfillmentStatus !== "DELIVERED" && o.fulfillmentStatus !== "CANCELLED"
  ).length;
  const newLeadsCount = inquiries.filter((i) => i.status === "NEW").length;

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      {/* Isolated Internal Operations Header */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-surface-soft/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <CircuitRootMark size={34} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-wide text-ink uppercase">
                  Yggdrasil Ops Center
                </span>
                <span className="hidden items-center gap-1 rounded-full border border-accent/35 bg-accent-tint px-2 py-0.5 font-mono text-[10px] font-semibold text-accent uppercase sm:inline-flex">
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  {admin.role}
                </span>
              </div>
              <p className="font-mono text-[11px] text-ink-subtle">{admin.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refreshAll}
              disabled={refreshing}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-hairline bg-surface-card px-3 font-mono text-xs text-ink-muted hover:text-ink disabled:opacity-50"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-hairline bg-surface-card px-3 text-xs font-medium text-ink-body hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Storefront</span>
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-danger/35 bg-danger/10 px-3 text-xs font-medium text-danger hover:bg-danger/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top KPI Telemetry Row */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-hairline bg-surface-card p-4">
            <p className="font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
              Effective FX Rate
            </p>
            <p className="mt-1.5 font-display text-2xl font-bold text-accent tabular-nums">
              ₦
              {(settings.usdToNgnRate * (1 + settings.fxMarkupPct / 100)).toLocaleString("en-NG", {
                maximumFractionDigits: 0,
              })}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
              Base ₦{settings.usdToNgnRate} · +{settings.fxMarkupPct}% buffer
            </p>
          </div>

          <div className="rounded-xl border border-hairline bg-surface-card p-4">
            <p className="font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
              Catalog SKUs
            </p>
            <p className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
              {products.length}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
              {products.filter((p) => p.type === "GADGET").length} Gadgets ·{" "}
              {products.filter((p) => p.type === "AUTOMOBILE").length} Cars
            </p>
          </div>

          <div className="rounded-xl border border-hairline bg-surface-card p-4">
            <p className="font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
              Active Orders
            </p>
            <p className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
              {openOrdersCount}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
              {orders.length} total logged
            </p>
          </div>

          <div className="rounded-xl border border-hairline bg-surface-card p-4">
            <p className="font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
              New Concierge Leads
            </p>
            <p className="mt-1.5 font-display text-2xl font-bold text-accent tabular-nums">
              {newLeadsCount}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
              {inquiries.length} across 5 verticals
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Operations Modules"
          className="mt-7 flex flex-wrap items-center gap-2 border-b border-hairline pb-4"
        >
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors",
                  active ? "text-on-accent" : "border border-hairline bg-surface-card text-ink-muted hover:text-ink"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="ygg-admin-tab-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-accent"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Module Panel */}
        <div className="mt-6">
          {activeTab === "fx" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveFx}
                className="space-y-5 rounded-xl border border-hairline bg-surface-card p-6 lg:col-span-7"
              >
                <div>
                  <p className="font-mono text-xs tracking-wider text-accent uppercase">
                    Global Currency &amp; Pricing Engine
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-ink">
                    USD → NGN Exchange Rate Control
                  </h2>
                  <p className="mt-1 text-xs text-ink-muted">
                    Adjusting this rate immediately recalculates Naira pricing across all
                    USD-pegged gadgets and automobile sourcing estimates while preserving any
                    per-SKU manual NGN overrides.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="fx-rate" className="mb-1 block text-xs text-ink-muted">
                      USD_TO_NGN Rate (₦)
                    </label>
                    <input
                      id="fx-rate"
                      type="number"
                      step="0.01"
                      required
                      value={rateInput}
                      onChange={(e) => setRateInput(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-canvas px-3 font-mono text-base font-bold text-accent focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="fx-markup" className="mb-1 block text-xs text-ink-muted">
                      FX Markup Buffer (%)
                    </label>
                    <input
                      id="fx-markup"
                      type="number"
                      step="0.1"
                      min={0}
                      max={50}
                      required
                      value={markupInput}
                      onChange={(e) => setMarkupInput(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-canvas px-3 font-mono text-base font-semibold text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="fx-deposit" className="mb-1 block text-xs text-ink-muted">
                      Pre-Order Deposit (%)
                    </label>
                    <input
                      id="fx-deposit"
                      type="number"
                      min={10}
                      max={100}
                      required
                      value={depositInput}
                      onChange={(e) => setDepositInput(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-canvas px-3 font-mono text-base font-semibold text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="wa-1" className="mb-1 block text-xs text-ink-muted">
                      Primary WhatsApp (E.164 digits)
                    </label>
                    <input
                      id="wa-1"
                      type="text"
                      required
                      value={waPrimaryInput}
                      onChange={(e) => setWaPrimaryInput(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-canvas px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="wa-2" className="mb-1 block text-xs text-ink-muted">
                      Secondary WhatsApp (E.164 digits)
                    </label>
                    <input
                      id="wa-2"
                      type="text"
                      required
                      value={waSecondaryInput}
                      onChange={(e) => setWaSecondaryInput(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-canvas px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                {fxNotice && (
                  <div
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs",
                      fxNotice.type === "ok"
                        ? "border-success/40 bg-success/10 text-success"
                        : "border-danger/40 bg-danger/10 text-danger"
                    )}
                  >
                    {fxNotice.type === "ok" && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{fxNotice.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingFx}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-bright disabled:opacity-50"
                >
                  {savingFx ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Apply Live FX &amp; Settings</span>
                </button>
              </form>

              {/* Live Impact Simulator */}
              <div className="rounded-xl border border-hairline bg-surface-soft p-6 lg:col-span-5">
                <p className="font-mono text-xs tracking-wider text-ink-subtle uppercase">
                  Real-Time Repricing Preview
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-ink">
                  Effective Rate: ₦{previewEffectiveRate.toLocaleString("en-NG")} / $1
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  Sample catalog prices under your pending rate &amp; markup buffer:
                </p>

                <ul className="mt-5 divide-y divide-hairline font-mono text-xs">
                  {products.slice(0, 6).map((p) => {
                    const sim = computeProductPrice({
                      priceUsd: Number(p.priceUsd),
                      priceNgnOverride: p.priceNgnOverride ? Number(p.priceNgnOverride) : null,
                      usdToNgnRate: previewRate,
                      fxMarkupPct: previewMarkup,
                    });
                    return (
                      <li key={p.id} className="flex items-center justify-between gap-2 py-2.5">
                        <span className="truncate text-ink-body">{p.title}</span>
                        <span className="shrink-0 font-semibold text-accent tabular-nums">
                          {formatNgn(sim.ngn)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}

          {activeTab === "catalog" && (
            <CatalogManagerTab
              products={products}
              usdToNgnRate={settings.usdToNgnRate}
              fxMarkupPct={settings.fxMarkupPct}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === "inbox" && (
            <InboxManagerTab orders={orders} inquiries={inquiries} onRefresh={refreshAll} />
          )}

          {activeTab === "portfolio" && (
            <PortfolioManagerTab projects={projects} onRefresh={refreshAll} />
          )}
        </div>
      </div>
    </div>
  );
}
