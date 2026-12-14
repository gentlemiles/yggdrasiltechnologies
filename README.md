# Yggdrasil Technologies Ltd (RC 9111368)

Flagship full-stack web application for **Yggdrasil Technologies Ltd**, headquartered in Gwarinpa, Abuja, Nigeria — replacing the legacy Hostinger AI Website Builder page at `https://yggdrasiltechnologies.com/`.

## Public & Internal Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Dual-mode E-Commerce Hub: Gadgets Store (In-Stock & Pre-Order + dynamic ₦/$ FX) & strictly `PRE_ORDER_ONLY` Automobile Concierge |
| `/solutions` | Full-Stack Web, Mobile App & Enterprise IT Consultancy + interactive Scope & Quote Builder |
| `/drones` | Commercial Drone Videography, Aerial Survey & Flight Booking |
| `/portfolio` | Founder & Studio Portfolio featuring kinetic motion hero, 3D visual canvas, and database-driven case studies |
| `/datacenter` | Africa-First Yggdrasil Technology Datacenter flagship vision & institutional waitlist (final public nav route) |
| `/admin` | Protected internal operations dashboard (hidden from public navigation; Better Auth session-gated) |

## Technical Stack

- **Framework:** Next.js App Router + React + TypeScript
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lenis smooth scrolling, Lucide React
- **3D Engine:** Lazy-loaded React Three Fiber (`@react-three/fiber` + `@react-three/drei`) with automatic mobile/reduced-motion fallbacks
- **Database:** PostgreSQL (Neon) + Drizzle ORM
- **Auth & Validation:** Better Auth + Zod
- **Payments & Escalation:** Paystack + WhatsApp Business Concierge + Hostinger Webmail SMTP

## Local Development

```bash
pnpm install
cp .env.example .env.local
# Populate DATABASE_URL, BETTER_AUTH_SECRET, and ADMIN_SEED_* in .env.local
pnpm db:push
pnpm db:seed
pnpm dev
```

## Documentation

- [DESIGN.md](./DESIGN.md) — Obsidian Black & Electric Yellow Design System Specification
- [DEPLOYMENT_CUTOVER_RUNBOOK.md](./DEPLOYMENT_CUTOVER_RUNBOOK.md) — GitHub Push, Neon Setup & Hostinger AI Builder Cutover (with Email DNS Protection)

