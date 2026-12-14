import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// =============================================================================
// Enums
// =============================================================================

export const adminRoleEnum = pgEnum("admin_role", ["SUPER_ADMIN", "OPS_ADMIN", "EDITOR"]);

export const productTypeEnum = pgEnum("product_type", ["GADGET", "AUTOMOBILE"]);

export const productAvailabilityEnum = pgEnum("product_availability", [
  "IN_STOCK",
  "PRE_ORDER",
  "PRE_ORDER_ONLY",
  "OUT_OF_STOCK",
]);

export const orderTypeEnum = pgEnum("order_type", [
  "IN_STOCK_GADGET",
  "PRE_ORDER_GADGET",
  "MIXED_GADGET",
]);

export const deliveryMethodEnum = pgEnum("delivery_method", [
  "ABUJA_HUB_PICKUP",
  "ABUJA_EXPRESS_DISPATCH",
  "NATIONWIDE_LOGISTICS",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "PENDING_DEPOSIT",
  "DEPOSIT_CONFIRMED",
  "PAID_IN_FULL",
  "FAILED",
  "REFUNDED",
]);

export const fulfillmentStatusEnum = pgEnum("fulfillment_status", [
  "PENDING_DEPOSIT",
  "DEPOSIT_CONFIRMED",
  "IN_TRANSIT",
  "READY_IN_ABUJA",
  "DELIVERED",
  "CANCELLED",
]);

export const inquiryVerticalEnum = pgEnum("inquiry_vertical", [
  "AUTO_CONCIERGE",
  "IT_SOLUTIONS",
  "DRONE_BOOKING",
  "PORTFOLIO_QUOTE",
  "DATACENTER_WAITLIST",
]);

export const inquiryStatusEnum = pgEnum("inquiry_status", [
  "NEW",
  "IN_REVIEW",
  "QUOTED",
  "SCHEDULED",
  "WON",
  "ARCHIVED",
]);

// =============================================================================
// Shared JSONB Types
// =============================================================================

export interface ProductSpecs {
  summary?: string;
  highlights?: string[];
  // Gadget variants
  storageOptions?: string[];
  ramOptions?: string[];
  colorOptions?: string[];
  warranty?: string;
  // Automobile sourcing fields
  year?: number;
  trim?: string;
  engine?: string;
  transmission?: string;
  mileageEst?: string;
  portClearingEst?: string;
  originMarket?: string;
}

export interface OrderLineItem {
  productId: string;
  sku: string;
  title: string;
  quantity: number;
  availability: "IN_STOCK" | "PRE_ORDER";
  selectedVariant?: {
    storage?: string;
    ram?: string;
    color?: string;
  };
  unitPriceNgn: number;
  lineTotalNgn: number;
  depositRequiredNgn: number;
}

// =============================================================================
// 1. Better Auth + Protected Admin Operations Tables
// =============================================================================

export const adminUsers = pgTable("admin_users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: adminRoleEnum("role").notNull().default("OPS_ADMIN"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("admin_sessions_user_id_idx").on(table.userId)]
);

export const adminAccounts = pgTable(
  "admin_accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("admin_accounts_user_id_idx").on(table.userId)]
);

export const adminVerifications = pgTable("admin_verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// =============================================================================
// 2. Global Store Settings & Live FX Control Table
// =============================================================================

export const storeSettings = pgTable("store_settings", {
  id: integer("id").primaryKey().default(1),
  usdToNgnRate: numeric("usd_to_ngn_rate", { precision: 12, scale: 2 })
    .notNull()
    .default("1400.00"),
  fxMarkupPct: numeric("fx_markup_pct", { precision: 5, scale: 2 })
    .notNull()
    .default("0.00"),
  defaultPreorderDepositPct: integer("default_preorder_deposit_pct")
    .notNull()
    .default(50),
  whatsappPrimary: text("whatsapp_primary").notNull().default("2347071702277"),
  whatsappSecondary: text("whatsapp_secondary").notNull().default("2348026473300"),
  updatedBy: text("updated_by").references(() => adminUsers.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// =============================================================================
// 3. Unified Product Catalog (Gadgets + Strictly Pre-Order-Only Automobiles)
// =============================================================================

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sku: text("sku").notNull().unique(),
    slug: text("slug").notNull().unique(),
    type: productTypeEnum("type").notNull(),
    category: text("category").notNull(),
    brand: text("brand").notNull(),
    title: text("title").notNull(),
    condition: text("condition").notNull().default("Brand New"),
    specsJson: jsonb("specs_json").$type<ProductSpecs>().notNull().default({}),
    priceUsd: numeric("price_usd", { precision: 12, scale: 2 }).notNull(),
    priceNgnOverride: numeric("price_ngn_override", { precision: 14, scale: 2 }),
    availability: productAvailabilityEnum("availability").notNull().default("IN_STOCK"),
    stockQty: integer("stock_qty").notNull().default(0),
    leadTimeDays: integer("lead_time_days").notNull().default(0),
    depositPctOverride: integer("deposit_pct_override"),
    imagesJson: jsonb("images_json").$type<string[]>().notNull().default([]),
    isBestseller: boolean("is_bestseller").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("products_type_category_idx").on(table.type, table.category),
    index("products_availability_active_idx").on(table.availability, table.isActive),
    // HARD DB-LEVEL INVARIANT: Automobiles may NEVER be marked IN_STOCK or hold cartable stockQty > 0
    check(
      "automobile_preorder_only_chk",
      sql`${table.type} <> 'AUTOMOBILE' OR (${table.availability} IN ('PRE_ORDER_ONLY', 'OUT_OF_STOCK') AND ${table.stockQty} = 0)`
    ),
  ]
);

// =============================================================================
// 4. Gadget Orders & Pre-Order Deposits (Paystack + WhatsApp Fallback)
// =============================================================================

export const ordersAndPreorders = pgTable(
  "orders_and_preorders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reference: text("reference").notNull().unique(),
    orderType: orderTypeEnum("order_type").notNull(),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    deliveryMethod: deliveryMethodEnum("delivery_method").notNull(),
    deliveryState: text("delivery_state").notNull().default("FCT Abuja"),
    deliveryAddress: text("delivery_address"),
    itemsJson: jsonb("items_json").$type<OrderLineItem[]>().notNull(),
    fxRateSnapshot: numeric("fx_rate_snapshot", { precision: 12, scale: 2 }).notNull(),
    depositAmountNgn: numeric("deposit_amount_ngn", { precision: 14, scale: 2 }).notNull(),
    balanceAmountNgn: numeric("balance_amount_ngn", { precision: 14, scale: 2 }).notNull(),
    totalAmountNgn: numeric("total_amount_ngn", { precision: 14, scale: 2 }).notNull(),
    paymentProvider: text("payment_provider").notNull().default("PAYSTACK"),
    paystackReference: text("paystack_reference"),
    paymentStatus: paymentStatusEnum("payment_status").notNull().default("PENDING_DEPOSIT"),
    fulfillmentStatus: fulfillmentStatusEnum("fulfillment_status")
      .notNull()
      .default("PENDING_DEPOSIT"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("orders_fulfillment_status_idx").on(table.fulfillmentStatus),
    index("orders_created_at_idx").on(table.createdAt),
  ]
);

// =============================================================================
// 5. Unified Service Inquiries & Concierge Pipeline
// =============================================================================

export const serviceInquiries = pgTable(
  "service_inquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reference: text("reference").notNull().unique(),
    vertical: inquiryVerticalEnum("vertical").notNull(),
    customerName: text("customer_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    organization: text("organization"),
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    payloadJson: jsonb("payload_json").$type<Record<string, unknown>>().notNull(),
    status: inquiryStatusEnum("status").notNull().default("NEW"),
    adminNotes: text("admin_notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("inquiries_vertical_status_idx").on(table.vertical, table.status),
    index("inquiries_created_at_idx").on(table.createdAt),
  ]
);

// =============================================================================
// 6. Portfolio Projects (Database-Driven & Editable in /admin)
// =============================================================================

export const portfolioProjects = pgTable(
  "portfolio_projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    summary: text("summary").notNull(),
    stackTags: jsonb("stack_tags").$type<string[]>().notNull().default([]),
    liveUrl: text("live_url"),
    repoUrl: text("repo_url"),
    caseStudyMd: text("case_study_md").notNull(),
    thumbnailUrl: text("thumbnail_url").notNull(),
    isFeatured: boolean("is_featured").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("portfolio_sort_order_idx").on(table.sortOrder)]
);

// =============================================================================
// Exported Schema Bundle & Row Types
// =============================================================================

export type AdminUser = typeof adminUsers.$inferSelect;
export type StoreSettings = typeof storeSettings.$inferSelect;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type OrderAndPreorder = typeof ordersAndPreorders.$inferSelect;
export type ServiceInquiry = typeof serviceInquiries.$inferSelect;
export type PortfolioProject = typeof portfolioProjects.$inferSelect;
