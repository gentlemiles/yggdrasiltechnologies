export interface NavItem {
  label: string;
  href: string;
  shortDesc: string;
  shortcut: string;
  badge?: string;
}

/**
 * Immutable Public Navigation Order:
 * Shop -> IT Solutions -> Drones -> Portfolio -> Datacenter (EXPLICITLY LAST)
 * NEVER add /admin to this array.
 */
export const PUBLIC_NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Shop",
    href: "/",
    shortDesc: "Gadgets Store & Pre-Order Automobile Concierge",
    shortcut: "G S",
  },
  {
    label: "IT Solutions",
    href: "/solutions",
    shortDesc: "Full-Stack Web, Mobile Apps & Enterprise Consultancy",
    shortcut: "G I",
  },
  {
    label: "Drones",
    href: "/drones",
    shortDesc: "Commercial Aerial Cinematography & Site Documentation",
    shortcut: "G D",
  },
  {
    label: "Portfolio",
    href: "/portfolio",
    shortDesc: "Founder Engineering Craft & Shipped Case Studies",
    shortcut: "G P",
  },
  {
    label: "Datacenter",
    href: "/datacenter",
    shortDesc: "Sovereign Africa-First Compute Infrastructure",
    shortcut: "G C",
    badge: "VISION",
  },
] as const;

export const COMPANY_INFO = {
  legalName: "Yggdrasil Technologies Ltd",
  shortName: "Yggdrasil",
  rcNumber: "RC 9111368",
  hqLocation: "Gwarinpa, Abuja, Nigeria",
  founder: "Jeremiah Ogunkunle",
  email: "yggdrasiltechie@gmail.com",
  whatsappPrimary: process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY || "2347071702277",
  whatsappSecondary: process.env.NEXT_PUBLIC_WHATSAPP_SECONDARY || "2348026473300",
  socials: [
    {
      label: "GitHub",
      handle: "@gentlemiles",
      href: "https://github.com/gentlemiles",
    },
    {
      label: "LinkedIn",
      handle: "Jeremiah Ogunkunle",
      href: "https://www.linkedin.com/in/jeremiah-ogunkunle-1bb77919a",
    },
    {
      label: "X",
      handle: "@gentle_miles",
      href: "https://x.com/gentle_miles",
    },
    {
      label: "Instagram",
      handle: "@lord.oguns",
      href: "https://www.instagram.com/lord.oguns",
    },
  ],
} as const;

export type ThreeEngineMode = "R3F_LIGHTWEIGHT" | "SPLINE_CHARACTER";
export type PortfolioPaletteMode = "YGGDRASIL_ELECTRIC_YELLOW" | "REFERENCE_ORANGE";

export const FEATURE_FLAGS = {
  threeEngineMode: (process.env.NEXT_PUBLIC_3D_ENGINE_MODE as ThreeEngineMode) || "R3F_LIGHTWEIGHT",
  splineSceneUrl: process.env.NEXT_PUBLIC_SPLINE_SCENE_URL || "",
  portfolioPaletteMode:
    (process.env.NEXT_PUBLIC_PORTFOLIO_PALETTE_MODE as PortfolioPaletteMode) ||
    "YGGDRASIL_ELECTRIC_YELLOW",
} as const;

export function buildWhatsAppUrl(message: string, useSecondary = false): string {
  const number = useSecondary ? COMPANY_INFO.whatsappSecondary : COMPANY_INFO.whatsappPrimary;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
