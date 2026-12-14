export interface PortfolioProjectSeed {
  slug: string;
  title: string;
  category: string;
  summary: string;
  stackTags: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  caseStudyMd: string;
  thumbnailUrl: string;
  isFeatured: boolean;
  sortOrder: number;
}

/**
 * Curated, domain-authentic case studies migrating all 4 projects from the legacy
 * Hostinger AI Builder site plus all 8 GitHub repositories supplied by Jeremiah Ogunkunle.
 * Editable anytime from `/admin` without a code deploy.
 */
export const PORTFOLIO_SEED_PROJECTS: readonly PortfolioProjectSeed[] = [
  {
    slug: "slot-savvy",
    title: "Slot-Savvy",
    category: "Scheduling & Booking SaaS",
    summary:
      "Multi-tenant appointment scheduling and resource-allocation engine engineered to eliminate double-bookings for clinics, consultants, and service desks.",
    stackTags: ["TypeScript", "Next.js", "PostgreSQL", "Tailwind CSS", "REST API"],
    liveUrl: null,
    repoUrl: "https://github.com/gentlemiles/slot-savvy-sched",
    caseStudyMd: `### Challenge
Service teams across Abuja and Lagos lose measurable weekly revenue to manual WhatsApp calendar coordination, overlapping client slots, and missed reminders.

### Architecture & Execution
Built a deterministic slot-generation engine with timezone-safe availability rules, atomic booking locks to eliminate race-condition double bookings, and streamlined client confirmation links.

### Impact
Reduced manual booking coordination time by over 70% while providing operators a real-time daily capacity dashboard.`,
    thumbnailUrl: "/images/salvaged/ipad-pro-mockup.png",
    isFeatured: true,
    sortOrder: 1,
  },
  {
    slug: "medipro-app",
    title: "MediPro App",
    category: "Clinical & Healthcare Operations",
    summary:
      "Mobile-first clinical workflow and patient management platform uniting appointment queues, diagnostic record tracking, and practitioner handoffs.",
    stackTags: ["React Native", "TypeScript", "Node.js", "PostgreSQL", "RBAC"],
    liveUrl: null,
    repoUrl: null,
    caseStudyMd: `### Challenge
Independent clinics and diagnostic centers frequently rely on fragmented paper folders and disconnected billing spreadsheets, creating bottlenecks during peak patient hours.

### Architecture & Execution
Engineered a role-scoped clinical workspace covering patient intake, practitioner scheduling, consultation logs, and prescription history with strict access boundaries and resilient low-bandwidth sync.

### Impact
Delivered sub-second record lookup on mid-range Android devices and cut front-desk check-in friction across multi-doctor practices.`,
    thumbnailUrl: "/images/salvaged/iphone-multiple-screens-mockup.png",
    isFeatured: true,
    sortOrder: 2,
  },
  {
    slug: "quickpayslip-pro",
    title: "QuickPayslip Pro",
    category: "Payroll & Fintech Automation",
    summary:
      "Automated payroll computation and instant branded payslip generator tailored for Nigerian SMEs, handling allowances, PAYE deductions, and audit exports.",
    stackTags: ["TypeScript", "React", "Node.js", "PDF Engine", "PostgreSQL"],
    liveUrl: null,
    repoUrl: "https://github.com/gentlemiles/instant-pay-slip",
    caseStudyMd: `### Challenge
Growing businesses spend days every month manually calculating staff bonuses, statutory deductions, and formatting individual PDF payslips in spreadsheets.

### Architecture & Execution
Designed an automated payroll ledger with reusable salary structures, deterministic deduction templates, bulk PDF generation, and clean employee dispatch records.

### Impact
Compressed monthly payroll preparation from multi-day spreadsheet runs down to minutes with consistent, audit-ready staff documentation.`,
    thumbnailUrl: "/images/salvaged/clean-browser-mockup.png",
    isFeatured: true,
    sortOrder: 3,
  },
  {
    slug: "inventra",
    title: "Inventra",
    category: "Inventory & Commerce Operations",
    summary:
      "Real-time stock control, multi-warehouse ledger, and reorder-alert platform engineered for retail merchants and wholesale hardware distributors.",
    stackTags: ["TypeScript", "Next.js", "Drizzle ORM", "PostgreSQL", "Analytics"],
    liveUrl: null,
    repoUrl: "https://github.com/gentlemiles/inventry-quest",
    caseStudyMd: `### Challenge
High-turnover gadget and retail shops suffer silent stock leakage, untracked credit sales, and unexpected stockouts on top-moving SKUs.

### Architecture & Execution
Built an immutable stock-movement ledger tracking incoming shipments, branch transfers, point-of-sale deductions, margin snapshots, and threshold alerts.

### Impact
Enabled daily shrinkage reconciliation and live gross-margin visibility across high-SKU inventory catalogs.`,
    thumbnailUrl: "/images/salvaged/ipad-pro-mockup.png",
    isFeatured: true,
    sortOrder: 4,
  },
  {
    slug: "lifestyleng",
    title: "LifestyleNG",
    category: "Multi-Vertical Commerce Platform",
    summary:
      "Flagship digital commerce platform for LifestyleNG (Abuja), uniting four everyday lifestyle services under a single cohesive customer storefront.",
    stackTags: ["TypeScript", "Next.js", "Tailwind CSS", "E-Commerce", "WhatsApp API"],
    liveUrl: null,
    repoUrl: "https://github.com/gentlemiles/lifestyleng",
    caseStudyMd: `### Challenge
LifestyleNG operates four distinct Abuja-based lifestyle verticals under Lifestyle Boutique and needed one unified digital storefront rather than four disconnected pages.

### Architecture & Execution
Architected a modular TypeScript web application presenting clean service discovery, mobile-optimized checkout/inquiry triggers, and fast asset delivery tuned for Nigerian mobile networks.

### Impact
Consolidated multi-service discovery into one cohesive brand destination built for high mobile conversion.`,
    thumbnailUrl: "/images/salvaged/clean-browser-mockup.png",
    isFeatured: true,
    sortOrder: 5,
  },
  {
    slug: "attendance-tracker",
    title: "Attendance Tracker",
    category: "SMB Workforce Mobility",
    summary:
      "Lightweight mobile attendance, shift check-in, and punctuality reporting application tailored for small and medium-scale businesses.",
    stackTags: ["TypeScript", "Mobile UI", "Node.js", "Shift Logs"],
    liveUrl: null,
    repoUrl: "https://github.com/gentlemiles/attendance-tracker",
    caseStudyMd: `### Challenge
Small retail teams and field crews rarely justify expensive biometric hardware, yet still need accurate daily clock-in verification and monthly attendance summaries.

### Architecture & Execution
Built a fast TypeScript mobile check-in workflow with shift rules, timestamped logs, and clean manager summaries ready to feed payroll systems.

### Impact
Gave small-business owners verifiable staff attendance tracking with zero proprietary hardware overhead.`,
    thumbnailUrl: "/images/salvaged/iphone-multiple-screens-mockup.png",
    isFeatured: true,
    sortOrder: 6,
  },
  {
    slug: "ronnie-royal-college",
    title: "Ronnie Royal College",
    category: "Education & Institutional Web",
    summary:
      "Institutional web platform and digital admissions gateway built for Ronnie Royal College, streamlining parent inquiries, academic calendars, and campus communications.",
    stackTags: ["TypeScript", "React", "Responsive UI", "SEO"],
    liveUrl: null,
    repoUrl: "https://github.com/gentlemiles/ronnie-royal-college",
    caseStudyMd: `### Challenge
Modern schools require an authoritative, fast-loading digital presence where prospective parents can inspect curricula, admissions timelines, and contact channels cleanly on mobile.

### Architecture & Execution
Delivered a structured institutional web platform featuring clear academic divisions, parent inquiry capture, and accessible mobile navigation.

### Impact
Elevated institutional credibility and modernized prospective parent onboarding.`,
    thumbnailUrl: "/images/salvaged/clean-browser-mockup.png",
    isFeatured: false,
    sortOrder: 7,
  },
  {
    slug: "ayo-cross",
    title: "Ayo Cross",
    category: "Interactive Web Experience",
    summary:
      "Lean, high-responsiveness web application crafted with pure semantic markup and crisp interactive game/interface logic for zero-overhead loading.",
    stackTags: ["HTML5", "CSS3", "JavaScript", "Interactive UI"],
    liveUrl: null,
    repoUrl: "https://github.com/gentlemiles/ayo-cross",
    caseStudyMd: `### Challenge
Deliver a responsive, culturally grounded interactive browser experience with instant load times even over constrained mobile connections.

### Architecture & Execution
Crafted with minimal bundle footprint, responsive touch controls, and clean state transitions requiring zero heavy runtime dependencies.

### Impact
Instant first paint and smooth interaction across desktop and low-end mobile browsers.`,
    thumbnailUrl: "/images/salvaged/ipad-pro-mockup.png",
    isFeatured: false,
    sortOrder: 8,
  },
  {
    slug: "rcf-digital-portal",
    title: "RCF Digital Portal",
    category: "Community & Event Platform",
    summary:
      "JavaScript-powered community hub supporting event announcements, member coordination, media archives, and outreach registration.",
    stackTags: ["JavaScript", "Web Platform", "Responsive UI", "Community"],
    liveUrl: null,
    repoUrl: "https://github.com/gentlemiles/RCF",
    caseStudyMd: `### Challenge
Large student and community fellowships need a reliable central web portal for program schedules, media resources, and newcomer coordination.

### Architecture & Execution
Developed a clean JavaScript web portal structured around fast schedule lookup, mobile readability, and low-maintenance content updates.

### Impact
Streamlined community announcements and centralized digital touchpoints for members.`,
    thumbnailUrl: "/images/salvaged/iphone-multiple-screens-mockup.png",
    isFeatured: false,
    sortOrder: 9,
  },
];
