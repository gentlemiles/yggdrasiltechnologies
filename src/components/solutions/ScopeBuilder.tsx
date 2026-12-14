"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Code2,
  Layers,
  Loader2,
  MessageSquare,
  Send,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";

const SERVICE_TRACKS = [
  {
    id: "Full-Stack Web Platform",
    desc: "Next.js / TypeScript web apps, e-commerce engines, SaaS, and admin dashboards.",
    recommendedStack: "Next.js App Router · TypeScript · PostgreSQL (Drizzle) · Paystack",
    baseWeeks: "4–8 Weeks",
  },
  {
    id: "Mobile App Development",
    desc: "Cross-platform iOS & Android apps built for low-bandwidth Nigerian networks.",
    recommendedStack: "React Native / Expo · TypeScript · Offline Sync · Push & Biometrics",
    baseWeeks: "6–12 Weeks",
  },
  {
    id: "Enterprise & Clinical Software",
    desc: "Custom ERP, clinic/school portals, payroll automation, and RBAC operations suites.",
    recommendedStack: "Node.js / Next.js · PostgreSQL · Better Auth RBAC · Audit Logs",
    baseWeeks: "8–14 Weeks",
  },
  {
    id: "Cloud, VPS & Technical Audit",
    desc: "Architecture hardening, Hostinger/VPS/Neon migrations, performance & security audits.",
    recommendedStack: "Linux VPS / Docker / Dokploy · CI/CD · Cloudflare · TLS & Backups",
    baseWeeks: "1–3 Weeks",
  },
] as const;

const PLATFORM_TARGETS = [
  "Public Web App",
  "Admin Operations Portal",
  "iOS Mobile App",
  "Android Mobile App",
  "Paystack / FX Payments",
  "WhatsApp Business API",
  "Third-Party ERP / APIs",
  "Automated PDF / Reports",
] as const;

const TIMELINES = [
  { id: "Rapid Sprint (2–4 Weeks)", note: "Focused MVP or critical audit delivery" },
  { id: "Standard Production (6–10 Weeks)", note: "Full architecture, QA, and deployment" },
  { id: "Phased Enterprise (3+ Months)", note: "Multi-module rollout with SLA retainer" },
] as const;

const BUDGET_BANDS = [
  "₦1.5M – ₦3.5M ($1k – $2.5k)",
  "₦3.5M – ₦8M ($2.5k – $6k)",
  "₦8M – ₦20M ($6k – $15k)",
  "₦20M+ ($15k+ Enterprise)",
] as const;

export function ScopeBuilder() {
  const [serviceType, setServiceType] = useState<string>(SERVICE_TRACKS[0].id);
  const [platforms, setPlatforms] = useState<string[]>([
    "Public Web App",
    "Admin Operations Portal",
  ]);
  const [timeline, setTimeline] = useState<string>(TIMELINES[1].id);
  const [budgetBand, setBudgetBand] = useState<string>(BUDGET_BANDS[1]);
  const [customerName, setCustomerName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectNotes, setProjectNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ reference: string; whatsappUrl: string } | null>(null);

  const selectedTrack = useMemo(
    () => SERVICE_TRACKS.find((t) => t.id === serviceType) || SERVICE_TRACKS[0],
    [serviceType]
  );

  function togglePlatform(target: string) {
    setPlatforms((prev) =>
      prev.includes(target) ? prev.filter((p) => p !== target) : [...prev, target]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!customerName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg("Please enter your name, email address, and WhatsApp/phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: "IT_SOLUTIONS",
          customerName,
          organization: organization || undefined,
          email,
          phone,
          payloadJson: {
            serviceType,
            platforms,
            timeline,
            budgetBand,
            recommendedStack: selectedTrack.recommendedStack,
            projectNotes: projectNotes.trim() || "No extra notes provided.",
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit technical brief right now.");
        return;
      }

      setReceipt({ reference: data.reference, whatsappUrl: data.whatsappUrl });
    } catch {
      setErrorMsg("Network error submitting your project brief. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="rounded-2xl border border-success/40 bg-surface-soft p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs tracking-wider text-success uppercase">
              Technical Brief Stored
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-ink">{receipt.reference}</h3>
            <p className="mt-2 max-w-xl text-sm text-ink-body">
              Your structured scope for <strong className="text-ink">{serviceType}</strong> is now
              queued in our Abuja engineering desk. Expect an architectural response and milestone
              proposal within 24 business hours.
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
            <span>Fast-Track Architecture Call on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setProjectNotes("");
            }}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline bg-surface-card px-4 text-sm font-medium text-ink-body hover:text-ink"
          >
            Configure Another Scope
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Interactive Builder Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-2xl border border-hairline bg-surface-soft p-6 sm:p-8 lg:col-span-8"
      >
        {/* Step 1: Service Pillar */}
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase">
            01 // Select Engineering Track
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SERVICE_TRACKS.map((track) => {
              const active = serviceType === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setServiceType(track.id)}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-all",
                    active
                      ? "border-accent bg-accent-tint/60"
                      : "border-hairline bg-surface-card hover:border-hairline-strong"
                  )}
                >
                  <p className="font-display text-sm font-bold text-ink">{track.id}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{track.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Platform Targets */}
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase">
            02 // Target Deliverables &amp; Modules
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PLATFORM_TARGETS.map((target) => {
              const selected = platforms.includes(target);
              return (
                <button
                  key={target}
                  type="button"
                  onClick={() => togglePlatform(target)}
                  aria-pressed={selected}
                  className={cn(
                    "min-h-[38px] rounded-full border px-3.5 text-xs font-medium transition-colors",
                    selected
                      ? "border-accent bg-accent font-semibold text-on-accent"
                      : "border-hairline bg-surface-card text-ink-muted hover:border-hairline-strong hover:text-ink"
                  )}
                >
                  {target}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Timeline & Budget */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase">
              03 // Delivery Urgency
            </p>
            <div className="mt-3 space-y-2">
              {TIMELINES.map((t) => {
                const active = timeline === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTimeline(t.id)}
                    className={cn(
                      "block w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                      active
                        ? "border-accent bg-accent-tint/50"
                        : "border-hairline bg-surface-card hover:border-hairline-strong"
                    )}
                  >
                    <p className="text-xs font-semibold text-ink">{t.id}</p>
                    <p className="text-[11px] text-ink-muted">{t.note}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase">
              04 // Estimated Budget Band
            </p>
            <div className="mt-3 space-y-2">
              {BUDGET_BANDS.map((band) => {
                const active = budgetBand === band;
                return (
                  <button
                    key={band}
                    type="button"
                    onClick={() => setBudgetBand(band)}
                    className={cn(
                      "flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3.5 font-mono text-xs transition-colors",
                      active
                        ? "border-accent bg-accent-tint/50 font-semibold text-accent"
                        : "border-hairline bg-surface-card text-ink-body hover:border-hairline-strong"
                    )}
                  >
                    <span>{band}</span>
                    {active && <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step 5: Coordinates */}
        <div className="space-y-3 border-t border-hairline pt-6">
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase">
            05 // Project Lead Coordinates
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sol-name" className="mb-1 block text-xs text-ink-muted">
                Your Full Name *
              </label>
              <input
                id="sol-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Dr. Tunde Adeyemi"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="sol-org" className="mb-1 block text-xs text-ink-muted">
                Company / Institution
              </label>
              <input
                id="sol-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Apex Diagnostics Abuja"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sol-email" className="mb-1 block text-xs text-ink-muted">
                Work Email *
              </label>
              <input
                id="sol-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lead@company.ng"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="sol-phone" className="mb-1 block text-xs text-ink-muted">
                Phone / WhatsApp *
              </label>
              <input
                id="sol-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 802 000 0000"
                className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sol-notes" className="mb-1 block text-xs text-ink-muted">
              Problem Statement or Technical Requirements
            </label>
            <textarea
              id="sol-notes"
              rows={3}
              value={projectNotes}
              onChange={(e) => setProjectNotes(e.target.value)}
              placeholder="Outline core workflows, user roles, existing systems to replace, or compliance constraints..."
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
          <span>Generate &amp; Submit Technical Scope Brief</span>
        </button>
      </form>

      {/* Right Live Structured Brief Telemetry Panel */}
      <aside className="flex flex-col justify-between rounded-2xl border border-hairline bg-surface-card p-6 lg:col-span-4">
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-hairline pb-4">
            <span className="font-mono text-xs font-semibold tracking-wider text-accent uppercase">
              Live Scope Blueprint
            </span>
            <span className="rounded-sm border border-hairline bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted">
              AUTO-SYNC /ADMIN
            </span>
          </div>

          <dl className="space-y-4 font-mono text-xs">
            <div>
              <dt className="flex items-center gap-1.5 text-ink-subtle uppercase">
                <Code2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Track
              </dt>
              <dd className="mt-1 font-sans text-sm font-semibold text-ink">{serviceType}</dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-ink-subtle uppercase">
                <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Selected Modules ({platforms.length})
              </dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {platforms.length > 0 ? (
                  platforms.map((p) => (
                    <span
                      key={p}
                      className="rounded border border-hairline bg-canvas px-2 py-0.5 text-[10px] text-ink-body"
                    >
                      {p}
                    </span>
                  ))
                ) : (
                  <span className="text-ink-subtle">Select at least one target module</span>
                )}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-ink-subtle uppercase">
                <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Target Cadence
              </dt>
              <dd className="mt-1 text-ink">{timeline}</dd>
            </div>

            <div>
              <dt className="text-ink-subtle uppercase">Budget Allocation</dt>
              <dd className="mt-1 font-bold text-accent">{budgetBand}</dd>
            </div>

            <div className="rounded-xl border border-hairline bg-canvas p-3.5">
              <dt className="text-[10px] text-ink-subtle uppercase">Recommended Architecture</dt>
              <dd className="mt-1.5 leading-relaxed text-ink-body">
                {selectedTrack.recommendedStack}
              </dd>
              <p className="mt-2 text-[10px] text-accent">
                Typical Baseline Turnaround: {selectedTrack.baseWeeks}
              </p>
            </div>
          </dl>
        </div>

        <div className="mt-6 border-t border-hairline pt-4">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>
              Every engagement includes Git repository ownership, clean schema documentation, and
              production deployment handover.
            </span>
          </p>
        </div>
      </aside>
    </div>
  );
}
