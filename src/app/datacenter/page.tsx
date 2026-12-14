import type { Metadata } from "next";
import {
  Activity,
  ArrowDownRight,
  BatteryCharging,
  Cloud,
  Cpu,
  Globe,
  HardDrive,
  Network,
  Server,
  Shield,
  Sun,
  Zap,
} from "lucide-react";
import {
  ArchitecturalFrame,
  MagneticButton,
  MaskReveal,
} from "@/components/motion/MotionPrimitives";
import { Hero3DCanvas } from "@/components/three/Hero3DCanvas";
import { CircuitRootTrace } from "@/components/brand/CircuitRootMark";
import { DatacenterWaitlistForm } from "@/components/datacenter/DatacenterWaitlistForm";

export const metadata: Metadata = {
  title: "Africa-First Yggdrasil Technology Datacenter",
  description:
    "Sovereign compute built for Africa, on African soil. Hybrid-power colocation, Naira-aligned cloud hosting, disaster recovery, and low-latency peering from Abuja, Nigeria.",
};

const CORE_OFFERINGS = [
  {
    code: "01",
    icon: Server,
    title: "Server Colocation",
    spec: "Quarter, Half & Full 42U Racks",
    description:
      "Carrier-neutral locking cabinets with dual redundant A+B power feeds, cold-aisle containment, biometric access control, and 24/7 Abuja remote-hands engineering.",
  },
  {
    code: "02",
    icon: Cloud,
    title: "Sovereign Cloud Hosting",
    spec: "NGN / USD Transparent Compute",
    description:
      "Dedicated NVMe virtualization clusters, managed PostgreSQL, and container workloads engineered for Nigerian data residency without punitive dollar cloud surprises.",
  },
  {
    code: "03",
    icon: HardDrive,
    title: "Enterprise Disaster Recovery",
    spec: "Immutable Off-Site Replication",
    description:
      "Continuous encrypted replication, air-gapped recovery vaults, and tested failover runbooks tailored for financial institutions, hospital groups, and enterprise ERPs.",
  },
  {
    code: "04",
    icon: Network,
    title: "Low-Latency Regional Peering",
    spec: "< 15 ms Abuja–Lagos Target",
    description:
      "Multi-homed domestic fiber cross-connects, IXPN peering readiness, and direct ISP/CDN interconnects eliminating unnecessary transatlantic packet detours.",
  },
] as const;

const ROADMAP_PHASES = [
  {
    phase: "PHASE 01",
    status: "ACTIVE ARCHITECTURE",
    title: "Foundation & Abuja Edge Nodes",
    milestones: [
      "Modular Abuja edge micro-datacenter rack validation & thermal profiling",
      "Hybrid solar PV + LiFePO4 storage + grid + dual-generator power architecture",
      "Multi-carrier terrestrial fiber intake & anchor enterprise pilot onboarding",
    ],
  },
  {
    phase: "PHASE 02",
    status: "ENGINEERING DESIGN",
    title: "Modular Tier-III Core Facility",
    milestones: [
      "Scalable prefabricated Tier-III colocation hall with N+1 power & precision cooling",
      "Launch of Yggdrasil Sovereign Cloud (bare-metal, VPS, managed Postgres)",
      "NDPR / CBN data residency compliance & 24/7 Network Operations Center (NOC)",
    ],
  },
  {
    phase: "PHASE 03",
    status: "LONG-HORIZON SCALE",
    title: "Pan-African Interconnect & AI Compute",
    milestones: [
      "Direct high-capacity backhaul to Lagos subsea cable landing stations",
      "Regional edge peering across Accra, Nairobi, Kigali & Francophone West Africa",
      "High-density liquid-ready racks supporting sovereign African AI inference clusters",
    ],
  },
] as const;

export default function DatacenterPage() {
  return (
    <div className="relative overflow-hidden bg-canvas">
      {/* Subtle architectural dark grid floor unique to the ideological climax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[780px] bg-circuit-grid opacity-45"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* =====================================================================
            HERO — SOVEREIGN COMPUTE + INTERACTIVE CIRCUIT-ROOT 3D TOPOLOGY
            ===================================================================== */}
        <ArchitecturalFrame showSocialRail showScrollCue scrollTargetId="mission">
          <div className="grid grid-cols-1 items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-16">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent-tint px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                Yggdrasil Infrastructure Initiative // Abuja, Nigeria
              </div>

              <MaskReveal delay={0.05} className="mt-5">
                <h1 className="font-display text-4xl leading-[1.01] font-bold tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">
                  Sovereign Compute. Built for Africa, On African Soil.
                </h1>
              </MaskReveal>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-body sm:text-lg">
                Africa&apos;s digital economy should not rent its backbone 5,000 kilometers away in
                foreign currency. We are architecting modular, hybrid-power datacenter
                infrastructure engineered specifically for Nigeria&apos;s power, latency, and FX
                realities.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <MagneticButton>
                  <a
                    href="#waitlist"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-all hover:-translate-y-px hover:bg-accent-bright"
                  >
                    <span>Partner / Reserve Capacity</span>
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </MagneticButton>
                <a
                  href="#roadmap"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-hairline bg-canvas px-5 text-sm font-semibold text-ink hover:border-accent/45 hover:text-accent"
                >
                  <span>Inspect Build Roadmap</span>
                </a>
              </div>

              {/* Architecture Telemetry Targets */}
              <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-hairline pt-6 sm:grid-cols-4">
                <div>
                  <dd className="font-display text-2xl font-bold text-accent tabular-nums">
                    &lt; 15ms
                  </dd>
                  <dt className="mt-0.5 font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
                    Domestic Latency
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-2xl font-bold text-ink tabular-nums">
                    Tier-III
                  </dd>
                  <dt className="mt-0.5 font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
                    Modular Design
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-2xl font-bold text-ink tabular-nums">N+1</dd>
                  <dt className="mt-0.5 font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
                    Hybrid Power
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-2xl font-bold text-accent tabular-nums">
                    NGN
                  </dd>
                  <dt className="mt-0.5 font-mono text-[10px] tracking-wider text-ink-subtle uppercase">
                    Sovereign Billing
                  </dt>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5">
              <Hero3DCanvas
                variant="datacenter"
                label="Interactive 3D Circuit-Root server rack and fiber interconnect topology"
              />
            </div>
          </div>
        </ArchitecturalFrame>

        {/* =====================================================================
            THE MISSION — LATENCY, FX SOVEREIGNTY & HYBRID POWER RESILIENCE
            ===================================================================== */}
        <section id="mission" className="scroll-mt-20 py-16 md:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
                01 // The Mission
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
                Solving the Three Bottlenecks Holding Back Nigerian Cloud Workloads.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                Every commercial pillar of Yggdrasil Technologies—hardware, software engineering,
                and enterprise consultancy—converges here: owning the physical compute layer beneath
                modern African software.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:col-span-7">
              {[
                {
                  icon: Globe,
                  title: "Eliminating Intercontinental Latency Tax",
                  body: "Routing an Abuja patient record or Lagos fintech transaction through Frankfurt or Dublin adds 130–180ms on every TLS handshake. Local compute and IXPN peering cut round-trip times by an order of magnitude.",
                },
                {
                  icon: Zap,
                  title: "Breaking Dollar-Denominated Cloud Lock-In",
                  body: "FX volatility turns overseas hyperscaler invoices into an existential operating risk for African startups and SMEs. Local infrastructure unlocks predictable Naira-aligned capacity pricing and full NDPR data sovereignty.",
                },
                {
                  icon: Sun,
                  title: "Engineered for Nigerian Power Realities",
                  body: "Rather than assuming uninterrupted utility grids, Yggdrasil's modular power bus pairs utility solar generation, industrial LiFePO4 battery banks, national grid intake, and dual-redundant diesel failover.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-hairline bg-surface-soft p-6"
                  >
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent-tint text-accent">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-ink">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* =====================================================================
            PLANNED CORE OFFERINGS — ARCHITECTURAL 2x2 GRID
            ===================================================================== */}
        <section className="border-t border-hairline py-16 md:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
                02 // Planned Core Offerings
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
                Infrastructure Stack Built for Mission-Critical Uptime
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-soft px-3 py-2 font-mono text-xs text-ink-muted">
              <BatteryCharging className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Solar + Grid + Redundant Backup</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {CORE_OFFERINGS.map((off) => {
              const Icon = off.icon;
              return (
                <article
                  key={off.code}
                  className="rounded-2xl border border-hairline bg-surface-card p-6 sm:p-8 transition-colors hover:border-accent/45"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-hairline bg-canvas text-accent">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-hairline bg-canvas px-3 py-1 font-mono text-[10px] text-ink-muted uppercase">
                      {off.spec}
                    </span>
                  </div>
                  <p className="mt-5 font-mono text-xs text-accent">MODULE {off.code}</p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-ink">{off.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-body">{off.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* =====================================================================
            BUILD ROADMAP — PHASED MILESTONE TIMELINE
            ===================================================================== */}
        <section id="roadmap" className="scroll-mt-20 border-t border-hairline py-16 md:py-24">
          <div className="mb-10">
            <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
              03 // Execution Roadmap
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              Phased Build From Edge Nodes to Pan-African Interconnect
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {ROADMAP_PHASES.map((phase, idx) => (
              <div
                key={phase.phase}
                className="relative flex flex-col justify-between rounded-2xl border border-hairline bg-surface-soft p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-accent">{phase.phase}</span>
                    <span className="rounded-full border border-hairline bg-canvas px-2.5 py-0.5 font-mono text-[10px] text-ink-muted uppercase">
                      {phase.status}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink">{phase.title}</h3>
                  <ul className="mt-5 space-y-3 border-t border-hairline pt-4 text-xs leading-relaxed text-ink-body">
                    {phase.milestones.map((m) => (
                      <li key={m} className="flex items-start gap-2.5">
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${idx === 0 ? "bg-accent" : "bg-hairline-strong"}`}
                          aria-hidden="true"
                        />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-3 font-mono text-[10px] text-ink-subtle uppercase">
                  <span>Milestone Track</span>
                  <span className="text-accent">0{idx + 1} / 03</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================================================
            INSTITUTIONAL PARTNER, INVESTOR & EARLY-ACCESS WAITLIST
            ===================================================================== */}
        <section
          id="waitlist"
          className="relative scroll-mt-20 overflow-hidden rounded-2xl border border-hairline bg-surface-soft p-6 sm:p-10 lg:p-12"
        >
          <CircuitRootTrace className="pointer-events-none absolute -top-12 right-0 h-72 w-[560px] text-accent opacity-20" />

          <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent-tint px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                04 // Institutional Desk
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold text-ink sm:text-4xl">
                Reserve Rack Capacity or Join as a Strategic Infrastructure Partner.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                We are engaging anchor enterprise tenants, ISP/fiber carriers, energy hardware
                partners, and long-term infrastructure investors backing sovereign Nigerian compute.
              </p>

              <div className="mt-6 space-y-3 rounded-xl border border-hairline bg-canvas p-4 font-mono text-xs text-ink-body">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Direct Founder &amp; Engineering Architecture Review</span>
                </div>
                <div className="flex items-center gap-2">
                  <Server className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Priority Phase 1 Edge Rack &amp; Colocation Allocation</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <DatacenterWaitlistForm />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
