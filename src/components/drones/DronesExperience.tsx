"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Compass,
  Film,
  Loader2,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Video,
} from "lucide-react";
import {
  ArchitecturalFrame,
  MagneticButton,
  MaskReveal,
} from "@/components/motion/MotionPrimitives";
import { DroneShowreelPlayer } from "@/components/drones/DroneShowreelPlayer";
import { cn } from "@/lib/cn";

const FLIGHT_PACKAGES = [
  {
    id: "Raw Aerial Capture",
    priceLabel: "From ₦180,000",
    cadence: "Single Location · Up to 90 Mins On-Site",
    featured: false,
    summary:
      "Direct high-bitrate aerial footage and RAW photography for production studios, realtors, and in-house editors.",
    deliverables: [
      "4K 60fps D-Log / Rec.709 unedited clips",
      "20+ high-resolution RAW & JPEG aerial stills",
      "Same-day cloud transfer or SSD handoff in Abuja",
      "Pre-flight venue & airspace safety check",
    ],
  },
  {
    id: "Full Edit + Color Grade",
    priceLabel: "From ₦350,000",
    cadence: "Up to Half-Day · Master Cinema Delivery",
    featured: true,
    summary:
      "End-to-end commercial aerial film engineered for luxury estates, launches, weddings, and flagship brand campaigns.",
    deliverables: [
      "Multi-battery golden-hour + daylight flight coverage",
      "60–120s master edit + 3 vertical social cutdowns (9:16)",
      "DaVinci Resolve cinema color grade & licensed sound design",
      "30+ retouched aerial stills + title graphics",
    ],
  },
  {
    id: "Commercial & Site Survey",
    priceLabel: "Custom / Monthly Retainer",
    cadence: "Multi-Visit · Construction & Estate Developers",
    featured: false,
    summary:
      "Repeatable flight paths tracking infrastructure milestones, estate plot boundaries, and investor progress reports.",
    deliverables: [
      "Locked waypoint progression flights (bi-weekly / monthly)",
      "Top-down site boundary & elevation visual documentation",
      "Executive investor summary reel & archive folder",
      "Nationwide deployment from Abuja hub",
    ],
  },
] as const;

const GEAR_SPECS = [
  { label: "Video Resolution", value: "4K @ 60fps HDR", detail: "10-bit color depth & low-light clarity" },
  { label: "Still Imaging", value: "48MP RAW + JPEG", detail: "Crisp architectural & billboard-grade prints" },
  { label: "Stabilization", value: "3-Axis Mechanical", detail: "Wind-resistant smooth tracking & orbit shots" },
  { label: "Safety Protocol", value: "Pre-Flight Cleared", detail: "Obstacle sensing + venue & airspace assessment" },
] as const;

const SHOOT_TYPES = [
  "Real Estate & Estate Marketing",
  "Construction Progress & Site Survey",
  "Corporate Event / Launch Coverage",
  "Commercial Brand Film",
  "Hospitality / Resort Showcase",
] as const;

const TIME_WINDOWS = [
  "Golden Hour Morning (6:30 – 9:00 AM)",
  "Midday Survey Window (10:00 AM – 2:00 PM)",
  "Sunset Golden Hour (4:30 – 6:30 PM)",
  "Full-Day Multi-Flight Schedule",
] as const;

export function DronesExperience() {
  const [selectedPackage, setSelectedPackage] = useState<string>(FLIGHT_PACKAGES[1].id);
  const [shootType, setShootType] = useState<string>(SHOOT_TYPES[0]);
  const [location, setLocation] = useState("");
  const [shootDate, setShootDate] = useState("");
  const [timeWindow, setTimeWindow] = useState<string>(TIME_WINDOWS[0]);
  const [airspaceNotes, setAirspaceNotes] = useState("");
  const [deliverablesNote, setDeliverablesNote] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ reference: string; whatsappUrl: string } | null>(null);

  function choosePackage(pkgId: string) {
    setSelectedPackage(pkgId);
    const el = document.getElementById("flight-booking");
    el?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!customerName.trim() || !email.trim() || !phone.trim() || !location.trim() || !shootDate) {
      setErrorMsg("Please complete your contact details, shoot location, and target flight date.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: "DRONE_BOOKING",
          customerName,
          organization: organization || undefined,
          email,
          phone,
          payloadJson: {
            packageTier: selectedPackage,
            shootType,
            location,
            shootDate,
            timeWindow,
            airspaceNotes: airspaceNotes.trim() || "Standard venue assessment required",
            deliverablesNote: deliverablesNote.trim() || "Standard package deliverables",
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to register flight booking.");
        return;
      }

      setReceipt({ reference: data.reference, whatsappUrl: data.whatsappUrl });
    } catch {
      setErrorMsg("Network error submitting flight booking. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Cinematic Showreel Hero */}
      <ArchitecturalFrame showScrollCue scrollTargetId="packages">
        <div className="px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent-tint px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-accent uppercase">
                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                Commercial Aerial Unit // Abuja &amp; Nationwide
              </span>

              <MaskReveal delay={0.05} className="mt-4">
                <h1 className="font-display text-4xl leading-[1.03] font-bold tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">
                  Aerial Cinematography &amp; Precision Site Documentation.
                </h1>
              </MaskReveal>
            </div>

            <div className="flex flex-col items-start gap-4 lg:max-w-sm lg:items-end lg:text-right">
              <p className="text-sm leading-relaxed text-ink-body">
                4K aerial films, estate showcases, construction progress flights, and high-profile
                event coverage captured cleanly with pre-flight safety discipline.
              </p>
              <MagneticButton>
                <a
                  href="#flight-booking"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-bright"
                >
                  <span>Book a Flight Date</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </MagneticButton>
            </div>
          </div>

          <DroneShowreelPlayer />

          {/* Gear & Telemetry Strip */}
          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-hairline pt-6 lg:grid-cols-4">
            {GEAR_SPECS.map((spec) => (
              <div key={spec.label} className="rounded-xl border border-hairline bg-canvas p-4">
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-subtle uppercase">
                  {spec.label}
                </dt>
                <dd className="mt-1 font-display text-lg font-bold text-accent">{spec.value}</dd>
                <p className="mt-1 text-xs text-ink-muted">{spec.detail}</p>
              </div>
            ))}
          </dl>
        </div>
      </ArchitecturalFrame>

      {/* Flight Packages Comparison */}
      <section id="packages" className="scroll-mt-20 py-16 md:py-24">
        <div className="border-b border-hairline pb-6">
          <p className="font-mono text-xs tracking-[0.14em] text-accent uppercase">
            Commercial Flight Packages
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
            Clear Tiers From Raw Capture to Master Color Grade
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {FLIGHT_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-6 sm:p-8 transition-transform hover:-translate-y-0.5",
                pkg.featured
                  ? "border-accent bg-accent text-on-accent"
                  : "border-hairline bg-surface-card text-ink"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                      pkg.featured
                        ? "bg-on-accent text-accent"
                        : "border border-hairline bg-canvas text-ink-muted"
                    )}
                  >
                    {pkg.featured ? "Most Popular" : "Commercial Tier"}
                  </span>
                  {pkg.featured ? (
                    <Film className="h-5 w-5 text-on-accent" aria-hidden="true" />
                  ) : (
                    <Camera className="h-5 w-5 text-accent" aria-hidden="true" />
                  )}
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold">{pkg.id}</h3>
                <p
                  className={cn(
                    "mt-1 font-mono text-xs",
                    pkg.featured ? "text-on-accent/80" : "text-ink-muted"
                  )}
                >
                  {pkg.cadence}
                </p>

                <p className="mt-4 font-display text-3xl font-bold tabular-nums">{pkg.priceLabel}</p>
                <p
                  className={cn(
                    "mt-3 text-sm leading-relaxed",
                    pkg.featured ? "text-on-accent/90" : "text-ink-body"
                  )}
                >
                  {pkg.summary}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-current/15 pt-5 text-xs">
                  {pkg.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className={cn(
                          "mt-0.5 h-4 w-4 shrink-0",
                          pkg.featured ? "text-on-accent" : "text-accent"
                        )}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => choosePackage(pkg.id)}
                className={cn(
                  "mt-8 flex min-h-[46px] w-full items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors",
                  pkg.featured
                    ? "bg-on-accent text-accent hover:bg-on-accent/90"
                    : "bg-accent text-on-accent hover:bg-accent-bright"
                )}
              >
                Select {pkg.id}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Flight Booking Form */}
      <section id="flight-booking" className="scroll-mt-20 border-t border-hairline py-16 md:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs tracking-[0.14em] text-accent uppercase">
              Dispatch &amp; Airspace Clearance
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              Lock In Your Flight Schedule
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Tell us your shoot date, property or venue location, and airspace constraints. We
              verify weather windows, estate security clearances, and restricted-zone proximity
              prior to mobilization.
            </p>

            <div className="mt-6 space-y-3 rounded-2xl border border-hairline bg-surface-soft p-5 font-mono text-xs">
              <div className="flex items-start gap-2.5">
                <Compass className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Abuja Rapid Mobilization</p>
                  <p className="mt-0.5 font-sans text-ink-muted">
                    Gwarinpa, Maitama, Asokoro, Wuse II, Katampe, Guzape, Jahi, Life Camp &amp;
                    Centenary City.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 border-t border-hairline pt-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Weather Reschedule Guarantee</p>
                  <p className="mt-0.5 font-sans text-ink-muted">
                    Heavy rain or high-gust flight postponements reschedule cleanly at zero extra
                    booking penalty.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {receipt ? (
              <div className="rounded-2xl border border-success/40 bg-surface-soft p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-xs tracking-wider text-success uppercase">
                      Flight Slot Logged
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-ink">
                      {receipt.reference}
                    </h3>
                    <p className="mt-2 text-sm text-ink-body">
                      Your request for <strong className="text-ink">{selectedPackage}</strong> at{" "}
                      <strong className="text-ink">{location}</strong> on{" "}
                      <strong className="text-ink">{shootDate}</strong> is logged in our Abuja
                      operations queue.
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
                    <span>Confirm Mobilization on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline bg-surface-card px-4 text-sm text-ink-body hover:text-ink"
                  >
                    Book Another Flight
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-hairline bg-surface-soft p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="drn-pkg" className="mb-1 block text-xs text-ink-muted">
                      Selected Package *
                    </label>
                    <select
                      id="drn-pkg"
                      value={selectedPackage}
                      onChange={(e) => setSelectedPackage(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    >
                      {FLIGHT_PACKAGES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.id} ({p.priceLabel})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="drn-type" className="mb-1 block text-xs text-ink-muted">
                      Production Type *
                    </label>
                    <select
                      id="drn-type"
                      value={shootType}
                      onChange={(e) => setShootType(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    >
                      {SHOOT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="drn-loc" className="mb-1 block text-xs text-ink-muted">
                      Shoot Location &amp; State *
                    </label>
                    <div className="relative">
                      <MapPin
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                        aria-hidden="true"
                      />
                      <input
                        id="drn-loc"
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Guzape District, Abuja"
                        className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="drn-date" className="mb-1 block text-xs text-ink-muted">
                      Preferred Shoot Date *
                    </label>
                    <div className="relative">
                      <Calendar
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                        aria-hidden="true"
                      />
                      <input
                        id="drn-date"
                        type="date"
                        required
                        value={shootDate}
                        onChange={(e) => setShootDate(e.target.value)}
                        className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card pr-3 pl-9 text-sm text-ink focus:border-accent focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="drn-window" className="mb-1 block text-xs text-ink-muted">
                    Preferred Lighting / Flight Window
                  </label>
                  <select
                    id="drn-window"
                    value={timeWindow}
                    onChange={(e) => setTimeWindow(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    {TIME_WINDOWS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="drn-name" className="mb-1 block text-xs text-ink-muted">
                      Contact Name *
                    </label>
                    <input
                      id="drn-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ibrahim Musa"
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="drn-org" className="mb-1 block text-xs text-ink-muted">
                      Developer / Brand / Agency
                    </label>
                    <input
                      id="drn-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Optional"
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="drn-email" className="mb-1 block text-xs text-ink-muted">
                      Email Address *
                    </label>
                    <input
                      id="drn-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="bookings@company.ng"
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="drn-phone" className="mb-1 block text-xs text-ink-muted">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="drn-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 803 000 0000"
                      className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="drn-airspace" className="mb-1 block text-xs text-ink-muted">
                      Airspace / Venue Access Notes
                    </label>
                    <textarea
                      id="drn-airspace"
                      rows={2}
                      value={airspaceNotes}
                      onChange={(e) => setAirspaceNotes(e.target.value)}
                      placeholder="Estate gate clearance, power lines, indoor-to-outdoor transitions..."
                      className="w-full rounded-lg border border-hairline bg-surface-card px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="drn-deliv" className="mb-1 block text-xs text-ink-muted">
                      Deliverables &amp; Aspect Ratios
                    </label>
                    <textarea
                      id="drn-deliv"
                      rows={2}
                      value={deliverablesNote}
                      onChange={(e) => setDeliverablesNote(e.target.value)}
                      placeholder="16:9 YouTube master, Instagram Reels 9:16, RAW stills..."
                      className="w-full rounded-lg border border-hairline bg-surface-card px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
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
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-bright disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Video className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Request Drone Flight Booking</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
