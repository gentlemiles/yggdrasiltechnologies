"use client";

import { useState } from "react";
import { Building2, CheckCircle2, Loader2, MessageSquare, Send, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";

const INQUIRY_ROLES = [
  "Server Colocation Reservation",
  "Strategic Investor / Capital Partner",
  "Enterprise Anchor Tenant",
  "Carrier / ISP Peering Partner",
  "Sovereign Cloud Early Access",
] as const;

const CAPACITY_TIERS = [
  "Edge Footprint (1U – 4U)",
  "Quarter / Half Rack (10U – 21U)",
  "Full 42U Cabinet(s)",
  "Dedicated Sovereign Cloud Cluster",
  "Strategic Investment / Infrastructure Mandate",
] as const;

export function DatacenterWaitlistForm() {
  const [inquiryType, setInquiryType] = useState<string>(INQUIRY_ROLES[0]);
  const [capacityTier, setCapacityTier] = useState<string>(CAPACITY_TIERS[1]);
  const [customerName, setCustomerName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ reference: string; whatsappUrl: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!customerName.trim() || !organization.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg("Please enter your name, organization, work email, and phone/WhatsApp.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: "DATACENTER_WAITLIST",
          customerName,
          organization,
          email,
          phone,
          payloadJson: {
            inquiryType,
            capacityTier,
            roleTitle: roleTitle.trim() || "Executive Stakeholder",
            notes: notes.trim() || "Requesting sovereign infrastructure briefing deck.",
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to register institutional waitlist inquiry.");
        return;
      }

      setReceipt({ reference: data.reference, whatsappUrl: data.whatsappUrl });
    } catch {
      setErrorMsg("Network error submitting institutional brief. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="rounded-2xl border border-accent/40 bg-canvas p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs tracking-wider text-accent uppercase">
              Institutional Inquiry Logged
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-ink">{receipt.reference}</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-body">
              Thank you, <strong className="text-ink">{customerName}</strong> ({organization}). Your{" "}
              <strong className="text-ink">{inquiryType}</strong> registration is recorded directly
              in the Yggdrasil Infrastructure desk for founder briefing and technical NDA review.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={receipt.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-bright"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Schedule Direct Founder Briefing on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setNotes("");
            }}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline bg-surface-card px-4 text-sm text-ink-body hover:text-ink"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-hairline bg-canvas p-6 sm:p-8"
    >
      <div>
        <p className="font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase">
          01 // Partnership &amp; Allocation Track
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {INQUIRY_ROLES.map((role) => {
            const active = inquiryType === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setInquiryType(role)}
                className={cn(
                  "min-h-[38px] rounded-full border px-3.5 text-xs font-medium transition-colors",
                  active
                    ? "border-accent bg-accent font-semibold text-on-accent"
                    : "border-hairline bg-surface-soft text-ink-muted hover:border-hairline-strong hover:text-ink"
                )}
              >
                {role}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="dc-capacity" className="mb-1.5 block font-mono text-xs text-ink-muted uppercase">
          02 // Target Footprint or Mandate
        </label>
        <select
          id="dc-capacity"
          value={capacityTier}
          onChange={(e) => setCapacityTier(e.target.value)}
          className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-soft px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
        >
          {CAPACITY_TIERS.map((tier) => (
            <option key={tier} value={tier}>
              {tier}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="dc-name" className="mb-1 block text-xs text-ink-muted">
            Full Name *
          </label>
          <input
            id="dc-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Engr. Yusuf Danjuma"
            className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-soft px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="dc-title" className="mb-1 block text-xs text-ink-muted">
            Executive Role / Title
          </label>
          <input
            id="dc-title"
            type="text"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            placeholder="CTO / Head of Infrastructure / Principal"
            className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-soft px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="dc-org" className="mb-1 block text-xs text-ink-muted">
            Organization / Fund *
          </label>
          <div className="relative">
            <Building2
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              id="dc-org"
              type="text"
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Enterprise / Bank / VC"
              className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-soft pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label htmlFor="dc-email" className="mb-1 block text-xs text-ink-muted">
            Work Email *
          </label>
          <input
            id="dc-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="infra@institution.ng"
            className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-soft px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="dc-phone" className="mb-1 block text-xs text-ink-muted">
            Phone / WhatsApp *
          </label>
          <input
            id="dc-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 809 000 0000"
            className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-soft px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="dc-notes" className="mb-1 block text-xs text-ink-muted">
          Power, Rack Density, Peering, or Investment Notes
        </label>
        <textarea
          id="dc-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Specify expected kW load, compliance requirements (NDPR/CBN), peering ASN, or capital participation timeline..."
          className="w-full rounded-lg border border-hairline bg-surface-soft px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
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
        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-all hover:bg-accent-bright active:scale-[0.99] disabled:opacity-50"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="h-4 w-4" aria-hidden="true" />
        )}
        <span>Register Institutional Interest</span>
      </button>

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-subtle">
        <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        <span>Strictly confidential · NDA-ready architecture memorandum available on request</span>
      </p>
    </form>
  );
}
