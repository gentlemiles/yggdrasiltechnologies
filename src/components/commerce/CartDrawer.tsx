"use client";

import { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { SpringDrawer } from "@/components/motion/MotionPrimitives";
import { useCart } from "@/components/commerce/CartProvider";
import { formatNgn, formatUsd } from "@/lib/pricing";
import { cn } from "@/lib/cn";

const DELIVERY_OPTIONS = [
  {
    value: "ABUJA_HUB_PICKUP",
    label: "Gwarinpa, Abuja Hub Pickup",
    sub: "Inspect & collect directly at our Abuja operations desk (₦0 fee)",
  },
  {
    value: "ABUJA_EXPRESS_DISPATCH",
    label: "Abuja Same-Day Dispatch",
    sub: "Insured courier across Wuse, Maitama, Garki, Gwarinpa & environs",
  },
  {
    value: "NATIONWIDE_LOGISTICS",
    label: "Nationwide Insured Logistics",
    sub: "Tracked air/waybill delivery to Lagos, PH, Kano, Enugu & all 36 states",
  },
] as const;

const NIGERIA_STATES = [
  "FCT Abuja",
  "Lagos",
  "Rivers",
  "Oyo",
  "Kano",
  "Enugu",
  "Kaduna",
  "Ogun",
  "Delta",
  "Anambra",
  "Edo",
  "Akwa Ibom",
  "Cross River",
  "Plateau",
  "Kwara",
  "Osun",
  "Ondo",
  "Imo",
  "Abia",
  "Other Nigerian State",
];

interface OrderReceipt {
  reference: string;
  totalAmountNgn: number;
  depositAmountNgn: number;
  balanceAmountNgn: number;
  whatsappUrl: string;
  paystack?: {
    mode: "LIVE" | "STUB";
    authorizationUrl: string | null;
    message: string;
  } | null;
}

export function CartDrawer({ currency }: { currency: "NGN" | "USD" }) {
  const {
    items,
    totalCount,
    totalNgn,
    totalUsd,
    payableTodayNgn,
    balanceOnArrivalNgn,
    hasPreOrder,
    cartOpen,
    setCartOpen,
    updateQty,
    removeItem,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<
    "ABUJA_HUB_PICKUP" | "ABUJA_EXPRESS_DISPATCH" | "NATIONWIDE_LOGISTICS"
  >("ABUJA_HUB_PICKUP");
  const [deliveryState, setDeliveryState] = useState("FCT Abuja");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState<"PAYSTACK" | "WHATSAPP_CONCIERGE" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  async function handleCheckout(provider: "PAYSTACK" | "WHATSAPP_CONCIERGE") {
    setErrorMsg(null);
    if (!customerName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg("Please enter your full name, phone/WhatsApp number, and email address.");
      return;
    }
    if (deliveryMethod !== "ABUJA_HUB_PICKUP" && !deliveryAddress.trim()) {
      setErrorMsg("Please enter a delivery street address for courier dispatch.");
      return;
    }

    setSubmitting(provider);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          deliveryMethod,
          deliveryState,
          deliveryAddress: deliveryAddress || undefined,
          paymentProvider: provider,
          notes: notes || undefined,
          items: items.map((i) => ({
            productId: i.productId,
            sku: i.sku,
            quantity: i.quantity,
            selectedVariant: i.selectedVariant,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit order. Please review your details.");
        return;
      }

      setReceipt(data as OrderReceipt);
      clearCart();

      if (provider === "PAYSTACK" && data.paystack?.authorizationUrl) {
        window.open(data.paystack.authorizationUrl, "_blank", "noopener,noreferrer");
      } else if (provider === "WHATSAPP_CONCIERGE" && data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setErrorMsg("Network error while submitting order. Please try again.");
    } finally {
      setSubmitting(null);
    }
  }

  function handleClose() {
    setCartOpen(false);
    if (receipt) {
      setReceipt(null);
      setErrorMsg(null);
    }
  }

  return (
    <SpringDrawer
      open={cartOpen}
      onClose={handleClose}
      title={receipt ? "Order Logged" : `Gadgets Cart (${totalCount})`}
      subtitle={
        receipt
          ? `Reference ${receipt.reference}`
          : "Paystack checkout & instant WhatsApp concierge fallback"
      }
      widthClass="max-w-xl"
    >
      {receipt ? (
        <div className="space-y-6 py-2">
          <div className="rounded-xl border border-success/40 bg-success/10 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success" aria-hidden="true" />
              <div>
                <p className="font-mono text-xs tracking-wider text-success uppercase">
                  Order Reference Confirmed
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-ink">
                  {receipt.reference}
                </h3>
                <p className="mt-2 text-sm text-ink-body">
                  {receipt.paystack?.message ||
                    "Your order has been logged with our Gwarinpa, Abuja desk."}
                </p>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-xl border border-hairline bg-surface-card p-4 font-mono text-xs">
            <div>
              <dt className="text-ink-subtle uppercase">Payable Today</dt>
              <dd className="mt-1 text-base font-bold text-accent tabular-nums">
                {formatNgn(receipt.depositAmountNgn)}
              </dd>
            </div>
            <div>
              <dt className="text-ink-subtle uppercase">Balance on Arrival</dt>
              <dd className="mt-1 text-base font-bold text-ink tabular-nums">
                {formatNgn(receipt.balanceAmountNgn)}
              </dd>
            </div>
            <div className="col-span-2 border-t border-hairline pt-3">
              <dt className="text-ink-subtle uppercase">Order Total</dt>
              <dd className="mt-1 text-lg font-bold text-ink tabular-nums">
                {formatNgn(receipt.totalAmountNgn)}
              </dd>
            </div>
          </dl>

          <div className="space-y-3">
            {receipt.paystack?.authorizationUrl && (
              <a
                href={receipt.paystack.authorizationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-bright"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>Complete Paystack Payment</span>
              </a>
            )}
            <a
              href={receipt.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-accent/50 bg-accent-tint px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-on-accent"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Open WhatsApp Order Confirmation</span>
            </a>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-hairline bg-surface-card text-ink-muted">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-display text-lg font-semibold text-ink">Your cart is empty</h3>
          <p className="mt-1.5 max-w-xs text-sm text-ink-muted">
            Add in-stock or pre-order phones, laptops, power stations, or consoles to begin
            checkout.
          </p>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-bright"
          >
            Browse Gadgets Store
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Line Items */}
          <ul className="space-y-3">
            {items.map((item) => {
              const variantParts = [
                item.selectedVariant?.storage,
                item.selectedVariant?.ram,
                item.selectedVariant?.color,
              ].filter(Boolean);

              return (
                <li
                  key={item.key}
                  className="rounded-xl border border-hairline bg-surface-card p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] text-ink-subtle uppercase">
                          {item.sku}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-mono text-[10px] font-medium uppercase",
                            item.availability === "PRE_ORDER"
                              ? "border border-warning/35 bg-warning/15 text-warning"
                              : "border border-success/35 bg-success/15 text-success"
                          )}
                        >
                          {item.availability === "PRE_ORDER"
                            ? `Pre-Order · ${item.depositPct}% Deposit`
                            : "In Stock"}
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-semibold text-ink">{item.title}</h4>
                      {variantParts.length > 0 && (
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                          {variantParts.join(" · ")}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.title}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline text-ink-subtle transition-colors hover:border-danger/40 hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-hairline pt-3">
                    <div className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-canvas p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, -1)}
                        aria-label={`Decrease quantity of ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-elevated hover:text-ink"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-[28px] text-center font-mono text-xs font-semibold text-ink tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, 1)}
                        aria-label={`Increase quantity of ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-elevated hover:text-ink"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="text-right font-mono tabular-nums">
                      <p className="text-sm font-bold text-ink">
                        {currency === "USD"
                          ? formatUsd(item.unitPriceUsd * item.quantity)
                          : formatNgn(item.unitPriceNgn * item.quantity)}
                      </p>
                      {currency === "USD" && (
                        <p className="text-[11px] text-ink-subtle">
                          {formatNgn(item.unitPriceNgn * item.quantity)}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Pre-Order Deposit Breakdown */}
          <div className="rounded-xl border border-accent/30 bg-surface-card p-4">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>Order Total ({currency})</span>
              <span className="font-mono font-semibold text-ink tabular-nums">
                {currency === "USD" ? `${formatUsd(totalUsd)} (${formatNgn(totalNgn)})` : formatNgn(totalNgn)}
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-hairline pt-2.5">
              <div>
                <p className="text-sm font-semibold text-ink">Payable Today</p>
                <p className="text-[11px] text-ink-muted">
                  {hasPreOrder
                    ? "100% on In-Stock + commitment deposit on Pre-Order units"
                    : "Full payment for immediate Abuja dispatch / pickup"}
                </p>
              </div>
              <span className="font-display text-xl font-bold text-accent tabular-nums">
                {formatNgn(payableTodayNgn)}
              </span>
            </div>
            {balanceOnArrivalNgn > 0 && (
              <div className="mt-2 flex items-center justify-between font-mono text-xs text-ink-muted">
                <span>Balance Due on Abuja Arrival</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatNgn(balanceOnArrivalNgn)}
                </span>
              </div>
            )}
          </div>

          {/* Delivery Method Selector */}
          <fieldset className="space-y-2.5">
            <legend className="font-mono text-xs font-semibold tracking-wider text-ink-muted uppercase">
              Fulfillment &amp; Delivery
            </legend>
            {DELIVERY_OPTIONS.map((opt) => {
              const selected = deliveryMethod === opt.value;
              return (
                <label
                  key={opt.value}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                    selected
                      ? "border-accent bg-accent-tint/50"
                      : "border-hairline bg-surface-card hover:border-hairline-strong"
                  )}
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value={opt.value}
                    checked={selected}
                    onChange={() => setDeliveryMethod(opt.value)}
                    className="mt-1 accent-[#FACC15]"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                      {opt.value === "ABUJA_HUB_PICKUP" ? (
                        <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      ) : (
                        <Truck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      )}
                      {opt.label}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">{opt.sub}</p>
                  </div>
                </label>
              );
            })}
          </fieldset>

          {/* Customer Checkout Coordinates */}
          <div className="space-y-3">
            <p className="font-mono text-xs font-semibold tracking-wider text-ink-muted uppercase">
              Buyer Coordinates
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="cart-name" className="mb-1 block text-xs text-ink-muted">
                  Full Name *
                </label>
                <input
                  id="cart-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Chinedu Okafor"
                  className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cart-phone" className="mb-1 block text-xs text-ink-muted">
                  Phone / WhatsApp *
                </label>
                <input
                  id="cart-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 803 000 0000"
                  className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="cart-email" className="mb-1 block text-xs text-ink-muted">
                  Email Address *
                </label>
                <input
                  id="cart-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="buyer@company.ng"
                  className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cart-state" className="mb-1 block text-xs text-ink-muted">
                  Delivery State
                </label>
                <select
                  id="cart-state"
                  value={deliveryState}
                  onChange={(e) => setDeliveryState(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  {NIGERIA_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {deliveryMethod !== "ABUJA_HUB_PICKUP" && (
              <div>
                <label htmlFor="cart-address" className="mb-1 block text-xs text-ink-muted">
                  Street / Estate Delivery Address *
                </label>
                <input
                  id="cart-address"
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="3rd Avenue, Gwarinpa, Abuja"
                  className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="cart-notes" className="mb-1 block text-xs text-ink-muted">
                Order Notes (Optional)
              </label>
              <textarea
                id="cart-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred color backup, invoice company name, or pickup time..."
                className="w-full rounded-lg border border-hairline bg-surface-card px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
            >
              {errorMsg}
            </div>
          )}

          {/* Checkout Buttons */}
          <div className="space-y-2.5 border-t border-hairline pt-4">
            <button
              type="button"
              disabled={submitting !== null}
              onClick={() => handleCheckout("PAYSTACK")}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent transition-all hover:bg-accent-bright active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting === "PAYSTACK" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CreditCard className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Pay {formatNgn(payableTodayNgn)} via Paystack</span>
            </button>

            <button
              type="button"
              disabled={submitting !== null}
              onClick={() => handleCheckout("WHATSAPP_CONCIERGE")}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-hairline bg-surface-card px-4 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting === "WHATSAPP_CONCIERGE" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <MessageSquare className="h-4 w-4 text-accent" aria-hidden="true" />
              )}
              <span>Instant WhatsApp Order Confirmation</span>
            </button>

            <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-ink-subtle">
              <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Yggdrasil Verified Serial &amp; Hardware Warranty · RC 9111368</span>
            </p>
          </div>
        </div>
      )}
    </SpringDrawer>
  );
}
