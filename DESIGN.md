---
version: 1.0.0
name: Yggdrasil-Technologies-Design-System
adapted_from: clickhouse/DESIGN.md (awesome-design-md, MIT License)
company: Yggdrasil Technologies Ltd (RC 9111368)
archetype: The Magician — Sovereign African Digital Infrastructure
signature_motif: Circuit Root (organic root geometry intersecting PCB traces)
palette_mode_default: YGGDRASIL_ELECTRIC_YELLOW
---

# Yggdrasil Technologies Ltd — DESIGN.md (Single Source of Truth)

> Adapted from the ClickHouse design specification (MIT License, `awesome-design-md`) and fused with Yggdrasil Technologies' **Circuit Root** identity, architectural inset dark-canvas framing, and Nigerian-bandwidth performance discipline. Every UI component, page, layout, and stylesheet MUST strictly adhere to the tokens and rules below.

---

## 1. Visual Theme & Atmosphere

Yggdrasil Technologies operates as a **high-voltage sovereign technology flagship** spanning hardware commerce, pre-order automobile concierge, enterprise engineering, aerial cinematography, founder portfolio craft, and Africa-first datacenter infrastructure.

The atmosphere is **architectural dark luxury with industrial telemetry precision**:
- **Obsidian Canvas (`#09090B`)** anchors every viewport with zero soft-SaaS gradients or muddy gray washes.
- **Electric Yellow (`#FACC15` / `#FFD60A`)** functions as singular high-voltage signal energy—used sparingly for primary actions, active route indicators, FX/telemetry callouts, Circuit Root vector traces, and intentional high-contrast split CTA blocks.
- **Framed Inset Architecture:** Major hero canvases and editorial surfaces sit inside rounded architectural dark frames bordered by razor-sharp `1px` hairlines (`#27272A`) with subtle top-edge specular illumination—never muddy drop shadows.
- **No Atmospheric Clutter:** Depth comes from crisp surface stepping (`#09090B` → `#111113` → `#18181B` → `#222226`), typographic scale, negative display tracking, and purposeful motion rather than blurred purple/indigo blobs.

---

## 2. Color Palette & Semantic Roles

| Token | CSS Variable | Hex / Value | Role |
| :--- | :--- | :--- | :--- |
| **Canvas** | `--color-canvas` | `#09090B` | Primary Obsidian viewport floor |
| **Surface Soft** | `--color-surface-soft` | `#111113` | Architectural inset frames, navbar glass, banded panels |
| **Surface Card** | `--color-surface-card` | `#161619` | Product tiles, spec drawers, code/telemetry blocks, admin cards |
| **Surface Elevated** | `--color-surface-elevated` | `#1F1F24` | Nested controls, hover surfaces, active tab fills, modals |
| **Hairline** | `--color-hairline` | `#27272A` | Standard `1px` structural borders and dividers |
| **Hairline Strong** | `--color-hairline-strong` | `#3F3F46` | Emphasized input borders, active frame edges |
| **Primary (Electric Yellow)** | `--color-accent` | `#FACC15` | Signature brand voltage: primary CTAs, focus rings, key telemetry |
| **Primary High-Voltage** | `--color-accent-bright` | `#FFD60A` | Hover highlight, active pulse nodes, Circuit Root highlights |
| **Primary Active / Pressed** | `--color-accent-active` | `#EAB308` | Active press state on yellow buttons |
| **Primary Muted Tint** | `--color-accent-tint` | `rgba(250, 204, 21, 0.12)` | Subtle badge fill, active nav pill tint, focus halo |
| **On Primary** | `--color-on-accent` | `#09090B` | High-contrast obsidian ink on Electric Yellow (`> 12:1` AAA) |
| **Ink Primary (Alabaster)** | `--color-ink` | `#F4F4F5` | Headlines, primary labels, active nav links (`> 17:1` AAA) |
| **Ink Body** | `--color-ink-body` | `#D4D4D8` | Running body copy (`> 12:1` AAA) |
| **Ink Muted** | `--color-ink-muted` | `#A1A1AA` | Secondary descriptions, metadata, table headers (`> 7:1` AAA) |
| **Ink Subtle** | `--color-ink-subtle` | `#71717A` | Fine print, inactive icon strokes, disabled captions |
| **Status Success** | `--color-success` | `#22C55E` | `IN_STOCK` badges, verified telemetry, paid orders |
| **Status Warning** | `--color-warning` | `#F59E0B` | `PRE_ORDER` / `PRE_ORDER_ONLY` badges, pending deposits |
| **Status Danger** | `--color-danger` | `#EF4444` | Form errors, `OUT_OF_STOCK`, destructive admin actions |

### Controlled Route Override (`[PORTFOLIO_PALETTE_MODE]`)
- **Default (`YGGDRASIL_ELECTRIC_YELLOW`):** All routes—including `/portfolio`—use `--color-accent: #FACC15`.
- **Optional Override (`REFERENCE_ORANGE`):** Scoped exclusively to `<div data-palette="reference-orange">` on `/portfolio`, shifting `--color-accent` to `#FF5A1F` while keeping Obsidian surfaces and typography identical.

---

## 3. Typography Rules

Loaded via `next/font/google` for zero external render-blocking requests:
- **Display Font (`--font-display`):** `Space Grotesk` (weights `500`, `600`, `700`) — geometric, engineered character for headlines, hero kinetic sequence, pricing totals, and stat callouts.
- **Body & UI Font (`--font-sans`):** `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`) — ultra-legible editorial sans for product copy, forms, modals, and case studies.
- **Monospace Telemetry Font (`--font-mono`):** `JetBrains Mono` (weights `400`, `500`, `600`) — FX conversion rates (`₦` / `$`), SKUs, vehicle specs, admin data tables, `Cmd+K` hints, and datacenter latency/power metrics.

| Role | Size (Desktop → Mobile) | Font | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-xl` | `clamp(2.5rem, 6vw, 4.75rem)` | Space Grotesk | `700` | `1.02` | `-0.035em` |
| `display-lg` | `clamp(2rem, 4.2vw, 3.5rem)` | Space Grotesk | `700` | `1.08` | `-0.03em` |
| `display-md` | `clamp(1.625rem, 3vw, 2.5rem)` | Space Grotesk | `700` | `1.14` | `-0.025em` |
| `title-lg` | `1.5rem` (`24px`) | Space Grotesk | `600` | `1.25` | `-0.015em` |
| `title-md` | `1.125rem` (`18px`) | Plus Jakarta Sans | `600` | `1.35` | `-0.01em` |
| `stat-display` | `clamp(2.25rem, 4vw, 3.5rem)` | Space Grotesk | `700` | `1.0` | `-0.03em` |
| `body-lg` | `1.0625rem` (`17px`) | Plus Jakarta Sans | `400` | `1.6` | `0` |
| `body-md` | `0.9375rem` (`15px`) | Plus Jakarta Sans | `400` | `1.6` | `0` |
| `body-sm` | `0.875rem` (`14px`) | Plus Jakarta Sans | `400` | `1.5` | `0` |
| `eyebrow` | `0.75rem` (`12px`) | JetBrains Mono | `500` | `1.3` | `0.14em` uppercase |
| `mono-data` | `0.8125rem` (`13px`) | JetBrains Mono | `500` | `1.45` | `0` (`tabular-nums`) |

---

## 4. Layout Principles, Spacing & Radii

- **Base Grid:** `4px` base unit; max content width `1280px` (`max-w-7xl`) with equal responsive edge padding (`px-4 sm:px-6 lg:px-8`).
- **Architectural Inset Frame:** Primary hero/editorial sections may sit inside a framed surface (`bg-surface-soft border border-hairline rounded-2xl`) with an optional left vertical social/section rail on `lg+` viewports.
- **Vertical Section Rhythm:** `py-16 md:py-24` (`64px`–`96px`) separating distinct narrative bands. Alternate surface tone (`canvas` → `surface-soft` → `surface-card` → high-contrast `accent` CTA split) rather than stacking identical flat grids.
- **Border Radius Scale:**
  - `rounded-sm` (`4px`): Inline technical tags, keyboard shortcut chips (`⌘K`)
  - `rounded-md` (`8px`): Primary/secondary buttons, text inputs, select controls
  - `rounded-xl` (`12px`): Product cards, inquiry cards, telemetry panels
  - `rounded-2xl` (`16px`): Architectural inset viewport frames, high-contrast quote cards, drawers
  - `rounded-full`: Status pills (`IN STOCK`, `PRE-ORDER ONLY`), circular icon triggers

---

## 5. Component & State Completeness Contract

Every interactive element and async view MUST implement complete visual and accessible states:

| Element | Default | Hover | Focus-Visible | Active | Disabled |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary Button** | `bg-accent text-on-accent font-semibold` | `bg-accent-bright -translate-y-px` | `ring-2 ring-accent ring-offset-2 ring-offset-canvas` | `bg-accent-active scale-[0.98]` | `bg-accent/25 text-ink-subtle cursor-not-allowed` |
| **Secondary Button** | `bg-surface-card border border-hairline text-ink` | `bg-surface-elevated border-hairline-strong` | `ring-2 ring-accent ring-offset-2 ring-offset-canvas` | `scale-[0.98]` | `opacity-45 cursor-not-allowed` |
| **Ghost / Nav Link** | `text-ink-muted` | `text-ink` | `ring-2 ring-accent rounded-md` | `text-accent` | `opacity-40 pointer-events-none` |
| **Input / Select** | `bg-surface-card border border-hairline text-ink min-h-[44px]` | `border-hairline-strong` | `border-accent ring-2 ring-accent/25 outline-none` | — | `opacity-50 bg-surface-soft cursor-not-allowed` |

- **Touch Targets:** Minimum `44×44px` hit areas on all mobile buttons, nav triggers, cart controls, and form fields.
- **Async States:** Always render geometry-matched skeletons (`loading`), actionable zero-result panels (`empty`), and human-readable recovery messages (`error`).

---

## 6. Elevation, Motion & 3D Engineering Guardrails

- **Elevation:** Zero heavy blur drop-shadows. Use `1px` crisp borders (`border-hairline`) and specular top-border light lines (`before:bg-gradient-to-r before:from-transparent before:via-white/15 before:to-transparent`).
- **Motion Craft (Framer Motion + Lenis):**
  - Spring physics drawers & tab indicators (`layoutId` spring `{ stiffness: 380, damping: 32 }`).
  - Staggered clip-path mask reveals (`cubic-bezier(0.22, 1, 0.36, 1)`).
  - Subtle magnetic CTAs (`<= 8px` displacement, pointer-fine desktop only).
  - Mandatory `prefers-reduced-motion` bypass for Lenis, Framer Motion, and kinetic loops.
- **3D Engine (`R3F_LIGHTWEIGHT`):**
  - Strictly lazy-loaded (`next/dynamic` with `ssr: false`).
  - Pauses rendering off-screen via `IntersectionObserver` (`frameloop={isVisible ? "always" : "demand"}`).
  - Clamped DPR (`dpr={[1, 1.5]}` desktop, `1` mobile) and automatic crisp SVG/Canvas fallback when WebGL is unsupported or `prefers-reduced-motion` is enabled.

---

## 7. Non-Negotiable Anti-Slop Rules

1. **Zero** purple/indigo/blue SaaS gradients or glowing violet backgrounds.
2. **Zero** emojis (`🚀`, `✨`, `🔥`, etc.) anywhere in UI chrome—use `lucide-react` or custom Circuit Root SVGs exclusively.
3. **Zero** `Lorem ipsum` or generic dummy names.
4. **Public Navigation Order (Immutable):** `Shop` (`/`) → `IT Solutions` (`/solutions`) → `Drones` (`/drones`) → `Portfolio` (`/portfolio`) → `Datacenter` (`/datacenter`). `/admin` MUST NEVER appear in public navigation.
5. **Automobile Concierge Rule:** Vehicles ALWAYS display `PRE-ORDER ONLY` and route exclusively to the sourcing concierge drawer—never instant cart checkout.
