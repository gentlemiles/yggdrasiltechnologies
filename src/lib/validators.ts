import { z } from "zod";

export const storeSettingsUpdateSchema = z.object({
  usdToNgnRate: z.coerce.number().min(100, "FX rate must be at least ₦100").max(25000),
  fxMarkupPct: z.coerce.number().min(0).max(50),
  defaultPreorderDepositPct: z.coerce.number().int().min(10).max(100),
  whatsappPrimary: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, "Enter E.164 digits without + (e.g., 2347071702277)"),
  whatsappSecondary: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, "Enter E.164 digits without + (e.g., 2348026473300)"),
});

export const productSpecsSchema = z.object({
  summary: z.string().optional(),
  highlights: z.array(z.string()).optional(),
  storageOptions: z.array(z.string()).optional(),
  ramOptions: z.array(z.string()).optional(),
  colorOptions: z.array(z.string()).optional(),
  warranty: z.string().optional(),
  year: z.coerce.number().int().min(1995).max(2030).optional(),
  trim: z.string().optional(),
  engine: z.string().optional(),
  transmission: z.string().optional(),
  mileageEst: z.string().optional(),
  portClearingEst: z.string().optional(),
  originMarket: z.string().optional(),
});

export const productUpsertSchema = z
  .object({
    sku: z.string().trim().min(2).max(40),
    slug: z.string().trim().min(2).max(120).optional(),
    type: z.enum(["GADGET", "AUTOMOBILE"]),
    category: z.string().trim().min(2).max(60),
    brand: z.string().trim().min(1).max(60),
    title: z.string().trim().min(3).max(160),
    condition: z.string().trim().min(2).max(60).default("Brand New"),
    specsJson: productSpecsSchema.default({}),
    priceUsd: z.coerce.number().positive("USD price must be greater than 0"),
    priceNgnOverride: z.coerce.number().positive().nullable().optional(),
    availability: z.enum(["IN_STOCK", "PRE_ORDER", "PRE_ORDER_ONLY", "OUT_OF_STOCK"]),
    stockQty: z.coerce.number().int().min(0).default(0),
    leadTimeDays: z.coerce.number().int().min(0).max(180).default(0),
    depositPctOverride: z.coerce.number().int().min(10).max(100).nullable().optional(),
    imagesJson: z.array(z.string().trim().min(1)).default([]),
    isBestseller: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    // HARD POLICY ENFORCEMENT: Automobiles are strictly PRE_ORDER_ONLY or OUT_OF_STOCK
    if (data.type === "AUTOMOBILE") {
      if (data.availability !== "PRE_ORDER_ONLY" && data.availability !== "OUT_OF_STOCK") {
        ctx.addIssue({
          code: "custom",
          path: ["availability"],
          message:
            "Automobile listings are strictly locked to PRE_ORDER_ONLY or OUT_OF_STOCK. Instant stock checkout is prohibited.",
        });
      }
      if (data.stockQty > 0) {
        ctx.addIssue({
          code: "custom",
          path: ["stockQty"],
          message: "Automobile stock quantity must remain 0 under Pre-Order Concierge policy.",
        });
      }
    } else if (data.availability === "PRE_ORDER_ONLY") {
      ctx.addIssue({
        code: "custom",
        path: ["availability"],
        message: "Use IN_STOCK, PRE_ORDER, or OUT_OF_STOCK for gadget listings.",
      });
    }
  });

export const orderCreateSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z.string().trim().min(8, "Valid phone/WhatsApp number is required").max(25),
  email: z.string().trim().email("Valid email address is required"),
  deliveryMethod: z.enum(["ABUJA_HUB_PICKUP", "ABUJA_EXPRESS_DISPATCH", "NATIONWIDE_LOGISTICS"]),
  deliveryState: z.string().trim().min(2).max(60).default("FCT Abuja"),
  deliveryAddress: z.string().trim().max(300).optional(),
  paymentProvider: z.enum(["PAYSTACK", "WHATSAPP_CONCIERGE"]).default("PAYSTACK"),
  notes: z.string().trim().max(600).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        sku: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(20),
        selectedVariant: z
          .object({
            storage: z.string().optional(),
            ram: z.string().optional(),
            color: z.string().optional(),
          })
          .optional(),
      })
    )
    .min(1, "Your cart is empty"),
});

export const orderAdminPatchSchema = z.object({
  paymentStatus: z
    .enum(["PENDING_DEPOSIT", "DEPOSIT_CONFIRMED", "PAID_IN_FULL", "FAILED", "REFUNDED"])
    .optional(),
  fulfillmentStatus: z
    .enum([
      "PENDING_DEPOSIT",
      "DEPOSIT_CONFIRMED",
      "IN_TRANSIT",
      "READY_IN_ABUJA",
      "DELIVERED",
      "CANCELLED",
    ])
    .optional(),
  notes: z.string().max(1000).optional(),
});

export const serviceInquiryCreateSchema = z.object({
  vertical: z.enum([
    "AUTO_CONCIERGE",
    "IT_SOLUTIONS",
    "DRONE_BOOKING",
    "PORTFOLIO_QUOTE",
    "DATACENTER_WAITLIST",
  ]),
  customerName: z.string().trim().min(2, "Your name is required").max(120),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(8, "Phone / WhatsApp number is required").max(25),
  organization: z.string().trim().max(120).optional(),
  productId: z.string().uuid().optional().nullable(),
  payloadJson: z.record(z.string(), z.unknown()).default({}),
});

export const inquiryAdminPatchSchema = z.object({
  status: z.enum(["NEW", "IN_REVIEW", "QUOTED", "SCHEDULED", "WON", "ARCHIVED"]).optional(),
  adminNotes: z.string().max(2000).optional(),
});

export const portfolioProjectUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(120).optional(),
  title: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(500),
  stackTags: z.array(z.string().trim().min(1)).min(1),
  liveUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  repoUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  caseStudyMd: z.string().trim().min(20).max(8000),
  thumbnailUrl: z.string().trim().min(1),
  isFeatured: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});
