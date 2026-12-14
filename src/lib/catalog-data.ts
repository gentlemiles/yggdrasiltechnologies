import fs from "node:fs";
import path from "node:path";
import { asc, eq } from "drizzle-orm";
import { getDb, portfolioProjects, products, storeSettings, type ProductSpecs } from "@/db";
import { computeProductPrice } from "@/lib/pricing";
import { COMPANY_INFO } from "@/lib/site-config";
import { PORTFOLIO_SEED_PROJECTS } from "@/lib/portfolio-seed-data";

export interface StoreSettingsDTO {
  usdToNgnRate: number;
  fxMarkupPct: number;
  defaultPreorderDepositPct: number;
  whatsappPrimary: string;
  whatsappSecondary: string;
  updatedAt: string;
}

export interface CatalogProductDTO {
  id: string;
  sku: string;
  slug: string;
  type: "GADGET" | "AUTOMOBILE";
  category: string;
  brand: string;
  title: string;
  condition: string;
  specsJson: ProductSpecs;
  priceUsd: number;
  priceNgnOverride: number | null;
  computedNgn: number;
  computedUsd: number;
  availability: "IN_STOCK" | "PRE_ORDER" | "PRE_ORDER_ONLY" | "OUT_OF_STOCK";
  stockQty: number;
  leadTimeDays: number;
  depositPct: number;
  imagesJson: string[];
  isBestseller: boolean;
  isActive: boolean;
}

export interface ParsedSeedProduct {
  sku: string;
  slug: string;
  type: "GADGET" | "AUTOMOBILE";
  category: string;
  brand: string;
  title: string;
  condition: string;
  specsJson: ProductSpecs;
  priceUsd: string;
  priceNgnOverride: string | null;
  availability: "IN_STOCK" | "PRE_ORDER" | "PRE_ORDER_ONLY" | "OUT_OF_STOCK";
  stockQty: number;
  leadTimeDays: number;
  depositPctOverride: number | null;
  imagesJson: string[];
  isBestseller: boolean;
  isActive: boolean;
}

export const INITIAL_FX_RATE = Number(process.env.INITIAL_USD_TO_NGN_RATE || 1400);

// Selected flagship SKUs configured as Pre-Order by default so both In-Stock and Pre-Order pipelines are live immediately
const PRE_ORDER_GADGET_SKUS = new Set([
  "GAD-001", // iPhone 15 Pro Max 256GB
  "GAD-006", // Samsung Galaxy S24 Ultra 256GB
  "GAD-017", // Apple MacBook Air M3 13-inch
  "GAD-023", // Dell XPS 13 Core i7
  "GAD-026", // ASUS TUF Gaming F15 RTX 4060
  "GAD-031", // EcoFlow RIVER 2 Pro
  "GAD-040", // Apple Watch Series 9
  "GAD-041", // Starlink Standard Kit (Gen 3)
  "GAD-045", // Sony PlayStation 5 Slim
]);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeGadgetCategory(rawSubcategory: string): string {
  if (rawSubcategory === "Smartphones") return "Phones";
  return rawSubcategory;
}

function deriveGadgetSpecs(title: string, rawSpecs: string, category: string): ProductSpecs {
  const highlights = rawSpecs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const specs: ProductSpecs = {
    summary: rawSpecs,
    highlights,
    warranty: "Yggdrasil Verified Hardware Warranty",
  };

  if (category === "Phones" || category === "Tablets") {
    const detectedStorage = title.match(/\b(64GB|128GB|256GB|512GB|1TB)\b/i)?.[1]?.toUpperCase();
    specs.storageOptions = detectedStorage
      ? Array.from(new Set([detectedStorage, detectedStorage === "128GB" ? "256GB" : "512GB"]))
      : ["128GB", "256GB"];
    specs.colorOptions = ["Obsidian Black", "Titanium Gray", "Silver"];
  } else if (category === "Laptops") {
    const detectedRam = rawSpecs.match(/\b(8GB|16GB|32GB)\s*RAM/i)?.[1]?.toUpperCase();
    const detectedSsd = rawSpecs.match(/\b(256GB|512GB|1TB)\s*(?:NVMe\s*)?SSD/i)?.[1]?.toUpperCase();
    specs.ramOptions = detectedRam ? Array.from(new Set([detectedRam, "16GB", "32GB"])) : ["8GB", "16GB"];
    specs.storageOptions = detectedSsd ? Array.from(new Set([detectedSsd, "512GB", "1TB"])) : ["256GB", "512GB"];
    specs.colorOptions = ["Space Black", "Midnight", "Silver"];
  } else if (category === "Gaming Consoles") {
    specs.storageOptions = ["500GB", "1TB SSD"];
    specs.colorOptions = ["Matte Obsidian", "Glacier White"];
  }

  return specs;
}

function deriveCarSpecs(title: string, rawSpecs: string, condition: string): ProductSpecs {
  const highlights = rawSpecs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const yearMatch = title.match(/\b(20\d{2})\b/);
  const year = yearMatch ? Number(yearMatch[1]) : 2018;
  const trimTokens = title.replace(/\b20\d{2}\b/, "").trim().split(" ");
  const trim = trimTokens[trimTokens.length - 1] || "Executive";

  const isBrandNew = condition.toLowerCase().includes("brand new");
  const isLocal = condition.toLowerCase().includes("nigerian");

  return {
    summary: rawSpecs,
    highlights,
    year,
    trim,
    engine: highlights[0] || "2.5L 4-Cyl",
    transmission: highlights.find((h) => /auto|manual|awd|4wd|4matic/i.test(h)) || "Automatic",
    mileageEst: isBrandNew ? "0 km (Factory Delivery)" : isLocal ? "65,000 – 95,000 km" : "42,000 – 78,000 mi (Verified VIN)",
    portClearingEst: isLocal ? "5–10 Days (Inspection & Transfer)" : "35–45 Days (Tin Can / Lagos → Abuja)",
    originMarket: isBrandNew ? "Authorized GCC / Direct Export" : isLocal ? "Verified Abuja / Lagos Fleet" : "US / Canada Auction & Dealership Network",
  };
}

let cachedParsedProducts: ParsedSeedProduct[] | null = null;

export function loadSeedProductsFromCsv(baseFxRate = INITIAL_FX_RATE): ParsedSeedProduct[] {
  if (cachedParsedProducts && baseFxRate === INITIAL_FX_RATE) {
    return cachedParsedProducts;
  }

  const csvPath = path.join(process.cwd(), "data", "catalog-bestsellers.csv");
  if (!fs.existsSync(csvPath)) {
    return [];
  }

  const content = fs.readFileSync(csvPath, "utf8");
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: ParsedSeedProduct[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 11) continue;

    const [
      sku,
      rawCategory,
      rawSubcategory,
      brand,
      itemName,
      condition,
      keySpecs,
      rawPriceNgn,
      ,
      rawStockQty,
      rawIsBestseller,
    ] = cols;

    const isCar = rawCategory.toLowerCase() === "cars" || sku.startsWith("CAR-");
    const priceNgn = Number(rawPriceNgn) || 0;
    const derivedUsd = Number((priceNgn / baseFxRate).toFixed(2));
    const isBestseller = rawIsBestseller.toLowerCase() === "true";

    if (isCar) {
      // HARD POLICY ENFORCEMENT: Cars NEVER carry IN_STOCK or stockQty > 0
      rows.push({
        sku,
        slug: slugify(`${sku}-${itemName}`),
        type: "AUTOMOBILE",
        category: rawSubcategory,
        brand,
        title: itemName,
        condition,
        specsJson: deriveCarSpecs(itemName, keySpecs, condition),
        priceUsd: derivedUsd.toFixed(2),
        priceNgnOverride: null,
        availability: "PRE_ORDER_ONLY",
        stockQty: 0,
        leadTimeDays: condition.toLowerCase().includes("nigerian") ? 10 : 40,
        depositPctOverride: 40,
        imagesJson: [],
        isBestseller,
        isActive: true,
      });
    } else {
      const normalizedCat = normalizeGadgetCategory(rawSubcategory);
      const isPreOrder = PRE_ORDER_GADGET_SKUS.has(sku);
      const stockQty = isPreOrder ? 0 : Math.max(1, Number(rawStockQty) || 5);

      rows.push({
        sku,
        slug: slugify(`${sku}-${itemName}`),
        type: "GADGET",
        category: normalizedCat,
        brand,
        title: itemName,
        condition,
        specsJson: deriveGadgetSpecs(itemName, keySpecs, normalizedCat),
        priceUsd: derivedUsd.toFixed(2),
        priceNgnOverride: null,
        availability: isPreOrder ? "PRE_ORDER" : "IN_STOCK",
        stockQty,
        leadTimeDays: isPreOrder ? 10 : 0,
        depositPctOverride: null,
        imagesJson: [],
        isBestseller,
        isActive: true,
      });
    }
  }

  if (baseFxRate === INITIAL_FX_RATE) {
    cachedParsedProducts = rows;
  }
  return rows;
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && !url.includes("REPLACE_PASSWORD") && !url.includes("ep-example"));
}

export function getDefaultStoreSettings(): StoreSettingsDTO {
  return {
    usdToNgnRate: INITIAL_FX_RATE,
    fxMarkupPct: 0,
    defaultPreorderDepositPct: Number(process.env.DEFAULT_PREORDER_DEPOSIT_PCT || 50),
    whatsappPrimary: COMPANY_INFO.whatsappPrimary,
    whatsappSecondary: COMPANY_INFO.whatsappSecondary,
    updatedAt: new Date().toISOString(),
  };
}

function hydrateProductDTO(
  row: {
    id: string;
    sku: string;
    slug: string;
    type: "GADGET" | "AUTOMOBILE";
    category: string;
    brand: string;
    title: string;
    condition: string;
    specsJson: ProductSpecs;
    priceUsd: string | number;
    priceNgnOverride: string | number | null;
    availability: "IN_STOCK" | "PRE_ORDER" | "PRE_ORDER_ONLY" | "OUT_OF_STOCK";
    stockQty: number;
    leadTimeDays: number;
    depositPctOverride: number | null;
    imagesJson: string[];
    isBestseller: boolean;
    isActive: boolean;
  },
  settings: StoreSettingsDTO
): CatalogProductDTO {
  const priceUsd = Number(row.priceUsd);
  const priceNgnOverride = row.priceNgnOverride != null ? Number(row.priceNgnOverride) : null;
  const computed = computeProductPrice({
    priceUsd,
    priceNgnOverride,
    usdToNgnRate: settings.usdToNgnRate,
    fxMarkupPct: settings.fxMarkupPct,
  });

  // Defensive automobile invariant even on read
  const safeAvailability =
    row.type === "AUTOMOBILE" && row.availability !== "OUT_OF_STOCK"
      ? "PRE_ORDER_ONLY"
      : row.availability;

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    type: row.type,
    category: row.category,
    brand: row.brand,
    title: row.title,
    condition: row.condition,
    specsJson: row.specsJson || {},
    priceUsd,
    priceNgnOverride,
    computedNgn: computed.ngn,
    computedUsd: computed.usd,
    availability: safeAvailability,
    stockQty: row.type === "AUTOMOBILE" ? 0 : row.stockQty,
    leadTimeDays: row.leadTimeDays,
    depositPct: row.depositPctOverride ?? settings.defaultPreorderDepositPct,
    imagesJson: row.imagesJson || [],
    isBestseller: row.isBestseller,
    isActive: row.isActive,
  };
}

/**
 * Loads live catalog + FX settings from Neon PostgreSQL when configured and seeded,
 * seamlessly falling back to the 100-item Nigerian Bestsellers CSV in staging/preview mode.
 */
export async function getLiveCatalogSnapshot(): Promise<{
  source: "DATABASE" | "CSV_FALLBACK";
  settings: StoreSettingsDTO;
  gadgets: CatalogProductDTO[];
  automobiles: CatalogProductDTO[];
}> {
  const fallbackSettings = getDefaultStoreSettings();

  if (isDatabaseConfigured()) {
    try {
      const db = getDb();
      const [settingsRow] = await db
        .select()
        .from(storeSettings)
        .where(eq(storeSettings.id, 1))
        .limit(1);

      const activeSettings: StoreSettingsDTO = settingsRow
        ? {
            usdToNgnRate: Number(settingsRow.usdToNgnRate),
            fxMarkupPct: Number(settingsRow.fxMarkupPct),
            defaultPreorderDepositPct: settingsRow.defaultPreorderDepositPct,
            whatsappPrimary: settingsRow.whatsappPrimary,
            whatsappSecondary: settingsRow.whatsappSecondary,
            updatedAt: settingsRow.updatedAt.toISOString(),
          }
        : fallbackSettings;

      const dbRows = await db
        .select()
        .from(products)
        .where(eq(products.isActive, true))
        .orderBy(asc(products.sku));

      if (dbRows.length > 0) {
        const hydrated = dbRows.map((r) => hydrateProductDTO(r, activeSettings));
        return {
          source: "DATABASE",
          settings: activeSettings,
          gadgets: hydrated.filter((p) => p.type === "GADGET"),
          automobiles: hydrated.filter((p) => p.type === "AUTOMOBILE"),
        };
      }
    } catch {
      // Gracefully degrade to CSV fallback if Neon is unreachable or not pushed yet
    }
  }

  const csvRows = loadSeedProductsFromCsv(fallbackSettings.usdToNgnRate);
  const hydratedFallback = csvRows.map((r) =>
    hydrateProductDTO(
      {
        ...r,
        id: `csv-${r.sku.toLowerCase()}`,
      },
      fallbackSettings
    )
  );

  return {
    source: "CSV_FALLBACK",
    settings: fallbackSettings,
    gadgets: hydratedFallback.filter((p) => p.type === "GADGET"),
    automobiles: hydratedFallback.filter((p) => p.type === "AUTOMOBILE"),
  };
}

export async function getPortfolioProjectsSnapshot() {
  if (isDatabaseConfigured()) {
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(portfolioProjects)
        .orderBy(asc(portfolioProjects.sortOrder));
      if (rows.length > 0) {
        return { source: "DATABASE" as const, projects: rows };
      }
    } catch {
      // Fallback cleanly to authored seed studies
    }
  }

  return {
    source: "SEED_FALLBACK" as const,
    projects: PORTFOLIO_SEED_PROJECTS.map((p, idx) => ({
      ...p,
      id: `seed-project-${idx + 1}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
  };
}
