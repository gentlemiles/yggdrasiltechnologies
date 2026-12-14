"use client";

import { useMemo, useState } from "react";
import { MessageSquare, Package, Inbox } from "lucide-react";
import type { OrderAndPreorder, ServiceInquiry } from "@/db/schema";
import { formatNgn } from "@/lib/pricing";
import { cn } from "@/lib/cn";

const FULFILLMENT_STATUSES = [
  "PENDING_DEPOSIT",
  "DEPOSIT_CONFIRMED",
  "IN_TRANSIT",
  "READY_IN_ABUJA",
  "DELIVERED",
  "CANCELLED",
] as const;

const PAYMENT_STATUSES = [
  "PENDING_DEPOSIT",
  "DEPOSIT_CONFIRMED",
  "PAID_IN_FULL",
  "FAILED",
  "REFUNDED",
] as const;

const INQUIRY_STATUSES = ["NEW", "IN_REVIEW", "QUOTED", "SCHEDULED", "WON", "ARCHIVED"] as const;

const VERTICAL_FILTERS = [
  "ORDERS",
  "ALL_INQUIRIES",
  "AUTO_CONCIERGE",
  "IT_SOLUTIONS",
  "DRONE_BOOKING",
  "PORTFOLIO_QUOTE",
  "DATACENTER_WAITLIST",
] as const;

function sanitizePhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  return digits || "2347071702277";
}

interface InboxManagerTabProps {
  orders: OrderAndPreorder[];
  inquiries: ServiceInquiry[];
  onRefresh: () => Promise<void>;
}

export function InboxManagerTab({ orders, inquiries, onRefresh }: InboxManagerTabProps) {
  const [view, setView] = useState<(typeof VERTICAL_FILTERS)[number]>("ORDERS");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredInquiries = useMemo(() => {
    if (view === "ORDERS") return [];
    if (view === "ALL_INQUIRIES") return inquiries;
    return inquiries.filter((i) => i.vertical === view);
  }, [inquiries, view]);

  async function patchOrder(
    id: string,
    patch: { fulfillmentStatus?: string; paymentStatus?: string }
  ) {
    setUpdatingId(id);
    try {
      await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      await onRefresh();
    } finally {
      setUpdatingId(null);
    }
  }

  async function patchInquiry(id: string, status: string) {
    setUpdatingId(id);
    try {
      await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await onRefresh();
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {VERTICAL_FILTERS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setView(tab)}
            className={cn(
              "min-h-[38px] rounded-lg border px-3 font-mono text-xs uppercase transition-colors",
              view === tab
                ? "border-accent bg-accent font-semibold text-on-accent"
                : "border-hairline bg-surface-card text-ink-muted hover:text-ink"
            )}
          >
            {tab === "ORDERS"
              ? `Gadget Orders (${orders.length})`
              : tab === "ALL_INQUIRIES"
                ? `All Leads (${inquiries.length})`
                : `${tab.replaceAll("_", " ")} (${inquiries.filter((i) => i.vertical === tab).length})`}
          </button>
        ))}
      </div>

      {view === "ORDERS" ? (
        orders.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface-card py-14 text-center">
            <Package className="mx-auto h-7 w-7 text-ink-subtle" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-ink">No gadget orders logged yet</p>
            <p className="mt-1 text-xs text-ink-muted">
              Paystack and WhatsApp checkout submissions from the storefront appear here in real
              time.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const waReply = `https://wa.me/${sanitizePhone(order.phone)}?text=${encodeURIComponent(
                `Hello ${order.customerName}, update from Yggdrasil Technologies regarding your order ${order.reference} (Status: ${order.fulfillmentStatus.replaceAll("_", " ")}).`
              )}`;

              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-hairline bg-surface-card p-4 sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-accent">
                          {order.reference}
                        </span>
                        <span className="rounded bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted uppercase">
                          {order.orderType.replaceAll("_", " ")}
                        </span>
                        <span className="font-mono text-[10px] text-ink-subtle">
                          FX ₦{Number(order.fxRateSnapshot).toLocaleString("en-NG")}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-ink">
                        {order.customerName} ·{" "}
                        <span className="font-mono text-xs text-ink-body">{order.phone}</span> ·{" "}
                        <span className="text-xs text-ink-muted">{order.email}</span>
                      </p>
                      <p className="text-xs text-ink-muted">
                        {order.deliveryMethod.replaceAll("_", " ")} — {order.deliveryState}
                        {order.deliveryAddress ? ` (${order.deliveryAddress})` : ""}
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-ink-body">
                        {order.itemsJson.map((item, idx) => (
                          <li key={idx} className="font-mono text-[11px]">
                            {item.quantity}x {item.title} ({item.sku}) — {formatNgn(item.lineTotalNgn)}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col gap-2.5 lg:min-w-[270px] lg:items-end">
                      <div className="text-left font-mono text-xs lg:text-right">
                        <p className="text-ink-subtle">
                          Deposit:{" "}
                          <strong className="text-accent">
                            {formatNgn(Number(order.depositAmountNgn))}
                          </strong>{" "}
                          / Total:{" "}
                          <strong className="text-ink">
                            {formatNgn(Number(order.totalAmountNgn))}
                          </strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <select
                          aria-label={`Payment status for ${order.reference}`}
                          disabled={updatingId === order.id}
                          value={order.paymentStatus}
                          onChange={(e) => patchOrder(order.id, { paymentStatus: e.target.value })}
                          className="min-h-[36px] rounded-lg border border-hairline bg-canvas px-2.5 font-mono text-[11px] text-ink focus:border-accent focus:outline-none"
                        >
                          {PAYMENT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              Pay: {s.replaceAll("_", " ")}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label={`Fulfillment status for ${order.reference}`}
                          disabled={updatingId === order.id}
                          value={order.fulfillmentStatus}
                          onChange={(e) =>
                            patchOrder(order.id, { fulfillmentStatus: e.target.value })
                          }
                          className="min-h-[36px] rounded-lg border border-hairline bg-canvas px-2.5 font-mono text-[11px] text-ink focus:border-accent focus:outline-none"
                        >
                          {FULFILLMENT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replaceAll("_", " ")}
                            </option>
                          ))}
                        </select>
                      </div>

                      <a
                        href={waReply}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-tint px-3 font-mono text-[11px] font-semibold text-accent hover:bg-accent hover:text-on-accent"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reply on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredInquiries.length === 0 ? (
        <div className="rounded-xl border border-hairline bg-surface-card py-14 text-center">
          <Inbox className="mx-auto h-7 w-7 text-ink-subtle" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-ink">No inquiries in this queue yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            Automobile concierge requests, IT scope briefs, drone bookings, and datacenter leads
            land here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredInquiries.map((inq) => {
            const waReply = `https://wa.me/${sanitizePhone(inq.phone)}?text=${encodeURIComponent(
              `Hello ${inq.customerName}, thank you for contacting Yggdrasil Technologies regarding ${inq.reference} (${inq.vertical.replaceAll("_", " ")}).`
            )}`;

            return (
              <div
                key={inq.id}
                className="rounded-xl border border-hairline bg-surface-card p-4 sm:p-5"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-accent">
                        {inq.reference}
                      </span>
                      <span className="rounded-full border border-hairline bg-canvas px-2.5 py-0.5 font-mono text-[10px] text-ink-body uppercase">
                        {inq.vertical.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-ink">
                      {inq.customerName}
                      {inq.organization ? ` (${inq.organization})` : ""} ·{" "}
                      <span className="font-mono text-xs text-ink-body">{inq.phone}</span> ·{" "}
                      <span className="text-xs text-ink-muted">{inq.email}</span>
                    </p>
                    <pre className="mt-2 max-h-40 overflow-auto rounded-lg border border-hairline bg-canvas p-3 font-mono text-[11px] text-ink-muted">
                      {JSON.stringify(inq.payloadJson, null, 2)}
                    </pre>
                  </div>

                  <div className="flex flex-col gap-2 lg:items-end">
                    <select
                      aria-label={`Status for ${inq.reference}`}
                      disabled={updatingId === inq.id}
                      value={inq.status}
                      onChange={(e) => patchInquiry(inq.id, e.target.value)}
                      className="min-h-[38px] rounded-lg border border-hairline bg-canvas px-3 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                    >
                      {INQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>

                    <a
                      href={waReply}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-tint px-3 font-mono text-[11px] font-semibold text-accent hover:bg-accent hover:text-on-accent"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp Reply</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
