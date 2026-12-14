import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, products } from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { enforceAutomobilePreOrderInvariant } from "@/lib/pricing";
import { productUpsertSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const { id } = await context.params;
    const rawBody = await request.json();
    const parsed = productUpsertSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product update payload.", issues: parsed.error.flatten().fieldErrors },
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
    const [updated] = await db
      .update(products)
      .set({
        sku: data.sku.toUpperCase(),
        type: data.type,
        category: data.category,
        brand: data.brand,
        title: data.title,
        condition: data.condition,
        specsJson: data.specsJson,
        priceUsd: data.priceUsd.toFixed(2),
        priceNgnOverride:
          data.priceNgnOverride != null ? data.priceNgnOverride.toFixed(2) : null,
        availability: data.availability,
        stockQty: data.type === "AUTOMOBILE" ? 0 : data.stockQty,
        leadTimeDays: data.leadTimeDays,
        depositPctOverride: data.depositPctOverride ?? null,
        imagesJson: data.imagesJson,
        isBestseller: data.isBestseller,
        isActive: data.isActive,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product: updated });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to update product.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const { id } = await context.params;
    const db = getDb();
    const [deleted] = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });

    if (!deleted) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] failed:", error);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
