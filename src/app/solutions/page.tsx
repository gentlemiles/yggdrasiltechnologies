import type { Metadata } from "next";
import {
  ArrowDownRight,
  Cloud,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Lock,
  Smartphone,
  Terminal,
} from "lucide-react";
import {
  ArchitecturalFrame,
  MagneticButton,
  MaskReveal,
} from "@/components/motion/MotionPrimitives";
import { CircuitRootTrace } from "@/components/brand/CircuitRootMark";
import { ScopeBuilder } from "@/components/solutions/ScopeBuilder";

export const metadata: Metadata = {
  title: "IT Solutions & Enterprise Consultancy",
  description:
    "Full-stack web engineering, cross-platform mobile apps, clinical/enterprise software architecture, and cloud/VPS deployments from Yggdrasil Technologies Ltd, Abuja.",
};

const SLA_BENCHMARKS = [
  { metric: "99.9%", label: "Production Availability Architecture", note: "Zero single-point database or SSL bottlenecks" },
  { metric: "14 Days", label: "Milestone Sprint Cadence", note: "Staging preview builds every two weeks" },
  { metric: "< 4 hrs", label: "Abuja Enterprise Incident SLA", note: "Direct engineering escalation desk" },
  { metric: "100%", label: "Client Code & Infra Ownership", note: "Clean GitHub repos, IaC, and handover docs" },
] as const;

export default function SolutionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Architectural Hero */}
      <ArchitecturalFrame showSocialRail showScrollCue scrollTargetId="capabilities">
        <div className="relative overflow-hidden px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
          <CircuitRootTrace className="pointer-events-none absolute -top-8 right-0 h-64 w-[520px] text-accent opacity-25" />

          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent-tint px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-accent uppercase">
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              Engineering &amp; Consultancy // Abuja HQ
            </span>

            <MaskReveal delay={0.05} className="mt-5">
              <h1 className="font-display text-4xl leading-[1.03] font-bold tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">
                Production Systems Engineered to Outlast Growth.
              </h1>
            </MaskReveal>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-body sm:text-lg">
              We architect and ship full-stack web platforms, mobile applications, clinical and
              institutional software, and hardened cloud deployments built for real Nigerian
              network, payment, and operational conditions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton>
                <a
                  href="#scope-builder"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-all hover:-translate-y-px hover:bg-accent-bright"
                >
                  <span>Build Your Project Scope</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </MagneticButton>
              <a
                href="#capabilities"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-hairline bg-surface-card px-5 text-sm font-semibold text-ink hover:border-hairline-strong"
              >
                <span>Inspect Architecture Pillars</span>
              </a>
            </div>
          </div>

          {/* SLA & Turnaround Telemetry Row */}
          <dl className="relative mt-12 grid grid-cols-2 gap-4 border-t border-hairline pt-8 lg:grid-cols-4">
            {SLA_BENCHMARKS.map((item) => (
              <div key={item.label}>
                <dd className="font-display text-2xl font-bold text-accent tabular-nums sm:text-3xl">
                  {item.metric}
                </dd>
                <dt className="mt-1 text-xs font-semibold text-ink">{item.label}</dt>
                <p className="mt-0.5 text-[11px] text-ink-muted">{item.note}</p>
              </div>
            ))}
          </dl>
        </div>
      </ArchitecturalFrame>

      {/* Asymmetric Engineering Capability Bento Grid */}
      <section id="capabilities" className="scroll-mt-20 py-16 md:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.14em] text-accent uppercase">
              Core Engineering Pillars
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              Real Deliverables. Zero Agency Fluff.
            </h2>
          </div>
          <p className="max-w-md text-sm text-ink-muted">
            Every engagement ships with typed schemas, verifiable security boundaries, and
            performance budgets tested on Nigerian mobile networks.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Pillar 1 — Full-Stack Web Development (Wide 7 cols with embedded architecture spec card) */}
          <article className="flex flex-col justify-between rounded-2xl border border-hairline bg-surface-card p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/35 bg-accent-tint text-accent">
                  <Code2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs text-ink-subtle">PILLAR 01 // WEB SYSTEMS</span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold text-ink">
                Full-Stack Web Platforms &amp; Commerce Engines
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-body">
                High-conversion storefronts, multi-tenant SaaS, institutional portals, and internal
                operations dashboards built on Next.js App Router, TypeScript, Drizzle ORM,
                PostgreSQL, and Paystack/FX pipelines.
              </p>
            </div>

            {/* Real Embedded Architecture Deliverable Block */}
            <div className="mt-6 rounded-xl border border-hairline bg-canvas p-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-hairline pb-2 text-[10px] text-ink-subtle uppercase">
                <span>Production Delivery Blueprint</span>
                <span className="text-accent">TYPE-SAFE END-TO-END</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded-lg border border-hairline bg-surface-soft p-2.5">
                  <p className="text-[10px] text-accent">EDGE / UI</p>
                  <p className="mt-0.5 text-ink">Next.js 16 + Tailwind v4</p>
                </div>
                <div className="rounded-lg border border-hairline bg-surface-soft p-2.5">
                  <p className="text-[10px] text-accent">DATA / AUTH</p>
                  <p className="mt-0.5 text-ink">PostgreSQL + Better Auth</p>
                </div>
                <div className="rounded-lg border border-hairline bg-surface-soft p-2.5">
                  <p className="text-[10px] text-accent">COMMERCE</p>
                  <p className="mt-0.5 text-ink">Paystack + Webhooks</p>
                </div>
              </div>
            </div>
          </article>

          {/* Pillar 2 — Mobile App Development (5 cols) */}
          <article className="flex flex-col justify-between rounded-2xl border border-hairline bg-surface-soft p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-hairline bg-surface-card text-accent">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs text-ink-subtle">PILLAR 02 // MOBILE</span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold text-ink">
                Cross-Platform Mobile Applications
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-body">
                Production iOS and Android software engineered for intermittent connectivity, rapid
                field workflows, push alerts, and seamless API synchronization—from clinical intake
                tools to SMB attendance &amp; inventory apps.
              </p>
            </div>

            <ul className="mt-6 space-y-2 border-t border-hairline pt-4 font-mono text-xs text-ink-muted">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Offline-first queue &amp; background sync
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                App Store &amp; Google Play release pipeline
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Sub-second cold start on mid-range Android
              </li>
            </ul>
          </article>

          {/* Pillar 3 — Enterprise IT Consultancy (Full 12-col split band) */}
          <article className="grid grid-cols-1 gap-8 rounded-2xl border border-hairline bg-surface-card p-6 sm:p-8 lg:col-span-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/35 bg-accent-tint text-accent">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 font-mono text-xs text-ink-subtle">
                PILLAR 03 // ENTERPRISE CONSULTANCY
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
                Systems Architecture, Cloud Migration &amp; Technical Audits
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-body">
                When legacy spreadsheets, bloated no-code builders, or fragile cloud deployments slow
                your business down, we step in to redesign the architecture, cut FX cloud burn, and
                harden your data security posture.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: Database,
                  title: "Clinical & Institutional Software",
                  body: "Custom patient records, school portals, payroll engines, and inventory ledgers with strict RBAC.",
                },
                {
                  icon: Cloud,
                  title: "Cloud / VPS / Hostinger Engineering",
                  body: "Dockerized VPS, Dokploy, Managed Node.js, Neon PostgreSQL, and zero-downtime domain cutovers.",
                },
                {
                  icon: Lock,
                  title: "Security & Codebase Audits",
                  body: "Auth boundary inspection, SQL/API validation hardening, secret hygiene, and webhook verification.",
                },
                {
                  icon: GitBranch,
                  title: "CI/CD & DevOps Pipelines",
                  body: "Automated GitHub Actions, staging environments, database migrations, and disaster recovery plans.",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-xl border border-hairline bg-canvas p-4"
                  >
                    <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                    <h4 className="mt-2.5 font-display text-sm font-bold text-ink">{card.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{card.body}</p>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </section>

      {/* Interactive Scope & Quote Builder */}
      <section id="scope-builder" className="scroll-mt-20 border-t border-hairline py-16 md:py-20">
        <div className="mb-8">
          <p className="font-mono text-xs tracking-[0.14em] text-accent uppercase">
            Interactive Brief Engine
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
            Project Scope &amp; Quote Builder
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Select your service track, platform targets, delivery cadence, and budget range to
            generate a structured engineering brief logged directly with our Abuja architects.
          </p>
        </div>

        <ScopeBuilder />
      </section>
    </div>
  );
}
