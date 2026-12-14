"use client";

import { useEffect, useState } from "react";
import { Car, CheckCircle2, Loader2, MessageSquare, ShieldAlert, ShieldCheck } from "lucide-react";
import { SpringDrawer } from "@/components/motion/MotionPrimitives";
import type { CatalogProductDTO } from "@/lib/catalog-data";
import { formatNgn, formatUsd } from "@/lib/pricing";

const INSPECTION_TIERS = [
  {
    value: "Standard VIN + Carfax & Auction Sheet",
    detail: "Complete accident/title history, odometer check, and live auction condition report.",
  },
  {
    value: "Physical Pre-Shipment Mechanical Inspection",
    detail: "On-site 120-point diagnostic scan, paint-depth check, and walkaround video prior to shipping.",
  },
  {
    value: "Executive Turnkey + Clearing & Comprehensive Insurance",
    detail: "End-to-end sourcing, Tin Can/Lagos clearing, customs duty settlement, and enclosed transport to Abuja.",
  },
] as const;

const DELIVERY_STATES = [
  "FCT Abuja",
  "Lagos",
  "Rivers (Port Harcourt)",
  "Kano",
  "Enugu",
  "Oyo (Ibadan)",
  "Delta",
  "Kaduna",
  "Anambra",
  "Edo",
  "Other State",
];

interface AutoConciergeDrawerProps {
  open: boolean;
  onClose: () => void;
  vehicle: CatalogProductDTO | null;
  currency: "NGN" | "USD";
}

export function AutoConciergeDrawer({
  open,
  onClose,
  vehicle,
  currency,
}: AutoConciergeDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [customModel, setCustomModel] = useState("");
  const [targetBudget, setTargetBudget] = useState("");
  const [deliveryState, setDeliveryState] = useState("FCT Abuja");
  const [inspectionTier, setInspectionTier] = useState<string>(INSPECTION_TIERS[1].value);
  const [preferredColor, setPreferredColor] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{ reference: string; whatsappUrl: string } | null>(null);

  useEffect(() => {
    if (open) {
      setResult(null);
      setErrorMsg(null);
      if (vehicle) {
        setTargetBudget(
          currency === "USD" ? formatUsd(vehicle.computedUsd) : formatNgn(vehicle.computedNgn)
        );
      } else {
        setTargetBudget("");
      }
    }
  }, [open, vehicle, currency]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!customerName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg("Please fill in your name, email, and WhatsApp/phone number.");
      return;
    }

    const vehicleTitle = vehicle ? vehicle.title : customModel.trim() || "Custom Vehicle Sourcing";

    setSubmitting(true);
    try {
      const isUuid =
        vehicle?.id &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(vehicle.id);

      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: "AUTO_CONCIERGE",
          customerName,
          email,
          phone,
          productId: isUuid ? vehicle?.id : null,
          payloadJson: {
            sku: vehicle?.sku || "CUSTOM-AUTO",
            vehicleTitle,
            condition: vehicle?.condition || "Tokunbo / Brand New",
            indicativeNgn: vehicle?.computedNgn || null,
            indicativeUsd: vehicle?.computedUsd || null,
            targetBudget: targetBudget || "To be discussed",
            deliveryState,
            inspectionTier,
            preferredColor: preferredColor || "Open to clean options",
            notes,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit sourcing request.");
        return;
      }

      setResult({ reference: data.reference, whatsappUrl: data.whatsappUrl });
    } catch {
      setErrorMsg("Network error submitting concierge brief. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SpringDrawer
      open={open}
      onClose={onClose}
      title="Vehicle Pre-Order Concierge"
      subtitle="Strictly Pre-Order Sourcing · Verified VIN · Written Sourcing Contract"
      widthClass="max-w-xl"
    >
      {result ? (
        <div className="space-y-6 py-2">
          <div className="rounded-xl border border-success/40 bg-success/10 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success" aria-hidden="true" />
              <div>
                <p className="font-mono text-xs tracking-wider text-success uppercase">
                  Sourcing Brief Registered
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-ink">
                  {result.reference}
                </h3>
                <p className="mt-2 text-sm text-ink-body">
                  Our Abuja vehicle procurement desk has received your brief and will prepare live
                  auction/dealership listings, VIN history reports, and clearing estimates.
                </p>
              </div>
            </div>
          </div>

          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-bright"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Schedule Deposit &amp; Contract on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-hairline bg-surface-card text-sm font-medium text-ink-body hover:text-ink"
          >
            Return to Showroom
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Mandatory Pre-Order Policy Banner */}
          <div className="rounded-xl border border-warning/35 bg-warning/10 p-3.5">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-ink-body">
                <strong className="font-semibold text-warning">PRE-ORDER ONLY POLICY:</strong>{" "}
                Yggdrasil Technologies sources every vehicle directly against a signed sourcing
                contract and VIN inspection dossier—never blind instant cart checkout.
              </p>
            </div>
          </div>

          {vehicle ? (
            <div className="rounded-xl border border-hairline bg-surface-card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-ink-subtle uppercase">
                  {vehicle.sku} · {vehicle.category}
                </span>
                <span className="rounded-full border border-accent/40 bg-accent-tint px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent uppercase">
                  PRE-ORDER ONLY
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-lg font-bold text-ink">{vehicle.title}</h3>
              <p className="mt-1 text-xs text-ink-muted">{vehicle.specsJson.summary}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-hairline pt-3 font-mono text-xs">
                <div>
                  <span className="text-ink-subtle">Est. Landed Price: </span>
                  <span className="font-bold text-accent tabular-nums">
                    {currency === "USD"
                      ? formatUsd(vehicle.computedUsd)
                      : formatNgn(vehicle.computedNgn)}
                  </span>
                </div>
                <div>
                  <span className="text-ink-subtle">Clearing: </span>
                  <span className="text-ink">{vehicle.specsJson.portClearingEst || "35–45 Days"}</span>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="auto-custom-model" className="mb-1 block text-xs text-ink-muted">
                Requested Make, Model &amp; Year *
              </label>
              <input
                id="auto-custom-model"
                type="text"
                required
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
                placeholder="e.g., 2022 Toyota Land Cruiser Prado TX-L or Lexus LX 570"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          )}

          {/* Client Coordinates */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="auto-name" className="mb-1 block text-xs text-ink-muted">
                Full Name *
              </label>
              <input
                id="auto-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Amina Bello"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="auto-phone" className="mb-1 block text-xs text-ink-muted">
                WhatsApp / Phone *
              </label>
              <input
                id="auto-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 809 000 0000"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="auto-email" className="mb-1 block text-xs text-ink-muted">
                Email Address *
              </label>
              <input
                id="auto-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@organization.ng"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="auto-budget" className="mb-1 block text-xs text-ink-muted">
                Target Budget (₦ or $) *
              </label>
              <input
                id="auto-budget"
                type="text"
                required
                value={targetBudget}
                onChange={(e) => setTargetBudget(e.target.value)}
                placeholder="₦28,000,000 – ₦32,000,000"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="auto-state" className="mb-1 block text-xs text-ink-muted">
                Preferred Delivery State *
              </label>
              <select
                id="auto-state"
                value={deliveryState}
                onChange={(e) => setDeliveryState(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {DELIVERY_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="auto-color" className="mb-1 block text-xs text-ink-muted">
                Exterior / Interior Preference
              </label>
              <input
                id="auto-color"
                type="text"
                value={preferredColor}
                onChange={(e) => setPreferredColor(e.target.value)}
                placeholder="Obsidian Black / Tan Leather"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {/* VIN & Inspection Tier */}
          <fieldset className="space-y-2">
            <legend className="font-mono text-xs font-semibold tracking-wider text-ink-muted uppercase">
              VIN Verification &amp; Inspection Tier
            </legend>
            {INSPECTION_TIERS.map((tier) => (
              <label
                key={tier.value}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-hairline bg-surface-card p-3 transition-colors hover:border-hairline-strong"
              >
                <input
                  type="radio"
                  name="inspectionTier"
                  value={tier.value}
                  checked={inspectionTier === tier.value}
                  onChange={() => setInspectionTier(tier.value)}
                  className="mt-1 accent-[#FACC15]"
                />
                <div>
                  <p className="text-xs font-semibold text-ink">{tier.value}</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">{tier.detail}</p>
                </div>
              </label>
            ))}
          </fieldset>

          <div>
            <label htmlFor="auto-notes" className="mb-1 block text-xs text-ink-muted">
              Trim Notes or Fleet Requirements (Optional)
            </label>
            <textarea
              id="auto-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sunroof required, low mileage under 60k, corporate invoice needed..."
              className="w-full rounded-lg border border-hairline bg-surface-card px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent transition-all hover:bg-accent-bright active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Car className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Submit Pre-Order Sourcing Brief</span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-subtle">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Zero instant cart charges · Written sourcing contract issued first</span>
          </p>
        </form>
      )}
    </SpringDrawer>
  );
}
