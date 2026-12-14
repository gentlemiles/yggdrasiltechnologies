import Link from "next/link";
import { ArrowRight, Car, Code2, Cpu, Server, ShoppingBag, Video } from "lucide-react";
import { ArchitecturalFrame, MagneticButton, MaskReveal } from "@/components/motion/MotionPrimitives";
import { Hero3DCanvas } from "@/components/three/Hero3DCanvas";
import { COMPANY_INFO } from "@/lib/site-config";

const PLATFORM_PILLARS = [
  {
    code: "01",
    title: "Gadgets Store & Auto Concierge",
    status: "Phase 3 — Next",
    description:
      "50 best-selling smartphones, laptops, Starlink/power units (In-Stock + Pre-Order with dynamic ₦/$ FX) plus 50 strictly Pre-Order-Only verified vehicles.",
    icon: ShoppingBag,
    href: "/",
  },
  {
    code: "02",
    title: "IT Solutions & Quote Builder",
    status: "Phase 4",
    description:
      "Full-stack web platforms, mobile applications, clinical/enterprise software architecture, and structured technical scoping stored live in Neon PostgreSQL.",
    icon: Code2,
    href: "/solutions",
  },
  {
    code: "03",
    title: "Drone & Aerial Cinematography",
    status: "Phase 4",
    description:
      "Commercial aerial videography, estate & construction site surveys, and date-locked Abuja/nationwide flight booking powered by real DJI showreel footage.",
    icon: Video,
    href: "/drones",
  },
  {
    code: "04",
    title: "Founder Portfolio & Engineering Craft",
    status: "Phase 4",
    description:
      "Refactored showcase of Jeremiah Ogunkunle's shipped systems with sequential kinetic typography, 3D visual rig, and admin-editable case studies.",
    icon: Cpu,
    href: "/portfolio",
  },
  {
    code: "05",
    title: "Africa-First Datacenter Vision",
    status: "Phase 5",
    description:
      "Sovereign hybrid-power Nigerian colocation, low-latency peering, and enterprise disaster recovery anchored by an interactive Circuit-Root 3D topology.",
    icon: Server,
    href: "/datacenter",
  },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Phase 2 Verified Architectural Inset Hero Shell */}
      <ArchitecturalFrame showSocialRail showScrollCue scrollTargetId="platform-architecture">
        <div className="grid grid-cols-1 items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-accent uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {COMPANY_INFO.hqLocation} · {COMPANY_INFO.rcNumber}
            </div>

            <MaskReveal delay={0.05} className="mt-5">
              <h1 className="font-display text-4xl leading-[1.03] font-bold tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">
                Hardware, Software &amp; Sovereign Compute Built for Nigeria.
              </h1>
            </MaskReveal>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-body sm:text-lg">
              Phase 2 design system, navigation shell, Command Palette (<kbd className="rounded border border-hairline bg-surface-card px-1.5 py-0.5 font-mono text-xs text-accent">⌘K</kbd>),
              motion primitives, and lazy-loaded React Three Fiber engine are active and verified.
              Full Gadgets Commerce, Pre-Order Automobile Concierge, and{" "}
              <code className="font-mono text-sm text-accent">/admin</code> operations arrive in Phase 3.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton>
                <Link
                  href="#platform-architecture"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-all hover:-translate-y-px hover:bg-accent-bright active:scale-[0.98]"
                >
                  <span>Inspect Phase 2 Shell</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </MagneticButton>

              <Link
                href="/datacenter"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-hairline bg-surface-card px-5 text-sm font-semibold text-ink transition-colors hover:border-hairline-strong hover:bg-surface-elevated"
              >
                <Car className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Preview Route Architecture</span>
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-hairline pt-6">
              <div>
                <dt className="font-mono text-[11px] tracking-wider text-ink-subtle uppercase">
                  Seeded SKUs
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-accent tabular-nums sm:text-3xl">
                  100
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-wider text-ink-subtle uppercase">
                  FX Base Rate
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-ink tabular-nums sm:text-3xl">
                  ₦1,400
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-wider text-ink-subtle uppercase">
                  3D Mode
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ink sm:text-base">
                  R3F Lazy
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <Hero3DCanvas
              variant="monolith"
              label="Yggdrasil Technologies matte obsidian and electric yellow 3D monolith rig"
            />
          </div>
        </div>
      </ArchitecturalFrame>

      {/* Platform Architecture Overview */}
      <section id="platform-architecture" className="py-16 md:py-20">
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.14em] text-accent uppercase">
              System Surface Map
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
              Five Unified Public Verticals. One Sovereign Stack.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-ink-muted">
            Public navigation enforces strict narrative order ending at Datacenter, with staff
            operations isolated inside Better Auth protected routes.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.code}
                className="group flex flex-col justify-between rounded-xl border border-hairline bg-surface-card p-6 transition-colors hover:border-hairline-strong"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-surface-soft text-accent">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-hairline bg-canvas px-2.5 py-0.5 font-mono text-[10px] text-ink-muted uppercase">
                      {pillar.status}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-ink">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {pillar.description}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 font-mono text-xs text-ink-subtle">
                  <span>MODULE {pillar.code}</span>
                  <span className="text-accent">{pillar.href}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
