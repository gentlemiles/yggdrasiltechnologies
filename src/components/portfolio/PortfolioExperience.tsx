"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  PenTool,
  Film,
  GitBranch,
  Globe,
  Layers,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Server,
  Shield,
  Terminal,
} from "lucide-react";
import type { PortfolioProject } from "@/db/schema";
import { COMPANY_INFO, FEATURE_FLAGS, buildWhatsAppUrl } from "@/lib/site-config";
import { cn } from "@/lib/cn";
import {
  ArchitecturalFrame,
  KineticHeadline,
  MagneticButton,
  SpringDrawer,
} from "@/components/motion/MotionPrimitives";
import { Hero3DCanvas } from "@/components/three/Hero3DCanvas";

const TECH_GROUPS = [
  {
    group: "Frontend",
    items: [
      { name: "Next.js App Router", icon: Globe },
      { name: "React 19", icon: Layers },
      { name: "TypeScript", icon: Code2 },
      { name: "Tailwind CSS v4", icon: Terminal },
      { name: "Framer Motion", icon: ArrowUpRight },
      { name: "React Three Fiber", icon: Cpu },
    ],
  },
  {
    group: "Backend & Data",
    items: [
      { name: "Node.js / Express", icon: Server },
      { name: "PostgreSQL / Neon", icon: Database },
      { name: "Drizzle ORM", icon: Layers },
      { name: "Better Auth & RBAC", icon: Shield },
      { name: "Zod Validation", icon: CheckCircle2 },
      { name: "Paystack & Webhooks", icon: ExternalLink },
    ],
  },
  {
    group: "DevOps & Infra",
    items: [
      { name: "Linux VPS & Docker", icon: Terminal },
      { name: "Hostinger Node.js", icon: Cloud },
      { name: "GitHub Actions CI/CD", icon: GitBranch },
      { name: "DNS / Mail Hygiene", icon: Mail },
    ],
  },
  {
    group: "Design & Media",
    items: [
      { name: "Design Systems", icon: PenTool },
      { name: "UI / UX Engineering", icon: Layers },
      { name: "4K DJI Aerial Ops", icon: Film },
      { name: "Color & Brand Craft", icon: Cpu },
    ],
  },
] as const;

interface FieldNote {
  id: string;
  tag: string;
  readTime: string;
  title: string;
  excerpt: string;
  body: string[];
}

const FIELD_NOTES: readonly FieldNote[] = [
  {
    id: "fx-resilient-commerce",
    tag: "SYSTEMS ARCHITECTURE",
    readTime: "4 MIN READ",
    title: "Designing Multi-Currency Commerce Engines for Naira Volatility",
    excerpt:
      "How separating USD base cost tables, live FX markup buffers, and per-SKU NGN overrides eliminates manual catalog repricing across Nigerian hardware stores.",
    body: [
      "Hardcoding Naira prices directly into product tables breaks down the moment FX shifts mid-week. Merchants either absorb silent margin losses or freeze checkout while staff manually edit dozens of SKUs.",
      "Our architecture anchors every USD-sourced SKU to a base USD figure paired with a single store-wide USD_TO_NGN rate and optional markup buffer—while still letting operators lock an explicit price_ngn_override on local Naira-denominated stock.",
      "Pair that with snapshot-locked order totals at checkout so buyers always pay the exact figure quoted on their invoice, even if the store rate moves minutes later.",
    ],
  },
  {
    id: "offline-resilient-clinics",
    tag: "ENTERPRISE SOFTWARE",
    readTime: "5 MIN READ",
    title: "Why Nigerian Clinics & SMEs Need Bandwidth-Disciplined Software",
    excerpt:
      "Shipping MediPro App, Inventra, and QuickPayslip Pro taught one lesson fast: sub-second mobile response matters more than bloated animation libraries.",
    body: [
      "A clinical dashboard or retail inventory tool that ships 3 MB of synchronous JavaScript feels broken on congested 4G towers during peak Lagos and Abuja business hours.",
      "Every Yggdrasil web application enforces aggressive code-splitting, lazy-loaded 3D and video boundaries, AVIF/WebP asset budgets, and deterministic PostgreSQL queries so screens stay interactive even on mid-range Android devices.",
      "Fast software is not an aesthetic luxury—it is the difference between staff adopting your system daily or drifting back to paper notebooks.",
    ],
  },
  {
    id: "sovereign-african-compute",
    tag: "INFRASTRUCTURE",
    readTime: "6 MIN READ",
    title: "From Website Builders to Sovereign African Compute",
    excerpt:
      "Why Yggdrasil Technologies is moving beyond software delivery toward modular, hybrid-power colocation built for West Africa's real operating constraints.",
    body: [
      "African engineering teams routinely pay dollar-denominated cloud bills to serve Nigerian users through European servers 140ms away—compounding FX pressure with avoidable round-trip latency.",
      "Building sovereign regional infrastructure requires solving three layers simultaneously: resilient hybrid power (solar + grid + redundant storage), carrier-neutral peering, and clean colocation economics priced transparently for local enterprises.",
      "Our /datacenter roadmap documents each modular milestone from edge nodes to Tier-III regional interconnect.",
    ],
  },
];

interface PortfolioExperienceProps {
  projects: PortfolioProject[];
}

export function PortfolioExperience({ projects }: PortfolioExperienceProps) {
  const [projectFilter, setProjectFilter] = useState<"FEATURED" | "ALL">("FEATURED");
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);
  const [activeNote, setActiveNote] = useState<FieldNote | null>(null);

  // Get a Quote form state
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState("Full-Stack Web Application");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ reference: string; whatsappUrl: string } | null>(null);

  const visibleProjects = useMemo(() => {
    if (projectFilter === "ALL") return projects;
    const featured = projects.filter((p) => p.isFeatured);
    return featured.length > 0 ? featured : projects;
  }, [projects, projectFilter]);

  const paletteAttr =
    FEATURE_FLAGS.portfolioPaletteMode === "REFERENCE_ORANGE" ? "reference-orange" : undefined;

  async function handleQuoteSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!customerName.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setErrorMsg("Please fill in your name, email, phone/WhatsApp, and project summary.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: "PORTFOLIO_QUOTE",
          customerName,
          email,
          phone,
          payloadJson: {
            projectType,
            message: message.trim(),
            source: "/portfolio",
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to send quote request.");
        return;
      }
      setReceipt({ reference: data.reference, whatsappUrl: data.whatsappUrl });
      setMessage("");
    } catch {
      setErrorMsg("Network error submitting quote request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div data-palette={paletteAttr} className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* =====================================================================
          HERO — ARCHITECTURAL INSET DARK FRAME + MANDATORY KINETIC SEQUENCE + 3D RIG
          ===================================================================== */}
      <ArchitecturalFrame showSocialRail showScrollCue scrollTargetId="about-me">
        <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-16">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.16em] text-ink-muted uppercase">
              {COMPANY_INFO.founder} · Principal Systems Architect &amp; Founder
            </p>

            {/* Mandatory Exact 3-Beat Kinetic Sequence:
                "Hire Me!!!!!!" -> "Make I Chop abeg" -> "I'm Him" */}
            <div className="mt-4">
              <KineticHeadline />
            </div>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-body">
              Senior full-stack systems architect and founder of{" "}
              <strong className="font-semibold text-ink">{COMPANY_INFO.legalName}</strong> (
              {COMPANY_INFO.rcNumber}). I architect resilient web &amp; mobile platforms, enterprise
              backend infrastructure, and sovereign African digital systems from Abuja.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton>
                <a
                  href="#get-a-quote"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-all hover:-translate-y-px hover:bg-accent-bright"
                >
                  <span>Get a Quote</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </MagneticButton>

              <a
                href="#featured-works"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-hairline bg-surface-card px-5 text-sm font-semibold text-ink transition-colors hover:border-accent/45 hover:text-accent"
              >
                <span>View Shipped Works ({projects.length})</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Hero3DCanvas
              variant="monolith"
              label="Interactive 3D obsidian monolith and floating matte geometric cubes"
            />
          </div>
        </div>
      </ArchitecturalFrame>

      {/* =====================================================================
          ABOUT ME — HIGH-CONTRAST MONOCHROME EDITORIAL PORTRAIT
          ===================================================================== */}
      <section id="about-me" className="scroll-mt-20 py-16 md:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="architectural-frame relative mx-auto max-w-md overflow-hidden p-2">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-canvas">
                <Image
                  src="/images/founder-portrait.jpeg"
                  alt="Jeremiah Ogunkunle — Founder & Principal Systems Architect at Yggdrasil Technologies Ltd"
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover object-top grayscale contrast-125 transition-transform duration-500 hover:scale-[1.02]"
                  priority
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
              01 // About Me
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              Building Software That Survives Real Operations—Not Just Demo Day.
            </h2>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-body sm:text-base">
              <p>
                I&apos;m <strong className="font-semibold text-ink">Jeremiah Ogunkunle</strong>,
                founder of {COMPANY_INFO.legalName} ({COMPANY_INFO.rcNumber}) in Gwarinpa, Abuja. My
                work lives where clean interface craft meets uncompromising backend engineering:
                clinical workflows, automated payroll ledgers, real-time inventory systems,
                high-conversion commerce pipelines, and cloud infrastructure.
              </p>
              <p>
                Too many businesses in Nigeria get trapped between brittle template builders and
                over-engineered platforms that crumble on mobile data. Every system I ship is built
                to load fast, enforce strict data invariants, and remain cleanly maintainable by
                your team long after handover.
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-hairline pt-6">
              <div>
                <dd className="font-display text-2xl font-bold text-accent tabular-nums sm:text-3xl">
                  {projects.length}+
                </dd>
                <dt className="mt-1 font-mono text-[11px] text-ink-muted uppercase">
                  Shipped Systems
                </dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-bold text-ink tabular-nums sm:text-3xl">
                  Abuja
                </dd>
                <dt className="mt-1 font-mono text-[11px] text-ink-muted uppercase">
                  Primary HQ
                </dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-bold text-ink tabular-nums sm:text-3xl">
                  Full-Stack
                </dd>
                <dt className="mt-1 font-mono text-[11px] text-ink-muted uppercase">
                  UI → Infra
                </dt>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FEATURED WORKS — GLOWING-BORDERED HORIZONTAL CARDS (DB-DRIVEN)
          ===================================================================== */}
      <section
        id="featured-works"
        className="scroll-mt-20 border-t border-hairline py-16 md:py-24"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
              02 // Featured Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              Shipped Platforms &amp; Case Studies
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-hairline bg-surface-soft p-1">
            {(
              [
                { id: "FEATURED", label: "Featured" },
                { id: "ALL", label: `All (${projects.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProjectFilter(tab.id)}
                className={cn(
                  "min-h-[36px] rounded-md px-3.5 font-mono text-xs font-semibold transition-colors",
                  projectFilter === tab.id
                    ? "bg-accent text-on-accent"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-5">
          {visibleProjects.map((proj, idx) => (
            <article
              key={proj.id}
              className="group relative overflow-hidden rounded-2xl border border-hairline bg-surface-card transition-all hover:border-accent/55"
            >
              {/* Subtle top luminous accent border on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent opacity-40 transition-opacity group-hover:opacity-100"
              />

              <div className="grid grid-cols-1 items-center gap-6 p-5 sm:p-7 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-hairline bg-canvas">
                    <Image
                      src={proj.thumbnailUrl || "/images/salvaged/clean-browser-mockup.png"}
                      alt={`${proj.title} interface mockup`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 440px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-accent">
                      0{idx + 1}
                    </span>
                    <span className="rounded-full border border-hairline bg-canvas px-2.5 py-0.5 font-mono text-[10px] text-ink-muted uppercase">
                      {proj.category}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">
                    {proj.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-ink-body">{proj.summary}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {proj.stackTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-hairline bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveProject(proj)}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-accent px-5 text-xs font-semibold text-on-accent transition-all hover:bg-accent-bright"
                    >
                      <span>Read Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-hairline bg-canvas px-4 text-xs font-medium text-ink-body hover:border-accent/45 hover:text-accent"
                      >
                        <span>Live Site</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}

                    {proj.repoUrl && (
                      <a
                        href={proj.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-hairline bg-canvas px-4 font-mono text-xs text-ink-muted hover:border-hairline-strong hover:text-ink"
                      >
                        <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =====================================================================
          TECH STACK & SKILLS — MONOCHROME ARCHITECTURAL GRID
          ===================================================================== */}
      <section className="border-t border-hairline py-16 md:py-24">
        <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
          03 // Tech Stack &amp; Capabilities
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          Tools Behind the Architecture
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {TECH_GROUPS.map((group) => (
            <div
              key={group.group}
              className="rounded-2xl border border-hairline bg-surface-soft p-6"
            >
              <h3 className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-subtle uppercase">
                {group.group}
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center gap-2.5 rounded-xl border border-hairline bg-canvas px-3 py-3 text-xs text-ink-body transition-colors hover:border-accent/45 hover:text-ink"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                      <span className="truncate font-medium">{item.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          INSIGHTS / FIELD NOTES — 3-COLUMN DARK EDITORIAL CARDS
          ===================================================================== */}
      <section className="border-t border-hairline py-16 md:py-24">
        <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
          04 // Insights &amp; Field Notes
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          Engineering Notes From the Field
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {FIELD_NOTES.map((note) => (
            <article
              key={note.id}
              className="flex flex-col justify-between rounded-2xl border border-hairline bg-surface-card p-6 transition-colors hover:border-hairline-strong"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] text-ink-subtle uppercase">
                  <span className="text-accent">{note.tag}</span>
                  <span>{note.readTime}</span>
                </div>
                <h3 className="mt-3 font-display text-xl leading-snug font-bold text-ink">
                  {note.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{note.excerpt}</p>
              </div>

              <button
                type="button"
                onClick={() => setActiveNote(note)}
                className="mt-6 inline-flex min-h-[40px] items-center gap-1.5 self-start font-mono text-xs font-semibold text-accent hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Read Field Note</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* =====================================================================
          GET A QUOTE — REFERENCE-INSPIRED HIGH-CONTRAST SPLIT CARD
          ===================================================================== */}
      <section id="get-a-quote" className="scroll-mt-20 border-t border-hairline py-16 md:py-20">
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-hairline lg:grid-cols-12">
          {/* Left Dark Coordinates Column */}
          <div className="flex flex-col justify-between bg-surface-soft p-8 sm:p-10 lg:col-span-5">
            <div>
              <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
                05 // Direct Engagement
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
                Let&apos;s Build Something That Actually Ships.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Hiring a principal architect, commissioning a custom platform, or migrating off a
                slow template builder? Reach out directly and get a straight technical assessment.
              </p>

              <ul className="mt-8 space-y-4 text-sm text-ink-body">
                <li className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-canvas text-accent">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{COMPANY_INFO.hqLocation}</span>
                </li>
                <li>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="flex items-center gap-3 transition-colors hover:text-accent"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-canvas text-accent">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{COMPANY_INFO.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={buildWhatsAppUrl(
                      "Hello Jeremiah, reaching out from your portfolio on yggdrasiltechnologies.com."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 transition-colors hover:text-accent"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-canvas text-accent">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs">+234 707 170 2277</span>
                  </a>
                </li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap gap-2 border-t border-hairline pt-6">
              {COMPANY_INFO.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-hairline bg-canvas px-3 font-mono text-xs text-ink-muted hover:border-accent/45 hover:text-accent"
                >
                  <span>{s.label}</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Right High-Contrast Electric Yellow Quote Form Card */}
          <div className="bg-accent p-8 text-on-accent sm:p-10 lg:col-span-7">
            <h3 className="font-display text-2xl font-bold text-on-accent sm:text-3xl">
              Get a Quote
            </h3>
            <p className="mt-1 text-sm text-on-accent/80">
              Logged directly into Yggdrasil Ops with instant WhatsApp escalation.
            </p>

            {receipt ? (
              <div className="mt-6 rounded-xl bg-on-accent p-6 text-ink">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-xs text-accent uppercase">Quote Reference</p>
                    <h4 className="mt-1 font-display text-2xl font-bold">{receipt.reference}</h4>
                    <p className="mt-2 text-sm text-ink-body">
                      Message received. Jeremiah &amp; the Abuja engineering desk will respond
                      shortly.
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={receipt.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-4 text-xs font-semibold text-on-accent hover:bg-accent-bright"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline px-4 text-xs text-ink-muted hover:text-ink"
                  >
                    Send Another Note
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="prt-name"
                      className="mb-1 block text-xs font-semibold text-on-accent"
                    >
                      Your Name *
                    </label>
                    <input
                      id="prt-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Adaeze Nwosu"
                      className="min-h-[44px] w-full rounded-lg border border-on-accent/25 bg-on-accent px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prt-phone"
                      className="mb-1 block text-xs font-semibold text-on-accent"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="prt-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 805 000 0000"
                      className="min-h-[44px] w-full rounded-lg border border-on-accent/25 bg-on-accent px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="prt-email"
                      className="mb-1 block text-xs font-semibold text-on-accent"
                    >
                      Email Address *
                    </label>
                    <input
                      id="prt-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="founder@brand.ng"
                      className="min-h-[44px] w-full rounded-lg border border-on-accent/25 bg-on-accent px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prt-type"
                      className="mb-1 block text-xs font-semibold text-on-accent"
                    >
                      Engagement Focus
                    </label>
                    <select
                      id="prt-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-on-accent/25 bg-on-accent px-3 text-sm text-ink focus:border-ink focus:outline-none"
                    >
                      <option value="Full-Stack Web Application">Full-Stack Web Application</option>
                      <option value="Mobile Application">Mobile Application</option>
                      <option value="Systems Architecture / Audit">
                        Systems Architecture / Audit
                      </option>
                      <option value="Principal Role / Technical Advisory">
                        Principal Role / Technical Advisory
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prt-msg"
                    className="mb-1 block text-xs font-semibold text-on-accent"
                  >
                    Project Brief or Opportunity *
                  </label>
                  <textarea
                    id="prt-msg"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="What are we building, when do you want to launch, and what matters most?"
                    className="w-full rounded-lg border border-on-accent/25 bg-on-accent px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-lg bg-on-accent px-3.5 py-2.5 text-xs font-medium text-danger"
                  >
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-on-accent px-5 text-sm font-semibold text-accent transition-opacity hover:opacity-95 disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Send Quote Request</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Case Study Reader Spring Drawer */}
      <SpringDrawer
        open={activeProject !== null}
        onClose={() => setActiveProject(null)}
        title={activeProject?.title || "Case Study"}
        subtitle={activeProject?.category}
        widthClass="max-w-xl"
      >
        {activeProject && (
          <div className="space-y-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-hairline bg-canvas">
              <Image
                src={activeProject.thumbnailUrl || "/images/salvaged/clean-browser-mockup.png"}
                alt={`${activeProject.title} preview`}
                fill
                sizes="540px"
                className="object-cover"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activeProject.stackTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-accent/35 bg-accent-tint px-2.5 py-0.5 font-mono text-[11px] text-accent"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="space-y-4">
              {activeProject.caseStudyMd.split(/\n\n+/).map((block, idx) => {
                if (block.startsWith("### ")) {
                  const lines = block.split("\n");
                  const heading = lines[0].replace(/^###\s*/, "");
                  const body = lines.slice(1).join(" ");
                  return (
                    <div key={idx} className="rounded-xl border border-hairline bg-surface-card p-4">
                      <h4 className="font-mono text-xs font-semibold tracking-wider text-accent uppercase">
                        {heading}
                      </h4>
                      {body && (
                        <p className="mt-2 text-sm leading-relaxed text-ink-body">{body}</p>
                      )}
                    </div>
                  );
                }
                return (
                  <p key={idx} className="text-sm leading-relaxed text-ink-body">
                    {block}
                  </p>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 border-t border-hairline pt-4">
              {activeProject.repoUrl && (
                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-hairline bg-surface-card px-4 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  <GitBranch className="h-4 w-4" aria-hidden="true" />
                  <span>Inspect Repository</span>
                </a>
              )}
              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-4 text-xs font-semibold text-on-accent hover:bg-accent-bright"
                >
                  <span>Visit Live Deployment</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        )}
      </SpringDrawer>

      {/* Field Note Reader Drawer */}
      <SpringDrawer
        open={activeNote !== null}
        onClose={() => setActiveNote(null)}
        title={activeNote?.title || "Field Note"}
        subtitle={activeNote ? `${activeNote.tag} · ${activeNote.readTime}` : undefined}
      >
        {activeNote && (
          <div className="space-y-4">
            {activeNote.body.map((paragraph, idx) => (
              <p key={idx} className="text-sm leading-relaxed text-ink-body">
                {paragraph}
              </p>
            ))}
          </div>
        )}
      </SpringDrawer>
    </div>
  );
}
