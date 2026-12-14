import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { getDb, products } from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { enforceAutomobilePreOrderInvariant } from "@/lib/pricing";
import { productUpsertSchema } from "@/lib/validators";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const db = getDb();
    const rows = await db.select().from(products).orderBy(asc(products.sku));
    return NextResponse.json({ products: rows });
  } catch (error) {
    console.error("GET /api/admin/products failed:", error);
    return NextResponse.json({ error: "Failed to load product catalog." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const rawBody = await request.json();
    const parsed = productUpsertSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product data.", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    enforceAutomobilePreOrderInvariant({
      type: data.type,
      availability: data.availability,
      stockQty: data.stockQty,
    });

    const db = getDb();
    const slug = data.slug ? slugify(data.slug) : slugify(`${data.sku}-${data.title}`);

    const [created] = await db
      .insert(products)
      .values({
        sku: data.sku.toUpperCase(),
        slug,
        type: data.type,
        category: data.category,
        brand: data.brand,
        title: data.title,
        condition: data.condition,
        specsJson: data.specsJson,
        priceUsd: data.priceUsd.toFixed(2),
        priceNgnOverride:
          data.priceNgnOverride != null ? data.priceNgnOverride.toFixed(2) : null,
        availability: data.type === "AUTOMOBILE" ? data.availability : data.availability,
        stockQty: data.type === "AUTOMOBILE" ? 0 : data.stockQty,
        leadTimeDays: data.leadTimeDays,
        depositPctOverride: data.depositPctOverride ?? null,
        imagesJson: data.imagesJson,
        isBestseller: data.isBestseller,
        isActive: data.isActive,
      })
      .returning();

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to create product.";
    const isDuplicate = msg.toLowerCase().includes("unique");
    return NextResponse.json(
      { error: isDuplicate ? "A product with that SKU or slug already exists." : msg },
      { status: isDuplicate ? 409 : 500 }
    );
  }
}
